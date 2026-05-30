export interface User {
  id: string;
  username: string;
  email: string;
  full_name?: string;
  role: string;
  is_active: boolean;
  created_at: string;
}

export interface LogEntry {
  id: string;
  timestamp: string;
  source_ip?: string;
  destination_ip?: string;
  username?: string;
  hostname?: string;
  process_name?: string;
  event_id?: string;
  request_method?: string;
  endpoint?: string;
  status_code?: number;
  event_type: string;
  severity: string;
  operating_system?: string;
  source_type: string;
  raw_log: string;
  parsed_data?: Record<string, any>;
  ingestion_time: string;
}

export interface Alert {
  id: string;
  alert_id: string;
  timestamp: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  attack_type: string;
  source_ip?: string;
  affected_system?: string;
  description: string;
  recommendation?: string;
  status: 'new' | 'acknowledged' | 'resolved' | 'false_positive';
  mitre_tactic?: string;
  mitre_technique?: string;
  mitre_technique_id?: string;
  risk_score: number;
  confidence: number;
  created_at: string;
  updated_at: string;
}

export interface DashboardStats {
  total_logs: number;
  total_alerts: number;
  active_threats: number;
  logs_today: number;
  alerts_today: number;
  critical_alerts: number;
  high_alerts: number;
  medium_alerts: number;
  low_alerts: number;
  total_anomalies: number;
  top_source_ips: Array<{ ip: string; count: number; alert_count: number }>;
  top_attack_types: Array<{ type: string; count: number }>;
  severity_distribution: Record<string, number>;
  logs_over_time: Array<{ hour: string; count: number }>;
  alerts_over_time: Array<{ hour: string; count: number }>;
  source_distribution: Array<{ source: string; count: number }>;
  event_distribution: Array<{ event: string; count: number }>;
  uptime_percentage: number;
  average_latency_ms: number;
}

export interface NavItem {
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  path: string;
  badge?: number;
}
