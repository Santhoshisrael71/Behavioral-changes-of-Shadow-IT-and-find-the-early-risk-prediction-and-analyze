import React, { useState } from 'react';
import { Search, Plus, ChevronDown, ChevronUp } from 'lucide-react';
import type { FirewallLog, EventMatrixRow } from '../types';
import { buildEventMatrixRow, runAnomalyPipeline } from '../lib/algorithms';

interface LogsPageProps {
  logs: FirewallLog[];
  isScanning: boolean;
  onSubmitCustomLog: (payload: {
    applicationName: string;
    user: string;
    department: string;
    category: string;
    uploadMB: number;
    downloadMB: number;
    destPort: number;
    protocol: string;
    isBackgroundService: boolean;
  }) => Promise<void>;
  onInspectLog: (matrix: EventMatrixRow, log: FirewallLog) => void;
}

type LogFilter = 'ALL' | 'RISKY' | 'NORMAL' | 'SAFE_NOISE';

export const LogsPage: React.FC<LogsPageProps> = ({
  logs,
  isScanning,
  onSubmitCustomLog,
  onInspectLog,
}) => {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<LogFilter>('ALL');
  const [showForm, setShowForm] = useState(false);

  const [appName, setAppName] = useState('');
  const [user, setUser] = useState('');
  const [department, setDepartment] = useState('Engineering');
  const [category, setCategory] = useState('Unapproved SaaS');
  const [uploadMB, setUploadMB] = useState('180');
  const [downloadMB, setDownloadMB] = useState('12');
  const [destPort, setDestPort] = useState('443');
  const [protocol, setProtocol] = useState('HTTPS');
  const [isBackgroundService, setIsBackgroundService] = useState(false);

  const classified = logs.map((log) => {
    const matrix = buildEventMatrixRow([log]);
    const anomaly = runAnomalyPipeline(matrix);
    const kind: Exclude<LogFilter, 'ALL'> = log.isBackgroundService
      ? 'SAFE_NOISE'
      : anomaly.isIqrOutlier || log.action === 'ALERT'
        ? 'RISKY'
        : 'NORMAL';
    return { log, matrix, kind };
  });

  const visible = classified.filter(({ log, kind }) => {
    if (filter !== 'ALL' && kind !== filter) return false;
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return (
      log.applicationName.toLowerCase().includes(q) ||
      log.user.toLowerCase().includes(q) ||
      log.department.toLowerCase().includes(q) ||
      log.destDomain.toLowerCase().includes(q)
    );
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!appName.trim() || !user.trim()) return;
    await onSubmitCustomLog({
      applicationName: appName.trim(),
      user: user.trim(),
      department,
      category,
      uploadMB: Number(uploadMB) || 120,
      downloadMB: Number(downloadMB) || 10,
      destPort: Number(destPort) || 443,
      protocol,
      isBackgroundService,
    });
    setAppName('');
    setUser('');
    setShowForm(false);
  };

  return (
    <div className="space-y-4">
      <div className="bg-forest-surface border border-forest-border rounded-lg px-4 py-3.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div>
            <h2 className="text-[14px] font-semibold text-forest-ink">Network Logs</h2>
            <p className="text-xs text-forest-muted mt-0.5">
              Click any row to inspect its 8D Event Matrix numbers.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowForm((s) => !s)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-forest-emerald hover:bg-forest-emerald-hover text-[#04110c] text-xs font-bold whitespace-nowrap self-start sm:self-auto transition-colors cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Custom Log</span>
            {showForm ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          </button>
        </div>

        {showForm && (
          <form onSubmit={handleCreate} className="mt-3.5 pt-3.5 border-t border-forest-border grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label className="block text-[11px] font-medium text-forest-muted mb-1">App Name</label>
              <input
                required
                value={appName}
                onChange={(e) => setAppName(e.target.value)}
                placeholder="e.g. Mega Upload"
                className="w-full px-3 py-1.5 rounded-md bg-forest-canvas border border-forest-border-strong text-xs text-forest-ink focus:outline-none focus:border-forest-gold"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-forest-muted mb-1">User Email</label>
              <input
                required
                value={user}
                onChange={(e) => setUser(e.target.value)}
                placeholder="name@company.com"
                className="w-full px-3 py-1.5 rounded-md bg-forest-canvas border border-forest-border-strong text-xs text-forest-ink focus:outline-none focus:border-forest-gold"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-forest-muted mb-1">Department</label>
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full px-3 py-1.5 rounded-md bg-forest-canvas border border-forest-border-strong text-xs text-forest-ink focus:outline-none focus:border-forest-gold"
              >
                <option>Engineering</option>
                <option>Finance</option>
                <option>Sales</option>
                <option>HR</option>
                <option>Marketing</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-medium text-forest-muted mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-1.5 rounded-md bg-forest-canvas border border-forest-border-strong text-xs text-forest-ink focus:outline-none focus:border-forest-gold"
              >
                <option>Unapproved SaaS</option>
                <option>Personal Cloud Storage</option>
                <option>Generative AI</option>
                <option>VPN / Tunnel</option>
                <option>OS Service</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-medium text-forest-muted mb-1">Upload (MB)</label>
              <input
                type="number"
                min="0"
                value={uploadMB}
                onChange={(e) => setUploadMB(e.target.value)}
                className="w-full px-3 py-1.5 rounded-md bg-forest-canvas border border-forest-border-strong text-xs text-forest-ink font-mono tabular-nums focus:outline-none focus:border-forest-gold"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-forest-muted mb-1">Download (MB)</label>
              <input
                type="number"
                min="0"
                value={downloadMB}
                onChange={(e) => setDownloadMB(e.target.value)}
                className="w-full px-3 py-1.5 rounded-md bg-forest-canvas border border-forest-border-strong text-xs text-forest-ink font-mono tabular-nums focus:outline-none focus:border-forest-gold"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-forest-muted mb-1">Port &amp; Protocol</label>
              <div className="flex gap-2">
                <input
                  type="number"
                  min="1"
                  max="65535"
                  value={destPort}
                  onChange={(e) => setDestPort(e.target.value)}
                  className="w-24 px-3 py-1.5 rounded-md bg-forest-canvas border border-forest-border-strong text-xs text-forest-ink font-mono tabular-nums focus:outline-none focus:border-forest-gold"
                />
                <select
                  value={protocol}
                  onChange={(e) => setProtocol(e.target.value)}
                  className="flex-1 px-2 py-1.5 rounded-md bg-forest-canvas border border-forest-border-strong text-xs text-forest-ink focus:outline-none focus:border-forest-gold"
                >
                  <option>HTTPS</option>
                  <option>TLS</option>
                  <option>UDP</option>
                  <option>TCP</option>
                  <option>QUIC</option>
                </select>
              </div>
            </div>
            <div className="flex flex-col justify-end gap-2">
              <label className="inline-flex items-center gap-2 text-xs text-forest-muted cursor-pointer">
                <input
                  type="checkbox"
                  checked={isBackgroundService}
                  onChange={(e) => setIsBackgroundService(e.target.checked)}
                  className="rounded border-forest-border-strong accent-emerald-500"
                />
                Background OS / safe service
              </label>
              <button
                type="submit"
                disabled={isScanning}
                className="w-full px-4 py-1.5 rounded-md bg-forest-emerald hover:bg-forest-emerald-hover disabled:opacity-60 text-[#04110c] text-xs font-bold transition-colors cursor-pointer"
              >
                {isScanning ? 'Scanning…' : 'Scan & Check Risk'}
              </button>
            </div>
          </form>
        )}
      </div>

      <div className="bg-forest-surface border border-forest-border rounded-lg overflow-hidden">
        <div className="px-4 py-2.5 border-b border-forest-border flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="relative w-full sm:w-72">
            <Search className="h-3.5 w-3.5 text-forest-dim absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search app, user, or domain"
              className="w-full pl-8 pr-3 py-1.5 rounded-md bg-forest-canvas border border-forest-border-strong text-xs text-forest-ink placeholder:text-forest-dim focus:outline-none focus:border-forest-gold"
            />
          </div>

          <div className="flex items-center gap-1 p-0.5 bg-forest-canvas border border-forest-border rounded-md self-start sm:self-auto">
            {([
              { id: 'ALL', label: 'All' },
              { id: 'RISKY', label: 'Risky' },
              { id: 'NORMAL', label: 'Normal' },
              { id: 'SAFE_NOISE', label: 'Safe Noise' },
            ] as { id: LogFilter; label: string }[]).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setFilter(t.id)}
                className={`px-2.5 py-1 text-[11px] font-medium rounded whitespace-nowrap transition-colors cursor-pointer ${
                  filter === t.id
                    ? 'bg-forest-elevated text-forest-ink'
                    : 'text-forest-muted hover:text-forest-ink'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-forest-border bg-forest-canvas/50 text-[11px] text-forest-muted font-medium">
                <th className="py-2 px-4">Application</th>
                <th className="py-2 px-3">User</th>
                <th className="py-2 px-3">Upload / Download</th>
                <th className="py-2 px-3">Port</th>
                <th className="py-2 px-4 text-right">Result</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-forest-border/70">
              {visible.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-forest-muted">
                    No matching logs found.
                  </td>
                </tr>
              ) : (
                visible.map(({ log, matrix, kind }) => (
                  <tr
                    key={log.id}
                    onClick={() => onInspectLog(matrix, log)}
                    className="hover:bg-forest-elevated/70 cursor-pointer transition-colors duration-150"
                  >
                    <td className="py-2.5 px-4">
                      <div className="font-semibold text-forest-ink text-[13px]">{log.applicationName}</div>
                      <div className="text-[11px] text-forest-dim">{log.destDomain}</div>
                    </td>
                    <td className="py-2.5 px-3 text-forest-ink">
                      <div>{log.user.split('@')[0]}</div>
                      <div className="text-[11px] text-forest-dim">{log.department}</div>
                    </td>
                    <td className="py-2.5 px-3 font-mono tabular-nums text-forest-muted">
                      {(log.bytesSent / (1024 * 1024)).toFixed(1)} MB / {(log.bytesReceived / (1024 * 1024)).toFixed(1)} MB
                    </td>
                    <td className="py-2.5 px-3 font-mono tabular-nums text-forest-dim">
                      {log.protocol} {log.destPort}
                    </td>
                    <td className="py-2.5 px-4 text-right font-semibold whitespace-nowrap">
                      {kind === 'RISKY' && <span className="text-forest-danger">Risky</span>}
                      {kind === 'NORMAL' && <span className="text-forest-gold">Normal</span>}
                      {kind === 'SAFE_NOISE' && <span className="text-forest-emerald">Safe Noise</span>}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
