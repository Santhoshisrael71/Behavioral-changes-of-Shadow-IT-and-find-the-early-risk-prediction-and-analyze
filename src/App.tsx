import React, { useState, useEffect, useCallback } from 'react';
import { X, Sigma } from 'lucide-react';
import { Header } from './components/Header';
import { OverviewPage, type OverviewSummary, type ScanFeedback } from './components/OverviewPage';
import { LogsPage } from './components/LogsPage';
import { ApprovedCatalogView } from './components/ApprovedCatalogView';
import { PipelineVisualizer } from './components/PipelineVisualizer';
import { IncidentDetailModal } from './components/IncidentDetailModal';
import { EmployeeJustificationModal } from './components/EmployeeJustificationModal';
import { AdminReviewModal } from './components/AdminReviewModal';
import { OfflineIndicator } from './components/OfflineIndicator';
import { Review2DownloadsBar } from './components/Review2DownloadsBar';
import {
  INITIAL_INCIDENTS,
  MOCK_FIREWALL_LOGS,
  INITIAL_APPROVED_APPS,
} from './lib/mockData';
import type {
  ShadowITIncident,
  FirewallLog,
  ApprovedApplication,
  EmployeeJustification,
  AdminDecision,
  EventMatrixRow,
} from './types';

function computeSummary(
  logs: FirewallLog[],
  incidents: ShadowITIncident[],
  approvedApps: ApprovedApplication[]
): OverviewSummary {
  const appsFound = new Set(logs.map((l) => l.applicationName)).size;
  const highRiskCount = incidents.filter(
    (i) =>
      (i.riskAssessment.riskLevel === 'CRITICAL' || i.riskAssessment.riskLevel === 'HIGH') &&
      i.status !== 'CLOSED' &&
      i.status !== 'REJECTED'
  ).length;
  const pendingCount = incidents.filter(
    (i) => i.status === 'JUSTIFICATION_PENDING' || i.status === 'UNDER_REVIEW'
  ).length;
  const filteredCount = logs.filter((l) => l.isBackgroundService).length;
  const approvedCount = approvedApps.filter((a) => a.status !== 'BLOCKED').length;

  return {
    totalLogs: logs.length,
    appsFound,
    highRiskCount,
    pendingCount,
    filteredCount,
    approvedCount,
    noiseReductionPct: logs.length
      ? Math.round((filteredCount / Math.max(1, logs.length)) * 1000) / 10
      : 0,
  };
}

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('overview');
  const [incidents, setIncidents] = useState<ShadowITIncident[]>(INITIAL_INCIDENTS);
  const [logs, setLogs] = useState<FirewallLog[]>(MOCK_FIREWALL_LOGS);
  const [approvedApps, setApprovedApps] = useState<ApprovedApplication[]>(INITIAL_APPROVED_APPS);
  const [summary, setSummary] = useState<OverviewSummary>(() =>
    computeSummary(MOCK_FIREWALL_LOGS, INITIAL_INCIDENTS, INITIAL_APPROVED_APPS)
  );

  const [isScanning, setIsScanning] = useState(false);
  const [lastScan, setLastScan] = useState<ScanFeedback | null>(null);

  const [selectedDetailIncident, setSelectedDetailIncident] = useState<ShadowITIncident | null>(null);
  const [justificationModalInc, setJustificationModalInc] = useState<ShadowITIncident | null>(null);
  const [adminReviewModalInc, setAdminReviewModalInc] = useState<ShadowITIncident | null>(null);
  const [inspectMatrixData, setInspectMatrixData] = useState<{
    matrix: EventMatrixRow;
    log: FirewallLog;
  } | null>(null);
  const [isAnalyzingAi, setIsAnalyzingAi] = useState(false);

  const loadOverview = useCallback(async () => {
    try {
      const res = await fetch('/api/overview', { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      setLogs(data.logs || []);
      setIncidents(data.incidents || []);
      setApprovedApps(data.approvedApps || []);
      if (data.summary) setSummary(data.summary);
    } catch {
      // Keep initial fallback state when offline
    }
  }, []);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const handleScanPreset = async (preset: 'shadow-cloud' | 'ai-tool' | 'vpn-tunnel' | 'safe-os') => {
    setIsScanning(true);
    try {
      const res = await fetch('/api/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ preset }),
      });
      if (!res.ok) return;
      const data = await res.json();
      setLogs((prev) => [data.log, ...prev]);
      if (data.incident) {
        setIncidents((prev) => [data.incident, ...prev]);
      }
      if (data.summary) setSummary(data.summary);

      const reason =
        data.verdict === 'SAFE_NOISE'
          ? data.falsePositive?.rationale || 'Recognized as benign background service.'
          : data.verdict === 'RISKY'
            ? data.risk?.summaryReason || 'Exceeded normal K-Means + IQR risk threshold.'
            : 'Traffic matches normal baseline behavior.';

      setLastScan({
        verdict: data.verdict,
        appName: data.log.applicationName,
        riskScore: data.risk?.overallRiskScore ?? 0,
        riskLevel: data.risk?.riskLevel ?? 'LOW',
        reason,
      });
      setActiveTab('overview');
    } finally {
      setIsScanning(false);
    }
  };

  const handleSubmitCustomLog = async (payload: {
    applicationName: string;
    user: string;
    department: string;
    category: string;
    uploadMB: number;
    downloadMB: number;
    destPort: number;
    protocol: string;
    isBackgroundService: boolean;
  }) => {
    setIsScanning(true);
    try {
      const res = await fetch('/api/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ log: payload }),
      });
      if (!res.ok) return;
      const data = await res.json();
      setLogs((prev) => [data.log, ...prev]);
      if (data.incident) {
        setIncidents((prev) => [data.incident, ...prev]);
      }
      if (data.summary) setSummary(data.summary);
      setLastScan({
        verdict: data.verdict,
        appName: data.log.applicationName,
        riskScore: data.risk?.overallRiskScore ?? 0,
        riskLevel: data.risk?.riskLevel ?? 'LOW',
        reason:
          data.verdict === 'SAFE_NOISE'
            ? data.falsePositive?.rationale || 'Filtered as safe background traffic.'
            : data.verdict === 'RISKY'
              ? data.risk?.summaryReason || 'Flagged as unusual activity.'
              : 'Matches normal behavior baseline.',
      });
      setActiveTab('overview');
    } finally {
      setIsScanning(false);
    }
  };

  const handleReset = async () => {
    setIsScanning(true);
    try {
      const res = await fetch('/api/reset', { method: 'POST' });
      if (!res.ok) return;
      const data = await res.json();
      setLogs(data.logs || []);
      setIncidents(data.incidents || []);
      setApprovedApps(data.approvedApps || []);
      if (data.summary) setSummary(data.summary);
      setLastScan(null);
    } finally {
      setIsScanning(false);
    }
  };

  const handleSubmitJustification = async (
    incidentId: string,
    justification: EmployeeJustification
  ) => {
    try {
      const res = await fetch(`/api/incidents/${incidentId}/justify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(justification),
      });
      if (!res.ok) return;
      const data = await res.json();
      setIncidents((prev) =>
        prev.map((inc) => (inc.id === incidentId ? data.incident : inc))
      );
      if (data.summary) setSummary(data.summary);
    } catch {
      // ignore network failure
    }
  };

  const handleAdminDecision = async (incidentId: string, decision: AdminDecision) => {
    try {
      const res = await fetch(`/api/incidents/${incidentId}/decision`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(decision),
      });
      if (!res.ok) return;
      const data = await res.json();
      setIncidents((prev) =>
        prev.map((inc) => (inc.id === incidentId ? data.incident : inc))
      );
      if (data.approvedApps) setApprovedApps(data.approvedApps);
      if (data.summary) setSummary(data.summary);
    } catch {
      // ignore network failure
    }
  };

  const handleAddApprovedApp = async (app: ApprovedApplication) => {
    try {
      const res = await fetch('/api/approved', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(app),
      });
      if (!res.ok) return;
      const data = await res.json();
      if (data.approvedApps) setApprovedApps(data.approvedApps);
      if (data.summary) setSummary(data.summary);
    } catch {
      setApprovedApps((prev) => [app, ...prev]);
    }
  };

  const handleRevokeApp = async (appId: string) => {
    try {
      const res = await fetch(`/api/approved/${appId}`, { method: 'DELETE' });
      if (!res.ok) return;
      const data = await res.json();
      if (data.approvedApps) setApprovedApps(data.approvedApps);
      if (data.summary) setSummary(data.summary);
    } catch {
      setApprovedApps((prev) => prev.filter((a) => a.id !== appId));
    }
  };

  const handleRunGeminiAnalysis = async (incident: ShadowITIncident) => {
    setIsAnalyzingAi(true);
    try {
      const res = await fetch('/api/gemini/analyze-incident', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ incident }),
      });
      const data = await res.json();

      setIncidents((prev) =>
        prev.map((inc) => {
          if (inc.id !== incident.id) return inc;
          const updated: ShadowITIncident = {
            ...inc,
            geminiExplanation: {
              narrative: data.narrative || 'Analysis complete.',
              threatVector: data.threatVector || 'Unauthorized Outbound Data Transfer',
              recommendedMitigation: data.recommendedMitigation || [
                'Review user account',
                'Verify data sensitivity',
              ],
            },
          };
          if (selectedDetailIncident?.id === inc.id) {
            setSelectedDetailIncident(updated);
          }
          return updated;
        })
      );
    } finally {
      setIsAnalyzingAi(false);
    }
  };

  return (
    <div className="min-h-screen bg-forest-canvas text-forest-ink flex flex-col font-sans">
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        openIncidentsCount={summary.pendingCount}
        onQuickScan={() => handleScanPreset('shadow-cloud')}
        isScanning={isScanning}
      />

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-4 space-y-4">
        {activeTab === 'overview' && (
          <OverviewPage
            incidents={incidents}
            logs={logs}
            summary={summary}
            isScanning={isScanning}
            lastScan={lastScan}
            onScanPreset={handleScanPreset}
            onReset={handleReset}
            onSelectIncident={setSelectedDetailIncident}
            onOpenJustification={setJustificationModalInc}
            onOpenAdminReview={setAdminReviewModalInc}
          />
        )}

        {activeTab === 'logs' && (
          <LogsPage
            logs={logs}
            isScanning={isScanning}
            onSubmitCustomLog={handleSubmitCustomLog}
            onInspectLog={(matrix, log) => setInspectMatrixData({ matrix, log })}
          />
        )}

        {activeTab === 'approved' && (
          <ApprovedCatalogView
            apps={approvedApps}
            onAddApprovedApp={handleAddApprovedApp}
            onRevokeApp={handleRevokeApp}
          />
        )}

        {activeTab === 'pipeline' && <PipelineVisualizer />}

        {/* Downloads kept neatly at the bottom so the software itself stays front and center */}
        <Review2DownloadsBar />
      </main>

      <footer className="no-print border-t border-forest-border bg-forest-surface py-3 px-6 text-xs text-forest-dim">
        <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span className="text-forest-muted">Shadow IT Guard — Early Risk Prediction &amp; Governance</span>
          <span className="font-mono text-forest-dim tabular-nums">
            8D Event Matrix · K-Means + IQR · EMA Drift
          </span>
        </div>
      </footer>

      {selectedDetailIncident && (
        <IncidentDetailModal
          incident={selectedDetailIncident}
          onClose={() => setSelectedDetailIncident(null)}
          onOpenJustification={(inc) => {
            setSelectedDetailIncident(null);
            setJustificationModalInc(inc);
          }}
          onOpenAdminReview={(inc) => {
            setSelectedDetailIncident(null);
            setAdminReviewModalInc(inc);
          }}
          onRunGeminiAnalysis={handleRunGeminiAnalysis}
          isAnalyzingAi={isAnalyzingAi}
        />
      )}

      {justificationModalInc && (
        <EmployeeJustificationModal
          incident={justificationModalInc}
          onClose={() => setJustificationModalInc(null)}
          onSubmitJustification={handleSubmitJustification}
        />
      )}

      {adminReviewModalInc && (
        <AdminReviewModal
          incident={adminReviewModalInc}
          onClose={() => setAdminReviewModalInc(null)}
          onSubmitDecision={handleAdminDecision}
        />
      )}

      {inspectMatrixData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#040806]/85 backdrop-blur-sm">
          <div className="bg-forest-surface border border-forest-border-strong rounded-lg max-w-2xl w-full p-5 text-forest-ink relative">
            <button
              type="button"
              onClick={() => setInspectMatrixData(null)}
              className="absolute top-4 right-4 p-1.5 rounded-md bg-forest-elevated text-forest-muted hover:text-forest-ink border border-forest-border cursor-pointer transition-colors"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-md bg-forest-elevated text-forest-gold border border-forest-border-strong">
                <Sigma className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-forest-ink">8D Event Matrix</h3>
                <p className="text-xs text-forest-muted">
                  {inspectMatrixData.log.applicationName} · {inspectMatrixData.log.destDomain}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
              {[
                { label: 'Packet Entropy', val: inspectMatrixData.matrix.packetEntropy },
                { label: 'Upload Ratio', val: `${inspectMatrixData.matrix.inOutRatio}x` },
                { label: 'Port Anomaly', val: inspectMatrixData.matrix.portAnomalyScore },
                { label: 'Off-Hours', val: inspectMatrixData.matrix.offHoursScore },
                { label: 'Frequency', val: `${inspectMatrixData.matrix.connectionFrequency}/min` },
                { label: 'Upload Speed', val: `${inspectMatrixData.matrix.transferVelocityMBps} MB/s` },
                { label: 'Reputation', val: `${inspectMatrixData.matrix.destReputationScore}/100` },
                { label: 'App Trust', val: `${Math.round(inspectMatrixData.matrix.processIntegrity * 100)}%` },
              ].map((item, idx) => (
                <div key={idx} className="p-2.5 bg-forest-canvas rounded-md border border-forest-border">
                  <div className="text-[11px] text-forest-muted">{item.label}</div>
                  <div className="mt-1 text-sm font-mono font-semibold text-forest-emerald tabular-nums">
                    {item.val}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <OfflineIndicator />
    </div>
  );
}
