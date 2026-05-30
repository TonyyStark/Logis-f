import { useState, useEffect } from 'react';
import { Bell, Shield, CheckCircle, XCircle, Eye, Filter, ChevronLeft, ChevronRight } from 'lucide-react';
import { api } from '../services/api';
import { wsService } from '../services/websocket';
import type { Alert } from '../types';

const STATUS_OPTIONS = [
  { value: '', label: 'All Status' },
  { value: 'new', label: 'New' },
  { value: 'acknowledged', label: 'Acknowledged' },
  { value: 'resolved', label: 'Resolved' },
  { value: 'false_positive', label: 'False Positive' },
];

const SEVERITY_OPTIONS = [
  { value: '', label: 'All Severity' },
  { value: 'critical', label: 'Critical' },
  { value: 'high', label: 'High' },
  { value: 'medium', label: 'Medium' },
  { value: 'low', label: 'Low' },
];

export function Alerts() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [selectedAlert, setSelectedAlert] = useState<Alert | null>(null);
  const [status, setStatus] = useState('');
  const [severity, setSeverity] = useState('');
  const [page, setPage] = useState(1);
  const [stats, setStats] = useState<any>({});

  useEffect(() => {
    loadAlerts();
    loadStats();

    wsService.on('alert', () => {
      loadAlerts();
      loadStats();
    });

    return () => {
      wsService.off('alert', () => {});
    };
  }, [status, severity, page]);

  const loadAlerts = async () => {
    try {
      const params: any = { page, page_size: 20 };
      if (status) params.status = status;
      if (severity) params.severity = severity;
      const data = await api.getAlerts(params);
      setAlerts(data);
    } catch (error) {
      console.error('Failed to load alerts:', error);
    }
  };

  const loadStats = async () => {
    try {
      const data = await api.getAlertStats();
      setStats(data);
    } catch (error) {
      console.error('Failed to load alert stats:', error);
    }
  };

  const handleUpdateStatus = async (alertId: string, newStatus: string) => {
    try {
      await api.updateAlert(alertId, { status: newStatus });
      loadAlerts();
      loadStats();
      if (selectedAlert?.id === alertId) {
        setSelectedAlert({ ...selectedAlert, status: newStatus as any });
      }
    } catch (error) {
      console.error('Failed to update alert:', error);
    }
  };

  const getSeverityColor = (sev: string) => {
    switch (sev) {
      case 'critical': return 'bg-red-500/20 text-red-400 border-red-500/30';
      case 'high': return 'bg-orange-500/20 text-orange-400 border-orange-500/30';
      case 'medium': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      case 'low': return 'bg-green-500/20 text-green-400 border-green-500/30';
      default: return 'bg-muted text-muted-foreground border-border';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'new': return <Bell className="w-4 h-4 text-red-400" />;
      case 'acknowledged': return <Eye className="w-4 h-4 text-yellow-400" />;
      case 'resolved': return <CheckCircle className="w-4 h-4 text-green-400" />;
      case 'false_positive': return <XCircle className="w-4 h-4 text-muted-foreground" />;
      default: return <Bell className="w-4 h-4" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Bell className="w-6 h-6 text-cyan-400" />
            Security Alerts
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Manage and respond to detected threats
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total', value: stats.total_alerts || 0, color: 'text-cyan-400' },
          { label: 'New', value: stats.by_status?.new || 0, color: 'text-red-400' },
          { label: 'Acknowledged', value: stats.by_status?.acknowledged || 0, color: 'text-yellow-400' },
          { label: 'Resolved', value: stats.by_status?.resolved || 0, color: 'text-green-400' },
        ].map((stat) => (
          <div key={stat.label} className="soc-card p-4 text-center">
            <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
            <p className="text-xs text-muted-foreground mt-1">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <Filter className="w-4 h-4 text-muted-foreground" />
        <select
          value={severity}
          onChange={(e) => { setSeverity(e.target.value); setPage(1); }}
          className="h-9 px-3 rounded-md bg-muted/50 border border-border/50 text-sm focus:outline-none focus:border-cyan-500/50"
        >
          {SEVERITY_OPTIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
        </select>
        <select
          value={status}
          onChange={(e) => { setStatus(e.target.value); setPage(1); }}
          className="h-9 px-3 rounded-md bg-muted/50 border border-border/50 text-sm focus:outline-none focus:border-cyan-500/50"
        >
          {STATUS_OPTIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
        </select>
      </div>

      {/* Alert List */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Alert List */}
        <div className="lg:col-span-2 soc-card overflow-hidden">
          <div className="p-4 border-b border-border/50 flex items-center justify-between">
            <h2 className="font-semibold">Alert Feed</h2>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="p-1.5 rounded hover:bg-muted disabled:opacity-30"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-sm text-muted-foreground">Page {page}</span>
              <button
                onClick={() => setPage(p => p + 1)}
                disabled={alerts.length < 20}
                className="p-1.5 rounded hover:bg-muted disabled:opacity-30"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="divide-y divide-border/30 max-h-[600px] overflow-y-auto scrollbar-thin">
            {alerts.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground">
                No alerts found
              </div>
            ) : (
              alerts.map((alert) => (
                <button
                  key={alert.id}
                  onClick={() => setSelectedAlert(alert)}
                  className={`w-full text-left p-4 hover:bg-cyan-500/5 transition-colors flex items-start gap-3 ${
                    selectedAlert?.id === alert.id ? 'bg-cyan-500/5 border-l-2 border-cyan-400' : ''
                  }`}
                >
                  {getStatusIcon(alert.status)}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`text-[10px] uppercase px-1.5 py-0.5 rounded border ${getSeverityColor(alert.severity)}`}>
                        {alert.severity}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {alert.alert_id}
                      </span>
                    </div>
                    <p className="text-sm font-medium truncate">{alert.attack_type}</p>
                    <p className="text-xs text-muted-foreground truncate mt-0.5">{alert.description}</p>
                    <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                      <span>{new Date(alert.timestamp).toLocaleString()}</span>
                      {alert.source_ip && <span className="font-mono">{alert.source_ip}</span>}
                      {alert.mitre_technique_id && (
                        <span className="text-cyan-400">{alert.mitre_technique_id}</span>
                      )}
                    </div>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Alert Detail */}
        <div className="soc-card p-5">
          {selectedAlert ? (
            <div className="space-y-4">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className={`text-xs uppercase px-2 py-1 rounded border ${getSeverityColor(selectedAlert.severity)}`}>
                    {selectedAlert.severity}
                  </span>
                  <span className="text-xs text-muted-foreground">{selectedAlert.alert_id}</span>
                </div>
                <h3 className="text-lg font-semibold">{selectedAlert.attack_type}</h3>
                <p className="text-sm text-muted-foreground mt-1">{selectedAlert.description}</p>
              </div>

              <div className="space-y-2 text-sm">
                {selectedAlert.source_ip && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Source IP</span>
                    <span className="font-mono">{selectedAlert.source_ip}</span>
                  </div>
                )}
                {selectedAlert.affected_system && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Affected System</span>
                    <span>{selectedAlert.affected_system}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Status</span>
                  <span className="flex items-center gap-1">
                    {getStatusIcon(selectedAlert.status)}
                    {selectedAlert.status}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Risk Score</span>
                  <span className={`font-mono ${selectedAlert.risk_score > 70 ? 'text-red-400' : 'text-yellow-400'}`}>
                    {selectedAlert.risk_score?.toFixed(1)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Confidence</span>
                  <span className="font-mono">{(selectedAlert.confidence * 100).toFixed(0)}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Timestamp</span>
                  <span>{new Date(selectedAlert.timestamp).toLocaleString()}</span>
                </div>
              </div>

              {/* MITRE ATT&CK */}
              {selectedAlert.mitre_technique_id && (
                <div className="p-3 rounded-lg bg-cyan-500/5 border border-cyan-500/20">
                  <h4 className="text-xs uppercase text-cyan-400 mb-2">MITRE ATT&CK</h4>
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Technique ID</span>
                      <span className="font-mono text-cyan-400">{selectedAlert.mitre_technique_id}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Technique</span>
                      <span>{selectedAlert.mitre_technique}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Tactic</span>
                      <span>{selectedAlert.mitre_tactic}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Recommendation */}
              {selectedAlert.recommendation && (
                <div className="p-3 rounded-lg bg-green-500/5 border border-green-500/20">
                  <h4 className="text-xs uppercase text-green-400 mb-2">Recommendation</h4>
                  <p className="text-sm">{selectedAlert.recommendation}</p>
                </div>
              )}

              {/* Actions */}
              <div className="flex flex-wrap gap-2 pt-2">
                {selectedAlert.status === 'new' && (
                  <button
                    onClick={() => handleUpdateStatus(selectedAlert.id, 'acknowledged')}
                    className="flex items-center gap-2 px-4 py-2 bg-yellow-500/10 text-yellow-400 rounded-md hover:bg-yellow-500/20 text-sm transition-colors"
                  >
                    <Eye className="w-4 h-4" />
                    Acknowledge
                  </button>
                )}
                {selectedAlert.status !== 'resolved' && (
                  <button
                    onClick={() => handleUpdateStatus(selectedAlert.id, 'resolved')}
                    className="flex items-center gap-2 px-4 py-2 bg-green-500/10 text-green-400 rounded-md hover:bg-green-500/20 text-sm transition-colors"
                  >
                    <CheckCircle className="w-4 h-4" />
                    Resolve
                  </button>
                )}
                {selectedAlert.status !== 'false_positive' && (
                  <button
                    onClick={() => handleUpdateStatus(selectedAlert.id, 'false_positive')}
                    className="flex items-center gap-2 px-4 py-2 bg-muted/50 text-muted-foreground rounded-md hover:bg-muted text-sm transition-colors"
                  >
                    <XCircle className="w-4 h-4" />
                    False Positive
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-muted-foreground py-12">
              <Shield className="w-12 h-12 mb-4 opacity-30" />
              <p>Select an alert to view details</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
