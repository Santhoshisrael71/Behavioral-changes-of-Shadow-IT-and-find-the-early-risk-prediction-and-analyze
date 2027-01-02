import React, { useState } from 'react';
import {
  X,
  ShieldAlert,
  Sparkles,
  UserCheck,
  CheckCircle2,
  Copy,
  Check,
} from 'lucide-react';
import { ShadowITIncident } from '../types';

interface IncidentDetailModalProps {
  incident: ShadowITIncident;
  onClose: () => void;
  onOpenJustification: (inc: ShadowITIncident) => void;
  onOpenAdminReview: (inc: ShadowITIncident) => void;
  onRunGeminiAnalysis: (inc: ShadowITIncident) => void;
  isAnalyzingAi: boolean;
}

export const IncidentDetailModal: React.FC<IncidentDetailModalProps> = ({
  incident,
  onClose,
  onOpenJustification,
  onOpenAdminReview,
  onRunGeminiAnalysis,
  isAnalyzingAi,
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'matrix' | 'xai' | 'audit' | 'ai'>('overview');
  const [copiedJson, setCopiedJson] = useState(false);

  const risk = incident.riskAssessment;
  const matrix = incident.eventMatrix;
  const anomaly = incident.anomalyMetrics;
  const justification = incident.employeeJustification;
  const decision = incident.adminDecision;
  const audit = incident.auditTrail || [];

  const handleCopyJson = () => {
    navigator.clipboard.writeText(JSON.stringify(incident, null, 2));
    setCopiedJson(true);
    setTimeout(() => setCopiedJson(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#040806]/85 backdrop-blur-sm overflow-y-auto">
      <div className="bg-forest-surface border border-forest-border-strong rounded-lg max-w-4xl w-full p-5 shadow-2xl text-forest-ink relative max-h-[92vh] overflow-y-auto">
        <button
          id="btn-close-detail-modal"
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-md bg-forest-elevated text-forest-muted hover:text-forest-ink border border-forest-border transition-colors cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b border-forest-border pr-8">
          <div className="flex items-center gap-3">
            <div
              className={`p-2.5 rounded-md border ${
                risk.riskLevel === 'CRITICAL'
                  ? 'bg-forest-danger/15 text-forest-danger border-forest-danger/35'
                  : risk.riskLevel === 'HIGH'
                  ? 'bg-forest-gold/15 text-forest-gold border-forest-gold/35'
                  : 'bg-forest-emerald/15 text-forest-emerald border-forest-emerald/35'
              }`}
            >
              <ShieldAlert className="h-5 w-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-semibold text-forest-ink">{incident.appName}</h2>
                <span className="text-[11px] text-forest-muted font-medium">
                  {incident.appCategory}
                </span>
                <span className="text-[11px] text-forest-gold font-mono">
                  {incident.id}
                </span>
              </div>
              <p className="text-xs text-forest-muted mt-0.5">
                User: <span className="text-forest-ink">{incident.user}</span> ({incident.userRole}, {incident.department}) · Host:{' '}
                <span className="font-mono tabular-nums">{incident.deviceIp}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyJson}
              className="px-2.5 py-1.5 rounded-md bg-forest-elevated hover:bg-forest-border text-forest-muted hover:text-forest-ink text-xs border border-forest-border-strong transition-colors cursor-pointer inline-flex items-center gap-1"
              title="Copy Incident JSON"
            >
              {copiedJson ? <Check className="h-3.5 w-3.5 text-forest-emerald" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copiedJson ? 'Copied' : 'JSON'}</span>
            </button>
            <div
              className={`px-2.5 py-1.5 rounded-md text-xs font-semibold font-mono tabular-nums border ${
                risk.riskLevel === 'CRITICAL'
                  ? 'bg-forest-danger/15 text-forest-danger border-forest-danger/35'
                  : risk.riskLevel === 'HIGH'
                  ? 'bg-forest-gold/15 text-forest-gold border-forest-gold/35'
                  : 'bg-forest-emerald/15 text-forest-emerald border-forest-emerald/35'
              }`}
            >
              Risk {risk.overallRiskScore}/100 ({risk.riskLevel})
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-1 border-b border-forest-border pt-2.5 pb-2 text-xs">
          {[
            { id: 'overview', label: '1. Overview' },
            { id: 'matrix', label: '2. 8D Matrix & Math' },
            { id: 'xai', label: '3. Explainable Risk' },
            { id: 'audit', label: '4. Audit Trail' },
            { id: 'ai', label: '5. Deep Analysis' },
          ].map(tab => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-3 py-1.5 rounded-md font-medium transition-colors cursor-pointer border ${
                activeTab === tab.id
                  ? 'bg-forest-elevated text-forest-emerald border-forest-border-strong'
                  : 'text-forest-muted hover:text-forest-ink border-transparent'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === 'overview' && (
          <div className="mt-4 space-y-3.5 text-xs">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div className="p-3 bg-forest-canvas rounded-md border border-forest-border">
                <span className="text-forest-muted text-[11px]">Workflow State</span>
                <p className="font-semibold text-sm text-forest-emerald mt-0.5">{incident.status.replace('_', ' ')}</p>
              </div>
              <div className="p-3 bg-forest-canvas rounded-md border border-forest-border">
                <span className="text-forest-muted text-[11px]">Centroid Distance</span>
                <p className="font-mono tabular-nums font-semibold text-sm text-forest-gold mt-0.5">{anomaly.centroidDistance}</p>
              </div>
              <div className="p-3 bg-forest-canvas rounded-md border border-forest-border">
                <span className="text-forest-muted text-[11px]">Data Volume</span>
                <p className="font-mono tabular-nums font-semibold text-sm text-forest-ink mt-0.5">{matrix.totalBytesMB} MB</p>
              </div>
              <div className="p-3 bg-forest-canvas rounded-md border border-forest-border">
                <span className="text-forest-muted text-[11px]">Early Drift Velocity</span>
                <p className="font-mono tabular-nums font-semibold text-sm text-forest-gold mt-0.5">+{anomaly.earlyDriftVelocity}%/hr</p>
              </div>
            </div>

            {justification && (
              <div className="p-3.5 bg-forest-canvas border border-forest-gold/30 rounded-md">
                <h4 className="font-semibold text-forest-gold flex items-center gap-1.5 mb-1.5">
                  <UserCheck className="h-4 w-4" />
                  <span>Employee Justification Statement</span>
                </h4>
                <p className="text-forest-ink italic">&ldquo;{justification.businessNeed}&rdquo;</p>
                <div className="mt-2 grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px] text-forest-muted bg-forest-surface p-2.5 rounded border border-forest-border">
                  <div><strong className="text-forest-ink">Urgency:</strong> {justification.businessUrgency}</div>
                  <div><strong className="text-forest-ink">Data Class:</strong> {justification.dataClassificationInvolved}</div>
                  <div><strong className="text-forest-ink">Project:</strong> {justification.projectContext || 'N/A'}</div>
                </div>
              </div>
            )}

            {decision && (
              <div className="p-3.5 bg-forest-canvas rounded-md border border-forest-border">
                <h4 className="font-semibold text-forest-ink flex items-center gap-1.5 mb-1.5">
                  <CheckCircle2 className="h-4 w-4 text-forest-emerald" />
                  <span>Administrative Decision &amp; Policy</span>
                </h4>
                <p className="text-forest-muted">{decision.notes}</p>
                <div className="mt-2 text-[11px] text-forest-dim">
                  Decided by <strong className="text-forest-ink">{decision.reviewerName}</strong> · Action:{' '}
                  <span className="font-mono text-forest-emerald">{decision.policyUpdateAction}</span>
                </div>
              </div>
            )}

            {risk.mitreMapping && risk.mitreMapping.length > 0 && (
              <div className="p-3 bg-forest-canvas rounded-md border border-forest-border">
                <span className="font-semibold text-forest-muted block mb-1.5">MITRE ATT&amp;CK Techniques</span>
                <div className="flex flex-wrap gap-1.5">
                  {risk.mitreMapping.map((mitre, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-0.5 bg-forest-danger/10 text-forest-danger border border-forest-danger/25 rounded font-mono text-[11px]"
                    >
                      {mitre}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'matrix' && (
          <div className="mt-4 space-y-3.5 text-xs">
            <div className="p-3 bg-forest-canvas rounded-md border border-forest-border">
              <h4 className="font-semibold text-forest-emerald mb-1">Mathematical Vector Transformation: x_i in [0, 1]^8</h4>
              <p className="text-forest-muted text-[11px]">
                Raw firewall flow attributes are normalized and projected into an 8-dimensional space for Euclidean distance evaluation against baseline cluster centroids.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {[
                { label: 'Packet Entropy (E_i)', val: matrix.packetEntropy, desc: 'Randomness/encryption score' },
                { label: 'In/Out Ratio (R_io)', val: `${matrix.inOutRatio}x`, desc: 'Outbound exfiltration ratio' },
                { label: 'Port Anomaly (P_port)', val: matrix.portAnomalyScore, desc: 'Non-standard port penalty' },
                { label: 'Off-Hours Factor (H_off)', val: matrix.offHoursScore, desc: 'Activity outside normal hours' },
                { label: 'Conn Frequency (F_conn)', val: `${matrix.connectionFrequency}/min`, desc: 'Flow generation frequency' },
                { label: 'Transfer Velocity (V_trans)', val: `${matrix.transferVelocityMBps} MB/s`, desc: 'Peak outbound throughput' },
                { label: 'Dest Reputation (I_rep)', val: `${matrix.destReputationScore}/100`, desc: 'ASN / Domain threat score' },
                { label: 'Process Integrity (K_proc)', val: `${Math.round(matrix.processIntegrity * 100)}%`, desc: 'Executable signature trust' },
              ].map((item, idx) => (
                <div key={idx} className="p-2.5 bg-forest-canvas rounded-md border border-forest-border">
                  <span className="text-forest-muted text-[10px] font-medium">{item.label}</span>
                  <div className="font-mono tabular-nums font-semibold text-sm text-forest-emerald mt-0.5">{item.val}</div>
                  <p className="text-[10px] text-forest-dim mt-1">{item.desc}</p>
                </div>
              ))}
            </div>

            <div className="p-3 bg-forest-canvas rounded-md border border-forest-gold/30 font-mono text-[11px] space-y-1 text-forest-gold">
              <div>K-Means Centroid Distance: d(x_i, &mu;_k) = {anomaly.centroidDistance}</div>
              <div>IQR Outlier Test: Threshold T = Q3 + 1.5*IQR = {anomaly.upperThreshold} (Result: {anomaly.isIqrOutlier ? 'OUTLIER DETECTED' : 'NORMAL'})</div>
              <div>Temporal EMA Score: S_t = 0.35 * A_t + 0.65 * S_(t-1) = {anomaly.stabilizationScore}</div>
            </div>
          </div>
        )}

        {activeTab === 'xai' && (
          <div className="mt-4 space-y-3 text-xs">
            <div className="p-3 bg-forest-canvas rounded-md border border-forest-border">
              <h4 className="font-semibold text-forest-ink mb-1">Explainable AI (XAI) Feature Contributions</h4>
              <p className="text-forest-muted text-[11px]">
                Decomposes the final risk score (<span className="font-mono tabular-nums text-forest-emerald">{risk.overallRiskScore}/100</span>) into positive and negative attribution weights.
              </p>
            </div>

            <div className="space-y-2">
              {risk.explainableFactors.map((factor, idx) => (
                <div key={idx} className="p-3 bg-forest-canvas rounded-md border border-forest-border flex items-start gap-3">
                  <span
                    className={`px-2 py-0.5 rounded font-mono tabular-nums font-semibold text-xs border shrink-0 ${
                      factor.weight > 20
                        ? 'bg-forest-danger/15 text-forest-danger border-forest-danger/30'
                        : factor.weight > 0
                        ? 'bg-forest-gold/15 text-forest-gold border-forest-gold/30'
                        : 'bg-forest-emerald/15 text-forest-emerald border-forest-emerald/30'
                    }`}
                  >
                    {factor.weight > 0 ? `+${factor.weight}` : factor.weight}
                  </span>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <strong className="text-forest-ink text-xs">{factor.factor}</strong>
                      <span className="text-[10px] text-forest-dim font-mono uppercase">
                        {factor.category}
                      </span>
                    </div>
                    <p className="text-forest-muted text-[11px] mt-0.5">{factor.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'audit' && (
          <div className="mt-4 space-y-3 text-xs">
            <div className="flex items-center justify-between p-3 bg-forest-canvas rounded-md border border-forest-border">
              <div>
                <h4 className="font-semibold text-forest-ink">Immutable Governance Audit Log</h4>
                <p className="text-forest-muted text-[11px]">Chronological lifecycle record for SOC2 / ISO 27001 compliance readiness.</p>
              </div>
              <span className="text-[11px] text-forest-emerald font-mono tabular-nums">
                {audit.length} Events
              </span>
            </div>

            <div className="relative border-l border-forest-border-strong ml-2.5 pl-4 space-y-3 py-1">
              {audit.map((entry, idx) => (
                <div key={idx} className="relative">
                  <div className="absolute -left-[21px] top-1.5 w-2.5 h-2.5 rounded-full bg-forest-emerald border-2 border-forest-surface" />
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                    <span className="font-semibold text-forest-emerald">{entry.action}</span>
                    <span className="text-forest-dim">·</span>
                    <span className="text-forest-muted font-mono tabular-nums">{new Date(entry.timestamp).toLocaleTimeString()}</span>
                    <span className="text-forest-dim">·</span>
                    <span className="text-forest-ink font-medium">{entry.actor}</span>
                  </div>
                  <p className="text-forest-muted text-[11px] mt-1 bg-forest-canvas p-2 rounded border border-forest-border">
                    {entry.details}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'ai' && (
          <div className="mt-4 space-y-3 text-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 bg-forest-canvas rounded-md border border-forest-gold/35">
              <div className="flex items-center gap-2.5">
                <Sparkles className="h-4 w-4 text-forest-gold shrink-0" />
                <div>
                  <h4 className="font-semibold text-forest-ink">Threat Intelligence Synthesis</h4>
                  <p className="text-forest-muted text-[11px]">Server-side reasoning on behavioral anomalies, MITRE patterns, and remediation.</p>
                </div>
              </div>
              <button
                id="btn-trigger-ai-refresh"
                type="button"
                onClick={() => onRunGeminiAnalysis(incident)}
                disabled={isAnalyzingAi}
                className="px-3 py-1.5 bg-forest-emerald hover:bg-forest-emerald-hover text-[#04110c] font-semibold rounded-md text-xs transition-colors cursor-pointer disabled:opacity-50 shrink-0"
              >
                {isAnalyzingAi ? 'Analyzing...' : 'Generate Fresh Synthesis'}
              </button>
            </div>

            {incident.geminiExplanation ? (
              <div className="space-y-2.5">
                <div className="p-3.5 bg-forest-canvas rounded-md border border-forest-border">
                  <h5 className="font-semibold text-forest-gold mb-1">Executive Threat Narrative</h5>
                  <p className="text-forest-ink leading-relaxed">{incident.geminiExplanation.narrative}</p>
                </div>

                <div className="p-3.5 bg-forest-canvas rounded-md border border-forest-border">
                  <h5 className="font-semibold text-forest-danger mb-1">Primary Threat Vector</h5>
                  <p className="text-forest-ink font-mono text-[11px]">{incident.geminiExplanation.threatVector}</p>
                </div>

                <div className="p-3.5 bg-forest-canvas rounded-md border border-forest-border">
                  <h5 className="font-semibold text-forest-emerald mb-1.5">Recommended Remediation Steps</h5>
                  <ul className="list-disc list-inside space-y-1 text-forest-muted text-[11px]">
                    {incident.geminiExplanation.recommendedMitigation.map((step, idx) => (
                      <li key={idx}>{step}</li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : (
              <div className="p-8 bg-forest-canvas rounded-md border border-forest-border text-center text-forest-muted">
                <Sparkles className="h-7 w-7 mx-auto text-forest-gold mb-2 opacity-70" />
                <p className="text-sm font-semibold text-forest-ink">No Threat Report Generated Yet</p>
                <p className="text-xs text-forest-dim mt-1">Click the button above to run deep synthesis on this incident&apos;s telemetry.</p>
              </div>
            )}
          </div>
        )}

        <div className="mt-4 pt-3.5 border-t border-forest-border flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <button
              id="btn-modal-open-justification"
              type="button"
              onClick={() => {
                onClose();
                onOpenJustification(incident);
              }}
              className="px-3 py-1.5 bg-forest-gold/15 hover:bg-forest-gold/25 text-forest-gold border border-forest-gold/40 text-xs font-semibold rounded-md transition-colors cursor-pointer inline-flex items-center gap-1.5"
            >
              <UserCheck className="h-3.5 w-3.5" />
              <span>Justification Portal</span>
            </button>
            <button
              id="btn-modal-open-admin-review"
              type="button"
              onClick={() => {
                onClose();
                onOpenAdminReview(incident);
              }}
              className="px-3 py-1.5 bg-forest-emerald hover:bg-forest-emerald-hover text-[#04110c] text-xs font-semibold rounded-md transition-colors cursor-pointer inline-flex items-center gap-1.5"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>IT Admin Review</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-1.5 bg-forest-elevated hover:bg-forest-border text-forest-muted hover:text-forest-ink text-xs font-medium rounded-md border border-forest-border-strong transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
