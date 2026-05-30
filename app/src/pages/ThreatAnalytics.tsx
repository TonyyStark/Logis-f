import { useState, useEffect } from 'react';
import { ShieldAlert, Target, TrendingUp, Globe } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, RadarChart, Radar, PolarGrid,
  PolarAngleAxis, PolarRadiusAxis
} from 'recharts';
import { api } from '../services/api';

export function ThreatAnalytics() {
  const [data, setData] = useState<any>(null);
  const [hours, setHours] = useState(24);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [hours]);

  const loadData = async () => {
    try {
      const analytics = await api.getThreatAnalytics(hours);
      setData(analytics);
    } catch (error) {
      console.error('Failed to load threat analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  // Prepare radar data for MITRE techniques
  const mitreRadarData = data?.mitre_techniques?.map((t: any) => ({
    technique: t.technique_id,
    count: t.count,
    fullName: t.technique,
  })) || [];

  const timeRanges = [
    { label: '1H', value: 1 },
    { label: '6H', value: 6 },
    { label: '24H', value: 24 },
    { label: '7D', value: 168 },
    { label: '30D', value: 720 },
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
            <ShieldAlert className="w-6 h-6 text-cyan-400" />
            Threat Analytics
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Comprehensive threat intelligence and attack analysis
          </p>
        </div>

        {/* Time range selector */}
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

      {/* Top Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Unique Attackers', value: data?.top_attacker_ips?.length || 0, icon: Target, color: 'text-red-400' },
          { label: 'Targeted Systems', value: data?.most_targeted_systems?.length || 0, icon: Globe, color: 'text-orange-400' },
          { label: 'Attack Categories', value: data?.attack_categories?.length || 0, icon: ShieldAlert, color: 'text-yellow-400' },
          { label: 'MITRE Techniques', value: data?.mitre_techniques?.length || 0, icon: TrendingUp, color: 'text-cyan-400' },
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

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Attacker IPs */}
        <div className="soc-card p-5">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Target className="w-5 h-5 text-red-400" />
            Top Attacker IPs
          </h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.top_attacker_ips?.slice(0, 10) || []} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,240,255,0.05)" />
                <XAxis type="number" stroke="#4b5563" fontSize={11} />
                <YAxis dataKey="ip" type="category" stroke="#4b5563" fontSize={10} width={100} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0a1428',
                    border: '1px solid rgba(0,240,255,0.2)',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="attack_count" fill="#ff3366" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* MITRE ATT&CK Techniques */}
        <div className="soc-card p-5">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-cyan-400" />
            MITRE ATT&CK Techniques
          </h2>
          {mitreRadarData.length > 0 ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={mitreRadarData}>
                  <PolarGrid stroke="rgba(0,240,255,0.1)" />
                  <PolarAngleAxis dataKey="technique" stroke="#4b5563" fontSize={10} />
                  <PolarRadiusAxis stroke="#4b5563" fontSize={10} />
                  <Radar
                    name="Detections"
                    dataKey="count"
                    stroke="#00f0ff"
                    fill="#00f0ff"
                    fillOpacity={0.2}
                    strokeWidth={2}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0a1428',
                      border: '1px solid rgba(0,240,255,0.2)',
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center text-muted-foreground">
              No MITRE technique data available
            </div>
          )}
        </div>

        {/* Attack Categories */}
        <div className="soc-card p-5">
          <h2 className="text-lg font-semibold mb-4">Attack Categories</h2>
          <div className="space-y-3">
            {data?.attack_categories?.slice(0, 8).map((cat: any, i: number) => (
              <div key={cat.type} className="flex items-center gap-3">
                <span className="text-xs text-muted-foreground w-4">{i + 1}</span>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm">{cat.type}</span>
                    <div className="flex items-center gap-2">
                      <span className={`text-xs px-1.5 py-0.5 rounded ${
                        cat.severity === 'critical' ? 'bg-red-500/20 text-red-400' :
                        cat.severity === 'high' ? 'bg-orange-500/20 text-orange-400' :
                        'bg-yellow-500/20 text-yellow-400'
                      }`}>{cat.severity}</span>
                      <span className="text-sm font-mono">{cat.count}</span>
                    </div>
                  </div>
                  <div className="w-full bg-muted/50 rounded-full h-1.5">
                    <div
                      className="h-1.5 rounded-full transition-all bg-gradient-to-r from-cyan-500 to-blue-500"
                      style={{ width: `${Math.min(100, (cat.count / (data.attack_categories[0]?.count || 1)) * 100)}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Most Targeted Systems */}
        <div className="soc-card p-5">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Globe className="w-5 h-5 text-orange-400" />
            Most Targeted Systems
          </h2>
          <div className="space-y-3">
            {data?.most_targeted_systems?.slice(0, 8).map((sys: any, i: number) => (
              <div key={`${sys.system}-${i}`} className="p-3 rounded-lg bg-muted/30 border border-border/30">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-mono">{sys.system}</span>
                  <span className="text-xs text-muted-foreground">{sys.count} attacks</span>
                </div>
                <p className="text-xs text-cyan-400 mt-1">{sys.attack_type}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Threat Trends */}
      <div className="soc-card p-5">
        <h2 className="text-lg font-semibold mb-4">Threat Trends</h2>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data?.threat_trends?.reduce((acc: any[], curr: any) => {
              const existing = acc.find(a => a.hour === curr.hour);
              if (existing) {
                existing[curr.severity] = (existing[curr.severity] || 0) + curr.count;
              } else {
                acc.push({ hour: curr.hour, [curr.severity]: curr.count });
              }
              return acc;
            }, []) || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,240,255,0.05)" />
              <XAxis dataKey="hour" stroke="#4b5563" fontSize={10} tickFormatter={(v) => new Date(v).toLocaleTimeString('en-US', { hour: '2-digit' })} />
              <YAxis stroke="#4b5563" fontSize={11} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0a1428',
                  border: '1px solid rgba(0,240,255,0.2)',
                  borderRadius: '8px',
                  fontSize: '12px',
                }}
              />
              <Bar dataKey="critical" fill="#ff3366" stackId="a" />
              <Bar dataKey="high" fill="#ff8c42" stackId="a" />
              <Bar dataKey="medium" fill="#ffd166" stackId="a" />
              <Bar dataKey="low" fill="#06d6a0" stackId="a" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
