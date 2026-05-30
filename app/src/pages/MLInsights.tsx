import { useState, useEffect } from 'react';
import { BrainCircuit, Play, AlertTriangle, Zap, BarChart3 } from 'lucide-react';
import {
  XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ScatterChart, Scatter, ZAxis, Cell
} from 'recharts';
import { api } from '../services/api';

export function MLInsights() {
  const [modelInfo, setModelInfo] = useState<any>(null);
  const [anomalies, setAnomalies] = useState<any[]>([]);
  const [clusters, setClusters] = useState<any[]>([]);
  const [training, setTraining] = useState(false);
  const [predicting, setPredicting] = useState(false);
  const [contamination, setContamination] = useState(0.1);

  useEffect(() => {
    loadModelInfo();
    loadAnomalies();
    loadClusters();
  }, []);

  const loadModelInfo = async () => {
    try {
      const data = await api.getModelInfo();
      setModelInfo(data);
    } catch (error) {
      console.error('Failed to load model info:', error);
    }
  };

  const loadAnomalies = async () => {
    try {
      const data = await api.getAnomalies(50, 0.5);
      setAnomalies(data);
    } catch (error) {
      console.error('Failed to load anomalies:', error);
    }
  };

  const loadClusters = async () => {
    try {
      const data = await api.getClusters();
      setClusters(data.clusters || []);
    } catch (error) {
      console.error('Failed to load clusters:', error);
    }
  };

  const handleTrain = async () => {
    setTraining(true);
    try {
      await api.trainAnomalyModel({ contamination });
      loadModelInfo();
    } catch (error) {
      console.error('Training failed:', error);
    } finally {
      setTraining(false);
    }
  };

  const handlePredict = async () => {
    setPredicting(true);
    try {
      await api.predictAnomalies(200);
      loadAnomalies();
    } catch (error) {
      console.error('Prediction failed:', error);
    } finally {
      setPredicting(false);
    }
  };

  const scatterData = anomalies.map((a, i) => ({
    x: i,
    y: a.anomaly_score,
    z: a.anomaly_score * 100,
    id: a.id,
  }));

  const COLORS = ['#00f0ff', '#00ff66', '#ff3366', '#ffd166', '#8b5cf6', '#06d6a0', '#ec4899', '#6366f1'];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <BrainCircuit className="w-6 h-6 text-cyan-400" />
          ML Insights
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Machine learning anomaly detection and clustering analysis
        </p>
      </div>

      {/* Model Status */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="soc-card p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-muted-foreground">Anomaly Detector</span>
            <div className={`w-2.5 h-2.5 rounded-full ${modelInfo?.anomaly_detector?.is_fitted ? 'bg-green-400' : 'bg-red-400'}`} />
          </div>
          <p className="text-lg font-semibold">
            {modelInfo?.anomaly_detector?.is_fitted ? 'Trained' : 'Not Trained'}
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            {modelInfo?.anomaly_detector?.algorithm || 'Isolation Forest'}
          </p>
        </div>

        <div className="soc-card p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-muted-foreground">Training Samples</span>
            <BarChart3 className="w-4 h-4 text-cyan-400" />
          </div>
          <p className="text-lg font-semibold">
            {modelInfo?.anomaly_detector?.training_samples?.toLocaleString() || 0}
          </p>
          <p className="text-xs text-muted-foreground mt-1">logs used for training</p>
        </div>

        <div className="soc-card p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-muted-foreground">Contamination</span>
            <AlertTriangle className="w-4 h-4 text-yellow-400" />
          </div>
          <p className="text-lg font-semibold">{(contamination * 100).toFixed(0)}%</p>
          <p className="text-xs text-muted-foreground mt-1">expected anomaly rate</p>
        </div>
      </div>

      {/* Controls */}
      <div className="soc-card p-5">
        <h2 className="text-lg font-semibold mb-4">Model Controls</h2>
        <div className="flex flex-wrap items-end gap-4">
          <div>
            <label className="text-sm text-muted-foreground mb-1 block">Contamination Rate</label>
            <input
              type="range"
              min="1"
              max="30"
              value={contamination * 100}
              onChange={(e) => setContamination(Number(e.target.value) / 100)}
              className="w-48 accent-cyan-400"
            />
            <span className="text-sm ml-2">{(contamination * 100).toFixed(0)}%</span>
          </div>
          <button
            onClick={handleTrain}
            disabled={training}
            className="flex items-center gap-2 px-4 py-2 bg-cyan-500/10 text-cyan-400 rounded-md hover:bg-cyan-500/20 transition-colors disabled:opacity-50"
          >
            {training ? (
              <div className="w-4 h-4 border-2 border-cyan-400/30 border-t-cyan-400 rounded-full animate-spin" />
            ) : (
              <Play className="w-4 h-4" />
            )}
            {training ? 'Training...' : 'Train Model'}
          </button>
          <button
            onClick={handlePredict}
            disabled={predicting || !modelInfo?.anomaly_detector?.is_fitted}
            className="flex items-center gap-2 px-4 py-2 bg-green-500/10 text-green-400 rounded-md hover:bg-green-500/20 transition-colors disabled:opacity-50"
          >
            {predicting ? (
              <div className="w-4 h-4 border-2 border-green-400/30 border-t-green-400 rounded-full animate-spin" />
            ) : (
              <Zap className="w-4 h-4" />
            )}
            {predicting ? 'Detecting...' : 'Detect Anomalies'}
          </button>
        </div>
      </div>

      {/* Anomaly Score Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="soc-card p-5">
          <h2 className="text-lg font-semibold mb-4">Anomaly Score Distribution</h2>
          <div className="h-64">
            {scatterData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,240,255,0.05)" />
                  <XAxis dataKey="x" stroke="#4b5563" fontSize={11} name="Index" />
                  <YAxis dataKey="y" stroke="#4b5563" fontSize={11} name="Score" domain={[0, 1]} />
                  <ZAxis dataKey="z" range={[20, 200]} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0a1428',
                      border: '1px solid rgba(0,240,255,0.2)',
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                    formatter={(value: any, name: any) => [typeof value === 'number' ? value.toFixed(4) : value, name === 'y' ? 'Anomaly Score' : name]}
                  />
                  <Scatter data={scatterData}>
                    {scatterData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={entry.y > 0.7 ? '#ff3366' : entry.y > 0.4 ? '#ffd166' : '#00f0ff'}
                        fillOpacity={0.7}
                      />
                    ))}
                  </Scatter>
                </ScatterChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-muted-foreground">
                No anomaly data. Train the model and run detection.
              </div>
            )}
          </div>
        </div>

        {/* Clusters */}
        <div className="soc-card p-5">
          <h2 className="text-lg font-semibold mb-4">Log Clusters</h2>
          <div className="space-y-3 max-h-64 overflow-y-auto scrollbar-thin">
            {clusters.length > 0 ? (
              clusters.map((cluster: any, i: number) => (
                <div key={cluster.cluster_id} className="p-3 rounded-lg bg-muted/30 border border-border/30">
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                      <span className="text-sm font-medium">{cluster.label}</span>
                    </div>
                    <span className="text-xs text-muted-foreground">{cluster.size} logs</span>
                  </div>
                  <p className="text-xs text-muted-foreground">{cluster.description}</p>
                  <div className="flex flex-wrap gap-1 mt-2">
                    {Object.entries(cluster.top_event_types || {}).slice(0, 3).map(([type, count]: [string, any]) => (
                      <span key={type} className="text-[10px] px-1.5 py-0.5 rounded bg-cyan-500/10 text-cyan-400">
                        {type}: {count}
                      </span>
                    ))}
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center text-muted-foreground py-8">
                No clusters available. Train clustering model first.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Anomaly Table */}
      <div className="soc-card p-5">
        <h2 className="text-lg font-semibold mb-4">Detected Anomalies</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-muted-foreground text-xs uppercase tracking-wider border-b border-border/50">
                <th className="text-left py-2 px-3">Timestamp</th>
                <th className="text-left py-2 px-3">Type</th>
                <th className="text-left py-2 px-3">Score</th>
                <th className="text-left py-2 px-3">Source IP</th>
                <th className="text-left py-2 px-3">Cluster</th>
              </tr>
            </thead>
            <tbody>
              {anomalies.slice(0, 10).map((a: any) => (
                <tr key={a.id} className="border-b border-border/20 hover:bg-cyan-500/5">
                  <td className="py-2 px-3 text-muted-foreground">
                    {new Date(a.timestamp).toLocaleString()}
                  </td>
                  <td className="py-2 px-3">{a.anomaly_type || 'unknown'}</td>
                  <td className="py-2 px-3">
                    <span className={`font-mono ${a.anomaly_score > 0.7 ? 'text-red-400' : 'text-yellow-400'}`}>
                      {a.anomaly_score?.toFixed(4)}
                    </span>
                  </td>
                  <td className="py-2 px-3 font-mono text-muted-foreground">
                    {a.log_entry?.source_ip || 'N/A'}
                  </td>
                  <td className="py-2 px-3">
                    {a.cluster_id !== null ? (
                      <span className="text-xs px-1.5 py-0.5 rounded bg-cyan-500/10 text-cyan-400">
                        Cluster {a.cluster_id}
                      </span>
                    ) : (
                      <span className="text-muted-foreground">-</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
