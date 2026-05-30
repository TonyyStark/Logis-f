import { useState, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AppLayout } from './components/AppLayout';
import { Dashboard } from './pages/Dashboard';
import { LiveMonitor } from './pages/LiveMonitor';
import { ThreatAnalytics } from './pages/ThreatAnalytics';
import { LogUpload } from './pages/LogUpload';
import { Alerts } from './pages/Alerts';
import { MLInsights } from './pages/MLInsights';
import { WindowsAnalytics } from './pages/WindowsAnalytics';
import { Settings } from './pages/Settings';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { api } from './services/api';
import { wsService } from './services/websocket';
import type { User } from './types';

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const init = async () => {
      const token = api.getToken();
      if (token) {
        try {
          const userData = await api.getMe();
          setUser(userData);
          wsService.connect();
        } catch {
          api.clearToken();
        }
      }
      setLoading(false);
    };
    init();

    return () => {
      wsService.disconnect();
    };
  }, []);

  const handleLogin = (userData: User) => {
    setUser(userData);
    wsService.connect();
  };

  const handleLogout = () => {
    api.clearToken();
    setUser(null);
    wsService.disconnect();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#050a14] flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-2 border-cyan-500/30 border-t-cyan-400 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground text-sm">Initializing CyberAI SOC...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <Routes>
        <Route path="/login" element={<Login onLogin={handleLogin} />} />
        <Route path="/register" element={<Register onRegister={handleLogin} />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  return (
    <AppLayout user={user} onLogout={handleLogout}>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/monitor" element={<LiveMonitor />} />
        <Route path="/threats" element={<ThreatAnalytics />} />
        <Route path="/upload" element={<LogUpload />} />
        <Route path="/alerts" element={<Alerts />} />
        <Route path="/ml" element={<MLInsights />} />
        <Route path="/windows" element={<WindowsAnalytics />} />
        <Route path="/settings" element={<Settings user={user} />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AppLayout>
  );
}

export default App;
