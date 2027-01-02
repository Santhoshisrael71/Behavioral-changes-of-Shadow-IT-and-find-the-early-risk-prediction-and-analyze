import React, { useState } from 'react';
import {
  ResponsiveContainer,
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  ZAxis,
  Tooltip,
  CartesianGrid,
  LineChart,
  Line,
  ReferenceLine,
} from 'recharts';
import { RotateCcw, CloudUpload, Bot, Shield, CheckCircle2 } from 'lucide-react';
import type { ShadowITIncident, FirewallLog } from '../types';

export interface OverviewSummary {
  totalLogs: number;
  appsFound: number;
  highRiskCount: number;
  pendingCount: number;
  filteredCount: number;
  approvedCount: number;
  noiseReductionPct: number;
}

export interface ScanFeedback {
  verdict: 'SAFE_NOISE' | 'NORMAL' | 'RISKY';
  appName: string;
  riskScore: number;
  riskLevel: string;
  reason: string;
}

interface OverviewPageProps {
  incidents: ShadowITIncident[];
  logs: FirewallLog[];
  summary: OverviewSummary;
  isScanning: boolean;
  lastScan: ScanFeedback | null;
  onScanPreset: (preset: 'shadow-cloud' | 'ai-tool' | 'vpn-tunnel' | 'safe-os') => void;
  onReset: () => void;
  onSelectIncident: (inc: ShadowITIncident) => void;
  onOpenJustification: (inc: ShadowITIncident) => void;
  onOpenAdminReview: (inc: ShadowITIncident) => void;
}

type StatusFilter = 'ALL' | 'PENDING' | 'APPROVED' | 'BLOCKED';

function formatStatus(status: ShadowITIncident['status']) {
  if (status === 'JUSTIFICATION_PENDING') return 'Needs reason';
  if (status === 'UNDER_REVIEW') return 'Ready for decision';
  if (status === 'APPROVED') return 'Approved';
  if (status === 'TEMP_APPROVED') return 'Temp approved';
  if (status === 'REJECTED') return 'Blocked';
  if (status === 'CLOSED') return 'Closed';
  return 'Detected';
}

function riskBarColor(score: number) {
  if (score >= 75) return 'bg-forest-danger';
  if (score >= 55) return 'bg-forest-gold';
  return 'bg-forest-emerald';
}

function riskTextColor(score: number) {
  if (score >= 75) return 'text-forest-danger';
  if (score >= 55) return 'text-forest-gold';
  return 'text-forest-emerald';
}

export const OverviewPage: React.FC<OverviewPageProps> = ({
  incidents,
  logs,
  summary,
  isScanning,
  lastScan,
  onScanPreset,
  onReset,
  onSelectIncident,
  onOpenJustification,
  onOpenAdminReview,
}) => {
  const [filter, setFilter] = useState<StatusFilter>('ALL');

  const filteredIncidents = incidents.filter((inc) => {
    if (filter === 'PENDING') {
      return inc.status === 'JUSTIFICATION_PENDING' || inc.status === 'UNDER_REVIEW';
    }
    if (filter === 'APPROVED') {
      return inc.status === 'APPROVED' || inc.status === 'TEMP_APPROVED';
    }
    if (filter === 'BLOCKED') {
      return inc.status === 'REJECTED' || inc.status === 'CLOSED';
    }
    return true;
  });

  const normalClusters = [
    { x: 0.45, y: 0.15, z: 160, name: 'Normal Web Traffic' },
    { x: 0.55, y: 0.30, z: 210, name: 'Approved Work Tools' },
    { x: 0.35, y: 0.10, z: 130, name: 'Background OS Sync' },
  ];

  const riskyPoints = incidents.map((inc) => ({
    x: inc.eventMatrix.packetEntropy,
    y: Math.min(3, inc.eventMatrix.inOutRatio),
    z: Math.max(90, inc.riskAssessment.overallRiskScore * 3.8),
    name: `${inc.appName} (${inc.riskAssessment.overallRiskScore}/100)`,
  }));

  const driftTrend = [
    { time: '08:00', raw: 14, smooth: 14 },
    { time: '09:00', raw: 26, smooth: 18 },
    { time: '09:30', raw: 64, smooth: 34 },
    { time: '10:00', raw: 79, smooth: 50 },
    { time: '10:30', raw: 86, smooth: 63 },
    { time: '11:00', raw: 92, smooth: 73 },
    { time: '11:30', raw: 85, smooth: 77 },
  ];

  const filterTabs: { id: StatusFilter; label: string }[] = [
    { id: 'ALL', label: 'All' },
    { id: 'PENDING', label: 'Needs Decision' },
    { id: 'APPROVED', label: 'Approved' },
    { id: 'BLOCKED', label: 'Blocked' },
  ];

  return (
    <div className="space-y-4">
      {/* Compact 4-Column KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-forest-surface border border-forest-border rounded-lg px-4 py-3.5">
          <div className="text-[11px] font-medium text-forest-muted">Apps Scanned</div>
          <div className="mt-1 flex items-baseline justify-between gap-2">
            <span className="text-2xl font-bold text-forest-ink font-mono tabular-nums">
              {summary.appsFound}
            </span>
            <span className="text-[11px] text-forest-dim font-mono tabular-nums">
              {logs.length} logs
            </span>
          </div>
        </div>

        <div className="bg-forest-surface border border-forest-border rounded-lg px-4 py-3.5">
          <div className="text-[11px] font-medium text-forest-muted">Risky Apps</div>
          <div className="mt-1 flex items-baseline justify-between gap-2">
            <span className="text-2xl font-bold text-forest-danger font-mono tabular-nums">
              {summary.highRiskCount}
            </span>
            <span className="text-[11px] text-forest-dim">above threshold</span>
          </div>
        </div>

        <div className="bg-forest-surface border border-forest-border rounded-lg px-4 py-3.5">
          <div className="text-[11px] font-medium text-forest-muted">Needs Decision</div>
          <div className="mt-1 flex items-baseline justify-between gap-2">
            <span className="text-2xl font-bold text-forest-gold font-mono tabular-nums">
              {summary.pendingCount}
            </span>
            <span className="text-[11px] text-forest-dim">open queue</span>
          </div>
        </div>

        <div className="bg-forest-surface border border-forest-border rounded-lg px-4 py-3.5">
          <div className="text-[11px] font-medium text-forest-muted">Safe Noise Skipped</div>
          <div className="mt-1 flex items-baseline justify-between gap-2">
            <span className="text-2xl font-bold text-forest-emerald font-mono tabular-nums">
              {summary.filteredCount}
            </span>
            <span className="text-[11px] text-forest-dim">OS &amp; CDN</span>
          </div>
        </div>
      </div>

      {/* Compact Traffic Scanner Toolbar */}
      <div className="bg-forest-surface border border-forest-border rounded-lg px-4 py-3 space-y-2.5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5">
          <div className="min-w-0">
            <h2 className="text-[13px] font-semibold text-forest-ink">Live Traffic Scanner</h2>
            <p className="text-[11px] text-forest-muted">
              Simulate real network flows through the backend anomaly engine.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              disabled={isScanning}
              onClick={() => onScanPreset('shadow-cloud')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-forest-elevated hover:bg-forest-border border border-forest-border disabled:opacity-50 text-forest-ink text-xs font-medium whitespace-nowrap transition-colors duration-150 cursor-pointer"
            >
              <CloudUpload className="h-3.5 w-3.5 text-forest-emerald" />
              <span>Cloud Upload</span>
            </button>
            <button
              type="button"
              disabled={isScanning}
              onClick={() => onScanPreset('ai-tool')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-forest-elevated hover:bg-forest-border border border-forest-border disabled:opacity-50 text-forest-ink text-xs font-medium whitespace-nowrap transition-colors duration-150 cursor-pointer"
            >
              <Bot className="h-3.5 w-3.5 text-forest-gold" />
              <span>AI Tool</span>
            </button>
            <button
              type="button"
              disabled={isScanning}
              onClick={() => onScanPreset('vpn-tunnel')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-forest-elevated hover:bg-forest-border border border-forest-border disabled:opacity-50 text-forest-ink text-xs font-medium whitespace-nowrap transition-colors duration-150 cursor-pointer"
            >
              <Shield className="h-3.5 w-3.5 text-forest-danger" />
              <span>VPN Tunnel</span>
            </button>
            <button
              type="button"
              disabled={isScanning}
              onClick={() => onScanPreset('safe-os')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-forest-elevated hover:bg-forest-border border border-forest-border disabled:opacity-50 text-forest-ink text-xs font-medium whitespace-nowrap transition-colors duration-150 cursor-pointer"
            >
              <CheckCircle2 className="h-3.5 w-3.5 text-forest-emerald" />
              <span>OS Update</span>
            </button>
            <button
              type="button"
              disabled={isScanning}
              onClick={onReset}
              title="Reset sample data"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-forest-muted hover:text-forest-ink hover:bg-forest-elevated text-xs transition-colors duration-150 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {lastScan && (
          <div className="pt-2.5 border-t border-forest-border flex flex-wrap items-center gap-2 text-xs">
            <span className="font-semibold text-forest-ink">{lastScan.appName}</span>
            <span className="text-forest-dim" aria-hidden="true">·</span>
            <span
              className={
                lastScan.verdict === 'RISKY'
                  ? 'text-forest-danger font-semibold'
                  : lastScan.verdict === 'SAFE_NOISE'
                    ? 'text-forest-emerald font-semibold'
                    : 'text-forest-gold font-semibold'
              }
            >
              {lastScan.verdict === 'RISKY'
                ? `Risky (${lastScan.riskScore}/100)`
                : lastScan.verdict === 'SAFE_NOISE'
                  ? 'Safe noise filtered out'
                  : 'Normal traffic'}
            </span>
            <span className="text-forest-dim" aria-hidden="true">·</span>
            <span className="text-forest-muted">{lastScan.reason}</span>
          </div>
        )}
      </div>

      {/* High-Density Detected Apps Console Grid */}
      <section className="bg-forest-surface border border-forest-border rounded-lg overflow-hidden">
        <div className="px-4 py-2.5 border-b border-forest-border flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex items-center gap-2">
            <h2 className="text-[13px] font-semibold text-forest-ink">Detected Apps</h2>
            <span className="text-forest-dim" aria-hidden="true">·</span>
            <span className="text-[11px] font-mono tabular-nums text-forest-muted">
              {filteredIncidents.length} shown
            </span>
          </div>
          <div className="flex items-center gap-1 p-0.5 bg-forest-canvas border border-forest-border rounded-md self-start sm:self-auto">
            {filterTabs.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setFilter(t.id)}
                className={`px-2.5 py-1 text-[11px] font-medium rounded whitespace-nowrap transition-colors duration-150 cursor-pointer ${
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

        {filteredIncidents.length === 0 ? (
          <div className="p-8 text-center text-xs text-forest-muted">
            No apps in this filter. Run a traffic scan above to test detection.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-forest-border bg-forest-canvas/50 text-[11px] font-medium text-forest-muted">
                  <th className="py-2 px-4">Application</th>
                  <th className="py-2 px-3">User &amp; Dept</th>
                  <th className="py-2 px-3">Risk Score</th>
                  <th className="py-2 px-3">Status</th>
                  <th className="py-2 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-forest-border/70">
                {filteredIncidents.map((inc) => {
                  const score = inc.riskAssessment.overallRiskScore;
                  const needsAction =
                    inc.status === 'JUSTIFICATION_PENDING' || inc.status === 'UNDER_REVIEW';
                  return (
                    <tr
                      key={inc.id}
                      className="hover:bg-forest-elevated/70 transition-colors duration-150"
                    >
                      <td className="py-2.5 px-4">
                        <div className="font-semibold text-forest-ink text-[13px]">{inc.appName}</div>
                        <div className="text-[11px] text-forest-muted">{inc.appCategory}</div>
                      </td>
                      <td className="py-2.5 px-3">
                        <div className="text-forest-ink">{inc.user.split('@')[0]}</div>
                        <div className="text-[11px] text-forest-dim">{inc.department}</div>
                      </td>
                      <td className="py-2.5 px-3">
                        <div className="flex items-center gap-2">
                          <div className="w-20 h-1.5 bg-forest-canvas rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full ${riskBarColor(score)}`}
                              style={{ width: `${Math.min(100, score)}%` }}
                            />
                          </div>
                          <span className={`font-mono text-xs font-semibold tabular-nums ${riskTextColor(score)}`}>
                            {score}
                          </span>
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-forest-muted whitespace-nowrap">
                        {formatStatus(inc.status)}
                      </td>
                      <td className="py-2.5 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          {needsAction && (
                            <>
                              <button
                                type="button"
                                onClick={() => onOpenJustification(inc)}
                                className="px-2.5 py-1 text-[11px] font-medium text-forest-gold bg-forest-elevated hover:bg-forest-border border border-forest-border rounded whitespace-nowrap transition-colors cursor-pointer"
                              >
                                Reason
                              </button>
                              <button
                                type="button"
                                onClick={() => onOpenAdminReview(inc)}
                                className="px-2.5 py-1 text-[11px] font-bold text-[#04110c] bg-forest-emerald hover:bg-forest-emerald-hover rounded whitespace-nowrap transition-colors cursor-pointer"
                              >
                                Decide
                              </button>
                            </>
                          )}
                          <button
                            type="button"
                            onClick={() => onSelectIncident(inc)}
                            className="px-2 py-1 text-[11px] font-medium text-forest-muted hover:text-forest-ink rounded whitespace-nowrap transition-colors cursor-pointer"
                          >
                            Details
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Two Compact Visual Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        <div className="bg-forest-surface border border-forest-border rounded-lg p-4">
          <div className="mb-2.5 flex items-baseline justify-between gap-2">
            <div>
              <h3 className="text-[13px] font-semibold text-forest-ink">Normal vs Unusual Apps</h3>
              <p className="text-[11px] text-forest-muted">
                Emerald baseline clusters vs crimson outliers.
              </p>
            </div>
            <span className="text-[11px] font-mono text-forest-dim whitespace-nowrap">K-Means + IQR</span>
          </div>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 8, right: 12, bottom: 4, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1d2e27" />
                <XAxis
                  type="number"
                  dataKey="x"
                  name="Encryption"
                  domain={[0, 1]}
                  tick={{ fill: '#8da399', fontSize: 11 }}
                  stroke="#294036"
                />
                <YAxis
                  type="number"
                  dataKey="y"
                  name="Upload Ratio"
                  domain={[0, 3]}
                  tick={{ fill: '#8da399', fontSize: 11 }}
                  stroke="#294036"
                />
                <ZAxis type="number" dataKey="z" range={[65, 250]} />
                <Tooltip
                  cursor={{ strokeDasharray: '3 3', stroke: '#5e746a' }}
                  contentStyle={{
                    backgroundColor: '#0d1613',
                    border: '1px solid #294036',
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: '#ecf3ef',
                  }}
                />
                <Scatter name="Normal Baseline" data={normalClusters} fill="#10b981" />
                <Scatter name="Flagged Apps" data={riskyPoints} fill="#e05252" />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-forest-surface border border-forest-border rounded-lg p-4">
          <div className="mb-2.5 flex items-baseline justify-between gap-2">
            <div>
              <h3 className="text-[13px] font-semibold text-forest-ink">Risk Trend Over Time</h3>
              <p className="text-[11px] text-forest-muted">
                Gold curve smooths spikes to surface drift early.
              </p>
            </div>
            <span className="text-[11px] font-mono text-forest-dim whitespace-nowrap">EMA (α=0.35)</span>
          </div>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={driftTrend} margin={{ top: 8, right: 12, bottom: 4, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1d2e27" />
                <XAxis dataKey="time" tick={{ fill: '#8da399', fontSize: 11 }} stroke="#294036" />
                <YAxis domain={[0, 100]} tick={{ fill: '#8da399', fontSize: 11 }} stroke="#294036" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0d1613',
                    border: '1px solid #294036',
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: '#ecf3ef',
                  }}
                />
                <ReferenceLine y={45} stroke="#d4a853" strokeDasharray="4 4" strokeOpacity={0.65} />
                <Line
                  type="monotone"
                  dataKey="raw"
                  name="Raw Score"
                  stroke="#5e746a"
                  strokeWidth={1.5}
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="smooth"
                  name="Smoothed Risk"
                  stroke="#d4a853"
                  strokeWidth={2.5}
                  dot={{ r: 3, fill: '#d4a853' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
