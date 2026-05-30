import { useState, useEffect } from 'react';
import { MonitorCog, Shield, Terminal, AlertTriangle, Activity } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts';
import { api } from '../services/api';

const EVENT_COLORS = ['#00f0ff', '#ff3366', '#ffd166', '#00ff66', '#8b5cf6', '#ec4899', '#06d6a0', '#f59e0b'];

export function WindowsAnalytics() {
  const [data, setData] = useState<any>(null);
  const [hours, setHours] = useState(24);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [hours]);

  const loadData = async () => {
    try {
      const analytics = await api.getWindowsAnalytics(hours);
      setData(analytics);
    } catch (error) {
      console.error('Failed to load Windows analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const eventData = data?.event_id_frequency?.map((e: any, i: number) => ({
    ...e,
    fill: EVENT_COLORS[i % EVENT_COLORS.length],
  })) || [];

  const psData = data?.powershell_events?.map((e: any, i: number) => ({
    ...e,
    fill: EVENT_COLORS[i % EVENT_COLORS.length],
  })) || [];

  const timeRanges = [
    { label: '1H', value: 1 },
    { label: '6H', value: 6 },
    { label: '24H', value: 24 },
    { label: '7D', value: 168 },
  ];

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
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <MonitorCog className="w-6 h-6 text-cyan-400" />
            Windows Security Analytics
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Windows event log analysis and threat detection
          </p>
        </div>
        <div className="flex items-center gap-1 bg-muted/50 rounded-lg p-1">
          {timeRanges.map((range) => (
            <button
              key={range.value}
              onClick={() => setHours(range.value)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                hours === range.value
                  ? 'bg-cyan-500/20 text-cyan-400'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {range.label}
            </button>
          ))}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Failed RDP', value: data?.failed_rdp_count || 0, icon: AlertTriangle, color: 'text-red-400' },
          { label: 'Event IDs', value: data?.event_id_frequency?.length || 0, icon: Activity, color: 'text-cyan-400' },
          { label: 'PowerShell', value: data?.powershell_events?.length || 0, icon: Terminal, color: 'text-yellow-400' },
          { label: 'RDP Events', value: data?.rdp_events?.length || 0, icon: Shield, color: 'text-green-400' },
        ].map((stat) => (
          <div key={stat.label} className="soc-card p-4 flex items-center gap-3">
            <stat.icon className={`w-5 h-5 ${stat.color}`} />
            <div>
              <p className="text-xs text-muted-foreground">{stat.label}</p>
              <p className="text-xl font-bold">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Event ID Frequency */}
        <div className="soc-card p-5">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Activity className="w-5 h-5 text-cyan-400" />
            Event ID Frequency
          </h2>
          <div className="h-64">
            {eventData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={eventData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,240,255,0.05)" />
                  <XAxis dataKey="event_id" stroke="#4b5563" fontSize={11} />
                  <YAxis stroke="#4b5563" fontSize={11} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0a1428',
                      border: '1px solid rgba(0,240,255,0.2)',
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                    {eventData.map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-muted-foreground">
                No Windows event data available
              </div>
            )}
          </div>
        </div>

        {/* PowerShell Events */}
        <div className="soc-card p-5">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Terminal className="w-5 h-5 text-yellow-400" />
            PowerShell Activity
          </h2>
          <div className="h-64">
            {psData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={psData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="count"
                  >
                    {psData.map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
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
            ) : (
              <div className="h-full flex items-center justify-center text-muted-foreground">
                No PowerShell data available
              </div>
            )}
          </div>
          <div className="space-y-1 mt-2">
            {psData.slice(0, 5).map((e: any) => (
              <div key={e.event_type} className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">{e.event_type}</span>
                <span>{e.count}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Process Events */}
        <div className="soc-card p-5">
          <h2 className="text-lg font-semibold mb-4">Process Execution</h2>
          <div className="space-y-3">
            {data?.process_events?.slice(0, 10).map((proc: any, i: number) => (
              <div key={proc.process} className="flex items-center gap-3">
                <span className="text-xs text-muted-foreground w-4">{i + 1}</span>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-mono">{proc.process}</span>
                    <span className="text-xs text-muted-foreground">{proc.count} events</span>
                  </div>
                  <div className="w-full bg-muted/50 rounded-full h-1 mt-1">
                    <div
                      className="h-1 rounded-full bg-gradient-to-r from-cyan-500 to-blue-500"
                      style={{ width: `${Math.min(100, (proc.count / (data.process_events[0]?.count || 1)) * 100)}%` }}
                    />
                  </div>
                </div>
              </div>
            )) || (
              <div className="text-center text-muted-foreground py-8">
                No process data available
              </div>
            )}
          </div>
        </div>

        {/* RDP Events */}
        <div className="soc-card p-5">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Shield className="w-5 h-5 text-green-400" />
            RDP Activity
          </h2>
          <div className="space-y-2">
            {data?.rdp_events?.map((event: any) => (
              <div key={event.event_type} className="flex items-center justify-between p-2 rounded bg-muted/30">
                <span className="text-sm">{event.event_type}</span>
                <span className="text-sm font-mono text-cyan-400">{event.count}</span>
              </div>
            )) || (
              <div className="text-center text-muted-foreground py-8">
                No RDP data available
              </div>
            )}
          </div>
          {data?.failed_rdp_count > 0 && (
            <div className="mt-4 p-3 rounded-lg bg-red-500/5 border border-red-500/20">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-red-400" />
                <span className="text-sm text-red-400">{data.failed_rdp_count} failed RDP attempts detected</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
