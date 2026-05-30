import { useState, useCallback } from 'react';
import { Upload, FileText, CheckCircle, AlertCircle, X, FileJson, FileCode, Database } from 'lucide-react';
import { api } from '../services/api';

const SOURCE_TYPES = [
  { value: 'auto', label: 'Auto Detect', description: 'Automatically detect log format' },
  { value: 'linux_auth', label: 'Linux Auth (/var/log/auth.log)', description: 'SSH, sudo, authentication logs' },
  { value: 'linux_syslog', label: 'Linux Syslog (/var/log/syslog)', description: 'System logs' },
  { value: 'linux_ssh', label: 'Linux SSH', description: 'SSH-specific logs' },
  { value: 'windows_security', label: 'Windows Security', description: 'Windows Security event logs' },
  { value: 'windows_powershell', label: 'PowerShell', description: 'PowerShell execution logs' },
  { value: 'windows_sysmon', label: 'Sysmon', description: 'Sysmon process/network logs' },
  { value: 'windows_rdp', label: 'RDP', description: 'Remote Desktop logs' },
  { value: 'apache_access', label: 'Apache Access', description: 'Apache access.log' },
  { value: 'apache_error', label: 'Apache Error', description: 'Apache error.log' },
  { value: 'nginx', label: 'Nginx', description: 'Nginx access logs' },
  { value: 'json_log', label: 'JSON Log', description: 'Generic JSON formatted logs' },
  { value: 'generic', label: 'Generic', description: 'Plain text logs' },
];

const ALLOWED_TYPES = ['.log', '.txt', '.json', '.csv', '.evtx'];
const MAX_FILE_SIZE = 100 * 1024 * 1024; // 100MB

export function LogUpload() {
  const [dragActive, setDragActive] = useState(false);
  const [files, setFiles] = useState<Array<{ file: File; status: string; progress: number; result?: any; error?: string }>>([]);
  const [sourceType, setSourceType] = useState('auto');

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  }, []);

  const validateFile = (file: File): string | null => {
    const ext = '.' + file.name.split('.').pop()?.toLowerCase();
    if (!ALLOWED_TYPES.includes(ext)) {
      return `Invalid file type. Allowed: ${ALLOWED_TYPES.join(', ')}`;
    }
    if (file.size > MAX_FILE_SIZE) {
      return `File too large. Max: ${MAX_FILE_SIZE / 1024 / 1024}MB`;
    }
    return null;
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const droppedFiles = Array.from(e.dataTransfer.files);
    const newFiles = droppedFiles.map(file => {
      const error = validateFile(file);
      return { file, status: error ? 'error' : 'pending', progress: 0, error: error || undefined };
    });

    setFiles(prev => [...prev, ...newFiles]);
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(e.target.files || []);
    const newFiles = selectedFiles.map(file => {
      const error = validateFile(file);
      return { file, status: error ? 'error' : 'pending', progress: 0, error: error || undefined };
    });
    setFiles(prev => [...prev, ...newFiles]);
  };

  const uploadFile = async (index: number) => {
    const fileEntry = files[index];
    if (!fileEntry || fileEntry.status === 'uploading' || fileEntry.status === 'completed') return;

    setFiles(prev => prev.map((f, i) => i === index ? { ...f, status: 'uploading', progress: 0 } : f));

    try {
      const result = await api.uploadLogs(fileEntry.file, sourceType);

      setFiles(prev => prev.map((f, i) => i === index ? {
        ...f,
        status: 'completed',
        progress: 100,
        result,
      } : f));
    } catch (error: any) {
      setFiles(prev => prev.map((f, i) => i === index ? {
        ...f,
        status: 'error',
        error: error.message || 'Upload failed',
      } : f));
    }
  };

  const uploadAll = () => {
    files.forEach((_, index) => {
      if (files[index].status === 'pending') {
        uploadFile(index);
      }
    });
  };

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  const clearCompleted = () => {
    setFiles(prev => prev.filter(f => f.status !== 'completed'));
  };

  const getFileIcon = (filename: string) => {
    if (filename.endsWith('.json')) return <FileJson className="w-5 h-5 text-yellow-400" />;
    if (filename.endsWith('.evtx')) return <FileCode className="w-5 h-5 text-blue-400" />;
    if (filename.endsWith('.csv')) return <Database className="w-5 h-5 text-green-400" />;
    return <FileText className="w-5 h-5 text-cyan-400" />;
  };

  const pendingCount = files.filter(f => f.status === 'pending').length;
  const completedCount = files.filter(f => f.status === 'completed').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <Upload className="w-6 h-6 text-cyan-400" />
          Log Upload Center
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Upload log files for analysis and threat detection
        </p>
      </div>

      {/* Source Type Selector */}
      <div className="soc-card p-4">
        <label className="text-sm font-medium mb-2 block">Log Source Type</label>
        <select
          value={sourceType}
          onChange={(e) => setSourceType(e.target.value)}
          className="w-full max-w-md h-10 px-3 rounded-md bg-muted/50 border border-border/50 focus:outline-none focus:border-cyan-500/50"
        >
          {SOURCE_TYPES.map(type => (
            <option key={type.value} value={type.value}>{type.label}</option>
          ))}
        </select>
        <p className="text-xs text-muted-foreground mt-1">
          {SOURCE_TYPES.find(t => t.value === sourceType)?.description}
        </p>
      </div>

      {/* Drop Zone */}
      <div
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        className={`soc-card p-8 text-center border-2 border-dashed transition-colors ${
          dragActive
            ? 'border-cyan-500 bg-cyan-500/5'
            : 'border-border/50 hover:border-cyan-500/30'
        }`}
      >
        <Upload className={`w-12 h-12 mx-auto mb-4 ${dragActive ? 'text-cyan-400' : 'text-muted-foreground'}`} />
        <p className="text-lg font-medium mb-2">
          {dragActive ? 'Drop files here' : 'Drag & drop log files here'}
        </p>
        <p className="text-sm text-muted-foreground mb-4">
          or click to browse. Supports: .log, .txt, .json, .csv, .evtx (max 100MB)
        </p>
        <label className="inline-flex items-center gap-2 px-4 py-2 bg-cyan-500/10 text-cyan-400 rounded-md hover:bg-cyan-500/20 cursor-pointer transition-colors">
          <Upload className="w-4 h-4" />
          Browse Files
          <input
            type="file"
            multiple
            accept=".log,.txt,.json,.csv,.evtx"
            onChange={handleFileSelect}
            className="hidden"
          />
        </label>
      </div>

      {/* File List */}
      {files.length > 0 && (
        <div className="soc-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Files ({files.length})</h2>
            <div className="flex items-center gap-2">
              {pendingCount > 0 && (
                <button
                  onClick={uploadAll}
                  className="flex items-center gap-2 px-4 py-2 bg-cyan-500/10 text-cyan-400 rounded-md hover:bg-cyan-500/20 transition-colors text-sm"
                >
                  <Upload className="w-4 h-4" />
                  Upload All ({pendingCount})
                </button>
              )}
              {completedCount > 0 && (
                <button
                  onClick={clearCompleted}
                  className="flex items-center gap-2 px-4 py-2 bg-muted/50 text-muted-foreground rounded-md hover:bg-muted transition-colors text-sm"
                >
                  Clear Completed
                </button>
              )}
            </div>
          </div>

          <div className="space-y-2">
            {files.map((fileEntry, index) => (
              <div
                key={index}
                className={`flex items-center gap-3 p-3 rounded-lg border transition-colors ${
                  fileEntry.status === 'completed' ? 'bg-green-500/5 border-green-500/20' :
                  fileEntry.status === 'error' ? 'bg-red-500/5 border-red-500/20' :
                  fileEntry.status === 'uploading' ? 'bg-cyan-500/5 border-cyan-500/20' :
                  'bg-muted/30 border-border/30'
                }`}
              >
                {getFileIcon(fileEntry.file.name)}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm truncate">{fileEntry.file.name}</span>
                    <span className="text-xs text-muted-foreground">
                      ({(fileEntry.file.size / 1024).toFixed(1)} KB)
                    </span>
                  </div>
                  {fileEntry.status === 'uploading' && (
                    <div className="w-full bg-muted/50 rounded-full h-1 mt-2">
                      <div className="bg-cyan-400 h-1 rounded-full animate-pulse" style={{ width: '60%' }} />
                    </div>
                  )}
                  {fileEntry.result && (
                    <div className="flex items-center gap-3 mt-1 text-xs">
                      <span className="text-green-400 flex items-center gap-1">
                        <CheckCircle className="w-3 h-3" />
                        {fileEntry.result.logs_inserted} logs inserted
                      </span>
                      <span className="text-muted-foreground">
                        {fileEntry.result.processing_time_ms}ms processing
                      </span>
                      <span className="text-cyan-400">Type: {fileEntry.result.source_type}</span>
                    </div>
                  )}
                  {fileEntry.error && (
                    <p className="text-xs text-red-400 flex items-center gap-1 mt-1">
                      <AlertCircle className="w-3 h-3" />
                      {fileEntry.error}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {fileEntry.status === 'pending' && (
                    <button
                      onClick={() => uploadFile(index)}
                      className="px-3 py-1.5 bg-cyan-500/10 text-cyan-400 rounded hover:bg-cyan-500/20 text-xs transition-colors"
                    >
                      Upload
                    </button>
                  )}
                  {fileEntry.status === 'completed' && (
                    <CheckCircle className="w-5 h-5 text-green-400" />
                  )}
                  {fileEntry.status === 'error' && (
                    <AlertCircle className="w-5 h-5 text-red-400" />
                  )}
                  <button
                    onClick={() => removeFile(index)}
                    className="p-1.5 text-muted-foreground hover:text-red-400 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
