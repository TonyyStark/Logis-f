import { useState, useEffect, useRef } from 'react';
import { Terminal, Pause, Play, Trash2, Filter, Download, Wifi, WifiOff } from 'lucide-react';
import { api } from '../services/api';
import { wsService } from '../services/websocket';

interface LiveLog {
  id: string;
  timestamp: string;
  source_type: string;
  severity: string;
  source_ip?: string;
  event_type: string;
  raw_log: string;
}

export function LiveMonitor() {
  const [logs, setLogs] = useState<LiveLog[]>([]);
  const [isPaused, setIsPaused] = useState(false);
  const [filter, setFilter] = useState('');
  const [sourceFilter, setSourceFilter] = useState('all');
  const [connected, setConnected] = useState(false);
  const [logStats, setLogStats] = useState({ total: 0, today: 0 });
  const terminalRef = useRef<HTMLDivElement>(null);
  const maxLogs = 500;

  useEffect(() => {
    loadInitialLogs();

    wsService.on('connected', () => setConnected(true));
    wsService.on('disconnected', () => setConnected(false));
    wsService.on('log', (data) => {
      if (!isPaused) {
        setLogs(prev => {
          const newLogs = [data, ...prev].slice(0, maxLogs);
          return newLogs;
        });
      }
    });

    wsService.connect();

    return () => {
      wsService.off('connected', () => {});
      wsService.off('disconnected', () => {});
      wsService.off('log', () => {});
    };
  }, [isPaused]);

  useEffect(() => {
    if (terminalRef.current && !isPaused) {
      terminalRef.current.scrollTop = 0;
    }
  }, [logs, isPaused]);

  const loadInitialLogs = async () => {
    try {
      const data = await api.getRecentLogs(100);
      setLogs(data);
      const stats = await api.getLogStats(24);
      setLogStats({ total: stats.total, today: stats.total });
    } catch (error) {
      console.error('Failed to load logs:', error);
    }
  };

  const clearLogs = () => setLogs([]);

  const exportLogs = () => {
    const content = logs.map(l => `[${l.timestamp}] [${l.severity?.toUpperCase()}] ${l.raw_log}`).join('\n');
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `logs-${new Date().toISOString()}.log`;
    a.click();
  };

  const filteredLogs = logs.filter(log => {
    const matchesText = !filter || log.raw_log.toLowerCase().includes(filter.toLowerCase());
    const matchesSource = sourceFilter === 'all' || log.source_type === sourceFilter;
    return matchesText && matchesSource;
  });

  const getSeverityColor = (severity: string) => {
    switch (severity?.toLowerCase()) {
      case 'critical': return 'text-red-400';
      case 'high': return 'text-orange-400';
      case 'medium': return 'text-yellow-400';
      case 'low': return 'text-green-400';
      default: return 'text-cyan-400';
    }
  };

  const getSourceIcon = (source: string) => {
    if (source?.includes('linux')) return '🐧';
    if (source?.includes('windows')) return '🪟';
    if (source?.includes('apache') || source?.includes('nginx')) return '🌐';
    return '📄';
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Terminal className="w-6 h-6 text-cyan-400" />
            Live Monitor
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Real-time log stream with threat detection
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className={`flex items-center gap-2 px-3 py-1.5 rounded-md ${
            connected ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'
          }`}>
            {connected ? <Wifi className="w-4 h-4" /> : <WifiOff className="w-4 h-4" />}
            <span className="text-sm">{connected ? 'Connected' : 'Disconnected'}</span>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          onClick={() => setIsPaused(!isPaused)}
          className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            isPaused
              ? 'bg-green-500/10 text-green-400 hover:bg-green-500/20'
              : 'bg-yellow-500/10 text-yellow-400 hover:bg-yellow-500/20'
          }`}
        >
          {isPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
          {isPaused ? 'Resume' : 'Pause'}
        </button>

        <button
          onClick={clearLogs}
          className="flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors"
        >
          <Trash2 className="w-4 h-4" />
          Clear
        </button>

        <button
          onClick={exportLogs}
          className="flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium bg-cyan-500/10 text-cyan-400 hover:bg-cyan-500/20 transition-colors"
        >
          <Download className="w-4 h-4" />
          Export
        </button>

        <div className="flex items-center gap-2 ml-auto">
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Filter logs..."
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="h-9 pl-9 pr-4 rounded-md bg-muted/50 border border-border/50 text-sm focus:outline-none focus:border-cyan-500/50 w-48"
            />
          </div>
          <select
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value)}
            className="h-9 px-3 rounded-md bg-muted/50 border border-border/50 text-sm focus:outline-none focus:border-cyan-500/50"
          >
            <option value="all">All Sources</option>
            <option value="linux_auth">Linux Auth</option>
            <option value="linux_ssh">Linux SSH</option>
            <option value="windows_security">Windows Security</option>
            <option value="windows_powershell">PowerShell</option>
            <option value="apache_access">Apache</option>
            <option value="nginx">Nginx</option>
          </select>
        </div>
      </div>

      {/* Stats bar */}
      <div className="flex items-center gap-6 text-sm">
        <span className="text-muted-foreground">Total: <strong className="text-foreground">{logStats.total.toLocaleString()}</strong></span>
        <span className="text-muted-foreground">Displaying: <strong className="text-foreground">{filteredLogs.length}</strong></span>
        <span className="text-muted-foreground">Max buffer: <strong className="text-foreground">{maxLogs}</strong></span>
        {isPaused && <span className="text-yellow-400 animate-pulse">PAUSED</span>}
      </div>

      {/* Terminal */}
      <div className="soc-card overflow-hidden">
        {/* Terminal Header */}
        <div className="px-4 py-2.5 bg-muted/30 border-b border-border/50 flex items-center gap-2">
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-full bg-red-500/80" />
            <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
            <div className="w-3 h-3 rounded-full bg-green-500/80" />
          </div>
          <span className="text-xs text-muted-foreground font-mono ml-2">cyberai-soc@terminal:~$ tail -f /var/log/security.log</span>
        </div>

        {/* Terminal Content */}
        <div
          ref={terminalRef}
          className="h-[500px] overflow-y-auto scrollbar-thin p-0 font-mono text-xs leading-relaxed"
        >
          {filteredLogs.length === 0 ? (
            <div className="flex items-center justify-center h-full text-muted-foreground">
              {filter ? 'No logs match the filter' : 'Waiting for logs...'}
            </div>
          ) : (
            <table className="w-full">
              <thead className="sticky top-0 bg-[#0a1428] z-10">
                <tr className="text-muted-foreground text-[10px] uppercase tracking-wider">
                  <th className="px-4 py-2 text-left w-36">Timestamp</th>
                  <th className="px-2 py-2 text-left w-20">Severity</th>
                  <th className="px-2 py-2 text-left w-32">Source</th>
                  <th className="px-2 py-2 text-left w-32">Type</th>
                  <th className="px-2 py-2 text-left">Message</th>
                </tr>
              </thead>
              <tbody>
                {filteredLogs.map((log, i) => (
                  <tr
                    key={log.id || i}
                    className="border-b border-border/20 hover:bg-cyan-500/5 transition-colors"
                  >
                    <td className="px-4 py-1.5 text-muted-foreground whitespace-nowrap">
                      {new Date(log.timestamp).toLocaleTimeString()}
                    </td>
                    <td className="px-2 py-1.5">
                      <span className={`text-[10px] uppercase px-1.5 py-0.5 rounded ${getSeverityColor(log.severity)}`}>
                        {log.severity || 'info'}
                      </span>
                    </td>
                    <td className="px-2 py-1.5 whitespace-nowrap">
                      <span className="text-muted-foreground">
                        {getSourceIcon(log.source_type)} {log.source_type}
                      </span>
                    </td>
                    <td className="px-2 py-1.5 whitespace-nowrap">
                      <span className="text-cyan-400">{log.event_type}</span>
                    </td>
                    <td className="px-2 py-1.5 truncate max-w-md">
                      <span className={log.severity === 'critical' ? 'text-red-400' : log.severity === 'high' ? 'text-orange-400' : ''}>
                        {log.raw_log.length > 120 ? log.raw_log.substring(0, 120) + '...' : log.raw_log}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
