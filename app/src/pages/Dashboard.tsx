import { useState, useEffect } from 'react';
import {
  Shield, AlertTriangle, FileText, Activity, TrendingUp,
  TrendingDown, Server, Globe, Zap, Clock, ChevronRight
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar
} from 'recharts';
import { api } from '../services/api';
import type { DashboardStats, Alert } from '../types';

const SEVERITY_COLORS = {
  critical: '#ff3366',
  high: '#ff8c42',
  medium: '#ffd166',
  low: '#06d6a0',
};

const SOURCE_COLORS = [
  '#00f0ff', '#00ff66', '#ff3366', '#ffd166', '#8b5cf6',
  '#06d6a0', '#f59e0b', '#ec4899', '#6366f1', '#14b8a6',
];

export function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentAlerts, setRecentAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 30000);
    return () => clearInterval(interval);
  }, []);

  const loadData = async () => {
    try {
      const [dashboardData, alertsData] = await Promise.all([
        api.getDashboardStats(),
        api.getAlerts({ limit: 5 }),
      ]);
      setStats(dashboardData);
      setRecentAlerts(alertsData);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const severityData = stats ? Object.entries(stats.severity_distribution).map(([key, value]) => ({
    name: key.charAt(0).toUpperCase() + key.slice(1),
    value,
    color: SEVERITY_COLORS[key as keyof typeof SEVERITY_COLORS] || '#8884d8',
  })) : [];

  const sourceData = stats ? stats.source_distribution.map((s, i) => ({
    ...s,
    color: SOURCE_COLORS[i % SOURCE_COLORS.length],
  })) : [];

  const StatCard = ({ title, value, subtitle, icon: Icon, trend, trendUp, color }: any) => (
    <div className="soc-card p-5">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-muted-foreground text-sm">{title}</p>
          <p className="text-2xl font-bold mt-1">{value?.toLocaleString()}</p>
          {subtitle && <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>}
          {trend !== undefined && (
            <div className={`flex items-center gap-1 mt-2 text-xs ${trendUp ? 'text-green-400' : 'text-red-400'}`}>
              {trendUp ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
              <span>{trend}%</span>
              <span className="text-muted-foreground ml-1">vs last 24h</span>
            </div>
          )}
        </div>
        <div className={`p-2.5 rounded-lg ${color}`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-10 h-10 border-2 border-cyan-500/30 border-t-cyan-400 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Security Dashboard</h1>
          <p className="text-muted-foreground text-sm mt-1">Real-time overview of your security posture</p>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Clock className="w-4 h-4" />
          <span>Last updated: {new Date().toLocaleTimeString()}</span>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Logs"
          value={stats?.total_logs}
          subtitle={`${stats?.logs_today} today`}
          icon={FileText}
          trend={12}
          trendUp={true}
          color="bg-cyan-500/10 text-cyan-400"
        />
        <StatCard
          title="Total Alerts"
          value={stats?.total_alerts}
          subtitle={`${stats?.alerts_today} today`}
          icon={AlertTriangle}
          trend={8}
          trendUp={false}
          color="bg-orange-500/10 text-orange-400"
        />
        <StatCard
          title="Active Threats"
          value={stats?.active_threats}
          subtitle="High/Critical severity"
          icon={Zap}
          trend={0}
          trendUp={true}
          color="bg-red-500/10 text-red-400"
        />
        <StatCard
          title="System Uptime"
          value={`${stats?.uptime_percentage}%`}
          subtitle={`Latency: ${stats?.average_latency_ms}ms`}
          icon={Server}
          color="bg-green-500/10 text-green-400"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Logs & Alerts Timeline */}
        <div className="lg:col-span-2 soc-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Activity Timeline (24h)</h2>
            <div className="flex items-center gap-4 text-xs">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-cyan-400" />
                Logs
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-red-400" />
                Alerts
              </span>
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats?.logs_over_time.map((l, i) => ({
                hour: new Date(l.hour).toLocaleTimeString('en-US', { hour: '2-digit' }),
                logs: l.count,
                alerts: stats?.alerts_over_time[i]?.count || 0,
              }))}>
                <defs>
                  <linearGradient id="logsGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00f0ff" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#00f0ff" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="alertsGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ff3366" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#ff3366" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,240,255,0.05)" />
                <XAxis dataKey="hour" stroke="#4b5563" fontSize={11} />
                <YAxis stroke="#4b5563" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0a1428',
                    border: '1px solid rgba(0,240,255,0.2)',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Area type="monotone" dataKey="logs" stroke="#00f0ff" fill="url(#logsGrad)" strokeWidth={2} />
                <Area type="monotone" dataKey="alerts" stroke="#ff3366" fill="url(#alertsGrad)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Severity Distribution */}
        <div className="soc-card p-5">
          <h2 className="text-lg font-semibold mb-4">Alert Severity</h2>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={severityData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {severityData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0a1428',
                    border: '1px solid rgba(0,240,255,0.2)',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-2 mt-2">
            {severityData.map((item) => (
              <div key={item.name} className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                  {item.name}
                </span>
                <span className="text-muted-foreground">{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Second Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Source Distribution */}
        <div className="soc-card p-5">
          <h2 className="text-lg font-semibold mb-4">Log Sources</h2>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={sourceData.slice(0, 8)} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,240,255,0.05)" />
                <XAxis type="number" stroke="#4b5563" fontSize={11} />
                <YAxis dataKey="source" type="category" stroke="#4b5563" fontSize={10} width={100} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0a1428',
                    border: '1px solid rgba(0,240,255,0.2)',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                  {sourceData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Source IPs */}
        <div className="soc-card p-5">
          <h2 className="text-lg font-semibold mb-4">Top Source IPs</h2>
          <div className="space-y-3">
            {stats?.top_source_ips.slice(0, 6).map((ip, i) => (
              <div key={ip.ip} className="flex items-center gap-3">
                <span className="text-xs text-muted-foreground w-4">{i + 1}</span>
                <Globe className="w-4 h-4 text-cyan-400" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-mono truncate">{ip.ip}</span>
                    <span className="text-xs text-muted-foreground">{ip.count} logs</span>
                  </div>
                  <div className="w-full bg-muted/50 rounded-full h-1.5 mt-1">
                    <div
                      className="bg-gradient-to-r from-cyan-500 to-blue-500 h-1.5 rounded-full transition-all"
                      style={{ width: `${Math.min(100, (ip.count / (stats?.top_source_ips[0]?.count || 1)) * 100)}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Critical Alerts */}
        <div className="soc-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Recent Alerts</h2>
            <a href="/alerts" className="text-xs text-cyan-400 hover:text-cyan-300 flex items-center gap-1">
              View all <ChevronRight className="w-3 h-3" />
            </a>
          </div>
          <div className="space-y-3">
            {recentAlerts.slice(0, 5).map((alert) => (
              <div
                key={alert.id}
                className={`p-3 rounded-lg border ${
                  alert.severity === 'critical' ? 'bg-red-500/5 border-red-500/20' :
                  alert.severity === 'high' ? 'bg-orange-500/5 border-orange-500/20' :
                  'bg-muted/30 border-border/30'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className={`text-[10px] uppercase px-1.5 py-0.5 rounded ${
                    alert.severity === 'critical' ? 'bg-red-500/20 text-red-400' :
                    alert.severity === 'high' ? 'bg-orange-500/20 text-orange-400' :
                    alert.severity === 'medium' ? 'bg-yellow-500/20 text-yellow-400' :
                    'bg-green-500/20 text-green-400'
                  }`}>
                    {alert.severity}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {new Date(alert.timestamp).toLocaleTimeString()}
                  </span>
                </div>
                <p className="text-sm mt-1.5 truncate">{alert.attack_type}</p>
                <p className="text-xs text-muted-foreground mt-0.5 truncate">{alert.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Stats Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Anomalies Detected', value: stats?.total_anomalies || 0, icon: Activity },
          { label: 'Unique Attack Types', value: stats?.top_attack_types?.length || 0, icon: Shield },
          { label: 'Log Sources', value: stats?.source_distribution?.length || 0, icon: Server },
          { label: 'Critical Alerts', value: stats?.critical_alerts || 0, icon: AlertTriangle, highlight: true },
        ].map((stat) => (
          <div key={stat.label} className="soc-card p-4 flex items-center gap-3">
            <stat.icon className={`w-5 h-5 ${stat.highlight ? 'text-red-400' : 'text-cyan-400'}`} />
            <div>
              <p className="text-xs text-muted-foreground">{stat.label}</p>
              <p className={`text-lg font-bold ${stat.highlight ? 'text-red-400' : ''}`}>
                {stat.value?.toLocaleString()}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
