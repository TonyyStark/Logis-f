/**
 * API service for communicating with the FastAPI backend.
 */
const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000';

class ApiService {
  private token: string | null = null;

  setToken(token: string) {
    this.token = token;
    localStorage.setItem('access_token', token);
  }

  getToken(): string | null {
    if (!this.token) {
      this.token = localStorage.getItem('access_token');
    }
    return this.token;
  }

  clearToken() {
    this.token = null;
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
  }

  private async request(endpoint: string, options: RequestInit = {}) {
    const url = `${API_BASE}${endpoint}`;
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...options.headers as Record<string, string>,
    };

    const token = this.getToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });

      if (response.status === 401) {
        this.clearToken();
        window.location.href = '/login';
        throw new Error('Unauthorized');
      }

      if (!response.ok) {
        const error = await response.json().catch(() => ({ detail: 'An error occurred' }));
        throw new Error(error.detail || `HTTP ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error(`API Error (${endpoint}):`, error);
      throw error;
    }
  }

  // Auth
  async login(username: string, password: string) {
    const data = await this.request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
    if (data.access_token) {
      this.setToken(data.access_token);
      localStorage.setItem('refresh_token', data.refresh_token);
    }
    return data;
  }

  async register(username: string, email: string, password: string, fullName?: string) {
    return this.request('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ username, email, password, full_name: fullName }),
    });
  }

  async getMe() {
    return this.request('/api/auth/me');
  }

  // Logs
  async uploadLogs(file: File, sourceType: string = 'auto') {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('source_type', sourceType);

    const response = await fetch(`${API_BASE}/api/logs/upload`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.getToken() || ''}`,
      },
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ detail: 'Upload failed' }));
      throw new Error(error.detail);
    }

    return response.json();
  }

  async searchLogs(params: Record<string, any> = {}) {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        queryParams.append(key, String(value));
      }
    });
    return this.request(`/api/logs/search?${queryParams.toString()}`);
  }

  async getRecentLogs(limit: number = 50, sourceType?: string) {
    const params = new URLSearchParams();
    params.append('limit', String(limit));
    if (sourceType) params.append('source_type', sourceType);
    return this.request(`/api/logs/recent?${params.toString()}`);
  }

  async getLogTypes() {
    return this.request('/api/logs/types');
  }

  async getLogStats(hours: number = 24) {
    return this.request(`/api/logs/stats?hours=${hours}`);
  }

  // Alerts
  async getAlerts(params: Record<string, any> = {}) {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        queryParams.append(key, String(value));
      }
    });
    return this.request(`/api/alerts/?${queryParams.toString()}`);
  }

  async getAlertStats(hours: number = 24) {
    return this.request(`/api/alerts/stats?hours=${hours}`);
  }

  async updateAlert(alertId: string, data: { status?: string; assigned_user_id?: string }) {
    return this.request(`/api/alerts/${alertId}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  async getAlertTimeline(days: number = 7) {
    return this.request(`/api/alerts/timeline/daily?days=${days}`);
  }

  // Analytics
  async getDashboardStats() {
    return this.request('/api/analytics/dashboard');
  }

  async getThreatAnalytics(hours: number = 24) {
    return this.request(`/api/analytics/threats?hours=${hours}`);
  }

  async getWindowsAnalytics(hours: number = 24) {
    return this.request(`/api/analytics/windows?hours=${hours}`);
  }

  async getNetworkAnalytics(hours: number = 24) {
    return this.request(`/api/analytics/network?hours=${hours}`);
  }

  // ML
  async trainAnomalyModel(data: { contamination?: number; sample_size?: number }) {
    return this.request('/api/ml/train/anomaly', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async predictAnomalies(limit: number = 100) {
    return this.request(`/api/ml/predict/anomaly?limit=${limit}`, { method: 'POST' });
  }

  async getAnomalies(limit: number = 50, minScore: number = 0) {
    return this.request(`/api/ml/anomalies?limit=${limit}&min_score=${minScore}`);
  }

  async getModelInfo() {
    return this.request('/api/ml/model/info');
  }

  async getClusters() {
    return this.request('/api/ml/clusters');
  }

  // Health
  async healthCheck() {
    return this.request('/health');
  }
}

export const api = new ApiService();
