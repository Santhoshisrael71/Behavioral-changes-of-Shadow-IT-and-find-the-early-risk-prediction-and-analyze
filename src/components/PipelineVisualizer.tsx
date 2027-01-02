import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle,
  Layers,
  ShieldAlert,
  Cpu,
  Sparkles,
  UserCheck,
  Clock,
  FileCheck,
  Filter,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

export const PipelineVisualizer: React.FC = () => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [selectedStage, setSelectedStage] = useState<string | null>(null);

  const improvedStages = [
    {
      id: 'logs',
      name: '1. Firewall Ingestion',
      category: 'Data Layer',
      desc: 'High-throughput NetFlow & firewall flow parsing with L7 App-ID resolution.',
      math: 'F = {f_1, f_2, ..., f_M}',
      icon: Layers,
      highlight: false,
    },
    {
      id: 'filtering',
      name: '2. Log Filtering',
      category: 'Data Layer',
      desc: 'Deduplication, micro-flow window aggregation, and known CDN baseline mapping.',
      math: 'W_tau = aggregate(f_t, tau = 60s)',
      icon: Filter,
      highlight: false,
    },
    {
      id: 'matrix',
      name: '3. 8D Event Matrix',
      category: 'Feature Engineering',
      desc: 'Extracts 8 normalized behavioral dimensions (Entropy, In/Out Ratio, Non-standard Ports, Off-hours, Velocity).',
      math: 'x_i in [0, 1]^8',
      icon: Cpu,
      highlight: false,
    },
    {
      id: 'kmeans_iqr',
      name: '4. K-Means + IQR + EMA',
      category: 'Statistical ML Engine',
      desc: 'Centroid Euclidean distance d(x_i, mu_k), adaptive statistical IQR outlier gating (Q3 + 1.5*IQR), and temporal EMA stabilization S_t.',
      math: 'S_t = alpha * A_t + (1 - alpha) * S_{t-1}',
      icon: Cpu,
      highlight: true,
    },
    {
      id: 'explainable_risk',
      name: '5. Explainable Risk (XAI)',
      category: 'Feature 3: XAI Risk Scoring',
      desc: 'Multi-factor weighted risk score R(x) with SHAP-style additive feature contribution reasons.',
      math: 'R(x) = sum(w_i * Phi_i)',
      icon: Sparkles,
      highlight: true,
    },
    {
      id: 'catalog_check',
      name: '6. Approved Catalog Check',
      category: 'Governance Check',
      desc: 'Compares binary and domain against the sanctioned corporate software directory.',
      math: 'App in C_approved ? Sanctioned : ShadowIT',
      icon: FileCheck,
      highlight: false,
    },
    {
      id: 'fp_verification',
      name: '7. False-Positive Check',
      category: 'Feature 5: FP Verification',
      desc: 'Verifies OS telemetry (Windows Update, Apple APNs, CORS) from true interactive Shadow IT SaaS.',
      math: 'IsDaemon || IsCORSPreflight -> Suppress',
      icon: CheckCircle,
      highlight: true,
    },
    {
      id: 'incident',
      name: '8. Shadow IT Incident',
      category: 'Feature 4: Lifecycle Mgmt',
      desc: 'Creates stateful incident entity with immutable audit log and early risk trajectory indicator.',
      math: 'Delta R / Delta t > +15% -> Escalated Alert',
      icon: ShieldAlert,
      highlight: true,
    },
    {
      id: 'justification',
      name: '9. Employee Justification',
      category: 'Feature 2: Justification Intake',
      desc: 'Automated prompt collects business need, urgency, data classification, and alternatives considered.',
      math: 'Submit(BusinessNeed, DataClass, Urgency)',
      icon: UserCheck,
      highlight: true,
    },
    {
      id: 'admin_review',
      name: '10. IT Admin Review',
      category: 'Feature 1: Automated Workflow',
      desc: 'SecOps decision matrix: Permanent Approval, 14-day Temp Approval with TTL, or Quarantine & Block.',
      math: 'Decision in {Approve, TempApprove, Reject}',
      icon: CheckCircle,
      highlight: true,
    },
    {
      id: 'audit_expiry',
      name: '11. Audit & Expiry Re-check',
      category: 'Closed-Loop Governance',
      desc: 'Append-only audit history, automated TTL expiration trigger, and user trust profile updating.',
      math: 't > ExpiresAt -> AutoRevoke & ReAudit',
      icon: Clock,
      highlight: true,
    },
  ];

  return (
    <div className="bg-forest-surface border border-forest-border rounded-lg p-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 rounded-md bg-forest-elevated text-forest-gold border border-forest-border-strong">
            <Layers className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-forest-ink flex flex-wrap items-center gap-2">
              <span>Architectural Extension Comparison</span>
              <span className="text-[10px] font-mono uppercase tracking-wider text-forest-emerald">
                5 Novel Features Active
              </span>
            </h3>
            <p className="text-xs text-forest-muted">
              Extending the baseline 5-step detection pipeline into an end-to-end 11-stage governance system.
            </p>
          </div>
        </div>

        <button
          id="btn-toggle-pipeline-details"
          type="button"
          onClick={() => setIsExpanded(!isExpanded)}
          className="inline-flex items-center gap-1.5 text-xs text-forest-emerald hover:text-forest-ink font-medium px-3 py-1.5 rounded-md bg-forest-elevated border border-forest-border-strong cursor-pointer shrink-0 transition-colors"
        >
          <span>{isExpanded ? 'Collapse Comparison' : 'Expand Full Comparison'}</span>
          {isExpanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
        </button>
      </div>

      <div className="mt-3.5 pt-3 border-t border-forest-border overflow-x-auto pb-1">
        <div className="flex items-center gap-1.5 min-w-max text-[11px]">
          <span className="text-[11px] font-medium text-forest-dim mr-1 uppercase tracking-wider">Pipeline</span>
          {improvedStages.map((stage, idx) => {
            const Icon = stage.icon;
            const isSelected = selectedStage === stage.id;
            return (
              <React.Fragment key={stage.id}>
                <button
                  id={`btn-stage-${stage.id}`}
                  type="button"
                  onClick={() => setSelectedStage(isSelected ? null : stage.id)}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md transition-colors cursor-pointer border ${
                    isSelected
                      ? 'bg-forest-emerald text-[#04110c] border-forest-emerald font-semibold'
                      : stage.highlight
                      ? 'bg-forest-canvas text-forest-ink border-forest-gold/40 hover:border-forest-gold'
                      : 'bg-forest-elevated/70 text-forest-muted border-forest-border hover:text-forest-ink'
                  }`}
                >
                  <Icon
                    className={`h-3 w-3 ${
                      isSelected ? 'text-[#04110c]' : stage.highlight ? 'text-forest-gold' : 'text-forest-dim'
                    }`}
                  />
                  <span>{stage.name.split('. ')[1]}</span>
                </button>
                {idx < improvedStages.length - 1 && (
                  <ArrowRight className="h-3 w-3 text-forest-dim shrink-0" />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {selectedStage && (
        <div className="mt-3 p-3 bg-forest-canvas border border-forest-emerald/35 rounded-md text-xs">
          {(() => {
            const s = improvedStages.find(st => st.id === selectedStage);
            if (!s) return null;
            return (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-forest-emerald text-sm">{s.name}</span>
                    <span className="text-[10px] font-mono text-forest-gold uppercase tracking-wider">
                      {s.category}
                    </span>
                  </div>
                  <p className="text-forest-muted mt-1">{s.desc}</p>
                </div>
                <div className="p-2 bg-forest-surface rounded-md border border-forest-border font-mono text-forest-emerald text-xs shrink-0">
                  {s.math}
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {isExpanded && (
        <div className="mt-4 pt-4 border-t border-forest-border grid grid-cols-1 md:grid-cols-2 gap-3.5 text-xs">
          <div className="bg-forest-canvas p-3.5 rounded-md border border-forest-border">
            <div className="flex items-center justify-between mb-2.5">
              <span className="font-semibold text-forest-ink flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-forest-gold" />
                <span>Existing Research Paper Pipeline</span>
              </span>
              <span className="text-[10px] font-mono uppercase tracking-wider text-forest-gold">Baseline</span>
            </div>
            <div className="space-y-1.5 text-forest-muted font-mono text-[11px]">
              <div className="p-2 bg-forest-surface rounded border border-forest-border">1. Firewall Logs Collection</div>
              <div className="p-2 bg-forest-surface rounded border border-forest-border">2. Basic Flow Filtering</div>
              <div className="p-2 bg-forest-surface rounded border border-forest-border">3. Standard Event Matrix Aggregation</div>
              <div className="p-2 bg-forest-surface rounded border border-forest-border">4. K-Means + IQR Outlier Detection</div>
              <div className="p-2 bg-forest-surface rounded border border-forest-border">5. Raw Anomaly Output (Low/Med/High) &amp; Store</div>
            </div>
            <div className="mt-2.5 text-forest-danger text-[11px] bg-forest-danger/10 p-2.5 rounded border border-forest-danger/30">
              <strong>Deficiencies:</strong> 28.5% false-positive rate on OS telemetry, zero employee context, unexplainable binary flags, and no actionable approval or quarantine lifecycle.
            </div>
          </div>

          <div className="bg-forest-canvas p-3.5 rounded-md border border-forest-emerald/35">
            <div className="flex items-center justify-between mb-2.5">
              <span className="font-semibold text-forest-emerald flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-forest-emerald" />
                <span>Proposed Closed-Loop Governance Architecture</span>
              </span>
              <span className="text-[10px] font-mono uppercase tracking-wider text-forest-emerald">Extended</span>
            </div>
            <div className="space-y-2 text-forest-muted text-[11px]">
              <div className="flex items-start gap-2">
                <span className="w-4 text-forest-gold font-mono font-semibold shrink-0">1.</span>
                <span><strong className="text-forest-ink">Automated Approval Workflow:</strong> Detected &rarr; Justification &rarr; Review &rarr; Sanction/Reject</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="w-4 text-forest-gold font-mono font-semibold shrink-0">2.</span>
                <span><strong className="text-forest-ink">Employee Justification Portal:</strong> Business urgency, data classification, and alternative tooling intake</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="w-4 text-forest-gold font-mono font-semibold shrink-0">3.</span>
                <span><strong className="text-forest-ink">Explainable Risk Scoring (XAI):</strong> SHAP-style factor breakdown across 5 dimensions</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="w-4 text-forest-gold font-mono font-semibold shrink-0">4.</span>
                <span><strong className="text-forest-ink">Incident Lifecycle Management:</strong> Immutable audit history, early drift velocity, and auto-expiry</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="w-4 text-forest-gold font-mono font-semibold shrink-0">5.</span>
                <span><strong className="text-forest-ink">False-Positive Verification Engine:</strong> Filters OS telemetry &amp; CORS to reduce noise by 92.6%</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
