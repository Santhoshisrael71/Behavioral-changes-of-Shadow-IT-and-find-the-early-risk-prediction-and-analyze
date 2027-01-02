import React, { useState } from 'react';
import {
  X,
  CheckCircle,
  Clock,
  ShieldAlert,
  FileText,
  Layers,
  Copy,
  Check,
  FileBadge,
  FileCode2,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { ShadowITIncident, AdminDecision } from '../types';
import { ADMIN_DECISION_TEMPLATES, AdminDecisionTemplate } from '../lib/templates';

interface AdminReviewModalProps {
  incident: ShadowITIncident;
  onClose: () => void;
  onSubmitDecision: (incidentId: string, decision: AdminDecision) => void;
}

export const AdminReviewModal: React.FC<AdminReviewModalProps> = ({
  incident,
  onClose,
  onSubmitDecision,
}) => {
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('temp-14d-sandbox');
  const [formatMode, setFormatMode] = useState<'FORM' | 'AUDIT_CERTIFICATE' | 'SIEM_POLICY_JSON'>('FORM');
  const [copiedText, setCopiedText] = useState(false);

  const [selectedDecision, setSelectedDecision] = useState<'APPROVE' | 'TEMP_APPROVE' | 'REJECT' | 'QUARANTINE' | 'FALSE_POSITIVE'>('TEMP_APPROVE');
  const [durationDays, setDurationDays] = useState<number>(14);
  const [adminNotes, setAdminNotes] = useState<string>(ADMIN_DECISION_TEMPLATES[0].notes);
  const [reviewerName, setReviewerName] = useState<string>('Alex Mercer (Lead SecOps Analyst)');
  const [policyUpdateAction, setPolicyUpdateAction] = useState<'ADD_TO_SANCTIONED' | 'ADD_TO_BLOCKLIST' | 'UPDATE_WHITELIST' | 'CREATE_CONDITIONAL_POLICY'>('CREATE_CONDITIONAL_POLICY');

  const risk = incident.riskAssessment;
  const justification = incident.employeeJustification;

  const handleApplyTemplate = (tmpl: AdminDecisionTemplate) => {
    setSelectedTemplateId(tmpl.id);
    setSelectedDecision(tmpl.decision);
    if (tmpl.durationDays) {
      setDurationDays(tmpl.durationDays);
    }
    setPolicyUpdateAction(tmpl.policyUpdateAction);
    setReviewerName(tmpl.reviewerName);
    setAdminNotes(tmpl.notes);
  };

  const handleDecisionSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    let expiresAt: string | undefined = undefined;
    if (selectedDecision === 'TEMP_APPROVE') {
      const expDate = new Date();
      expDate.setDate(expDate.getDate() + durationDays);
      expiresAt = expDate.toISOString();
    }

    const decision: AdminDecision = {
      decidedAt: new Date().toISOString(),
      decision: selectedDecision,
      notes: adminNotes || `Decision ${selectedDecision} executed by ${reviewerName}.`,
      reviewerName,
      temporaryDurationDays: selectedDecision === 'TEMP_APPROVE' ? durationDays : undefined,
      expiresAt,
      policyUpdateAction,
    };

    if (selectedDecision === 'APPROVE' || selectedDecision === 'TEMP_APPROVE') {
      try {
        confetti({
          particleCount: 70,
          spread: 60,
          origin: { y: 0.7 },
          colors: ['#10b981', '#d4a853', '#ecf3ef'],
        });
      } catch {
        // confetti fallback
      }
    }

    onSubmitDecision(incident.id, decision);
    onClose();
  };

  const generateSiemPolicyJson = () => {
    return JSON.stringify({
      schema: 'citadel.secops.policy.v2',
      incidentId: incident.id,
      timestamp: new Date().toISOString(),
      action: selectedDecision,
      target: {
        application: incident.appName,
        category: incident.appCategory,
        destinationDomain: incident.deviceIp,
        user: incident.user,
        department: incident.department,
      },
      policyParameters: {
        enforcementMode: policyUpdateAction,
        ttlDays: selectedDecision === 'TEMP_APPROVE' ? durationDays : null,
        inspector: reviewerName,
        dlpInspection: 'STRICT_ENTROPY_MONITORING',
      },
      auditSignOff: {
        justificationReviewed: !!justification,
        decisionNotes: adminNotes,
        signature: `SHA256:${Math.random().toString(36).substring(2, 15)}`,
      },
    }, null, 2);
  };

  const handleCopyText = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#040806]/85 backdrop-blur-sm overflow-y-auto">
      <div className="bg-forest-surface border border-forest-border-strong rounded-lg max-w-3xl w-full p-5 shadow-2xl text-forest-ink relative max-h-[92vh] overflow-y-auto">
        <button
          id="btn-close-admin-modal"
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-md bg-forest-elevated text-forest-muted hover:text-forest-ink border border-forest-border transition-colors cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-3 mb-4 pr-8">
          <div className="p-2 rounded-md bg-forest-emerald/15 text-forest-emerald border border-forest-emerald/30">
            <CheckCircle className="h-5 w-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-semibold text-forest-ink">IT SecOps Decision Workbench</h3>
              <span className="text-[10px] font-mono uppercase tracking-wider text-forest-emerald">
                Feature 1
              </span>
            </div>
            <p className="text-xs text-forest-muted">
              Execute formal SecOps authorization for <strong className="text-forest-ink">{incident.appName}</strong> requested by {incident.user}
            </p>
          </div>
        </div>

        <div className="bg-forest-canvas p-3 rounded-md border border-forest-border mb-3.5">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-forest-muted uppercase tracking-wider">
              <Layers className="h-3.5 w-3.5 text-forest-emerald" />
              <span>Decision Template</span>
            </div>
            <span className="text-[10px] text-forest-dim font-mono">5 Policy Templates</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {ADMIN_DECISION_TEMPLATES.map((tmpl) => {
              const isSelected = selectedTemplateId === tmpl.id;
              return (
                <button
                  key={tmpl.id}
                  type="button"
                  id={`btn-admin-template-${tmpl.id}`}
                  onClick={() => handleApplyTemplate(tmpl)}
                  className={`text-left p-2 rounded-md border text-xs transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-forest-elevated border-forest-emerald text-forest-ink'
                      : 'bg-forest-surface border-forest-border text-forest-muted hover:border-forest-border-strong hover:text-forest-ink'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-semibold text-[11px] truncate">{tmpl.badge}</span>
                    {isSelected && <Check className="h-3 w-3 text-forest-emerald shrink-0" />}
                  </div>
                  <div className="text-[10px] text-forest-dim truncate mt-0.5">{tmpl.title}</div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between bg-forest-canvas p-1.5 rounded-md border border-forest-border mb-4 text-xs gap-2">
          <span className="text-[10px] font-semibold text-forest-dim uppercase tracking-wider px-2">
            Output Format
          </span>
          <div className="flex flex-wrap gap-1">
            {[
              { id: 'FORM', label: 'Decision Form', icon: FileText },
              { id: 'AUDIT_CERTIFICATE', label: 'SOC2 Certificate', icon: FileBadge },
              { id: 'SIEM_POLICY_JSON', label: 'SIEM Policy JSON', icon: FileCode2 },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setFormatMode(item.id as any)}
                  className={`px-2.5 py-1 rounded text-xs font-medium transition-colors cursor-pointer inline-flex items-center gap-1 ${
                    formatMode === item.id
                      ? 'bg-forest-emerald text-[#04110c] font-semibold'
                      : 'text-forest-muted hover:text-forest-ink hover:bg-forest-elevated'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {formatMode === 'FORM' && (
          <form onSubmit={handleDecisionSubmit} className="space-y-3.5 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-forest-canvas rounded-md border border-forest-border">
              <div>
                <span className="text-forest-dim block text-[10px] uppercase font-semibold tracking-wider">Calculated Risk Score</span>
                <span
                  className={`text-sm font-semibold font-mono tabular-nums mt-0.5 block ${
                    risk.riskLevel === 'CRITICAL'
                      ? 'text-forest-danger'
                      : risk.riskLevel === 'HIGH'
                      ? 'text-forest-gold'
                      : 'text-forest-emerald'
                  }`}
                >
                  {risk.overallRiskScore} / 100 ({risk.riskLevel})
                </span>
              </div>
              <div>
                <span className="text-forest-dim block text-[10px] uppercase font-semibold tracking-wider">Employee Justification</span>
                <div className="mt-0.5 font-medium">
                  {justification ? (
                    <span className="text-forest-emerald inline-flex items-center gap-1">
                      <Check className="h-3.5 w-3.5" />
                      Submitted ({justification.businessUrgency} Urgency)
                    </span>
                  ) : (
                    <span className="text-forest-gold">No Justification Provided</span>
                  )}
                </div>
              </div>
            </div>

            <div>
              <label className="block font-medium text-forest-ink mb-2">
                1. Select Governance Action
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <button
                  type="button"
                  id="btn-decision-temp"
                  onClick={() => setSelectedDecision('TEMP_APPROVE')}
                  className={`p-3 rounded-md border text-left transition-colors cursor-pointer ${
                    selectedDecision === 'TEMP_APPROVE'
                      ? 'bg-forest-elevated border-forest-gold text-forest-ink'
                      : 'bg-forest-canvas border-forest-border text-forest-muted hover:border-forest-border-strong'
                  }`}
                >
                  <div className="flex items-center gap-1.5 text-forest-gold">
                    <Clock className="h-4 w-4" />
                    <span className="font-semibold">Temp Approve (TTL)</span>
                  </div>
                  <p className="text-[11px] text-forest-muted mt-1">
                    Auto-revoking exception with continuous DLP monitoring.
                  </p>
                </button>

                <button
                  type="button"
                  id="btn-decision-approve"
                  onClick={() => setSelectedDecision('APPROVE')}
                  className={`p-3 rounded-md border text-left transition-colors cursor-pointer ${
                    selectedDecision === 'APPROVE'
                      ? 'bg-forest-elevated border-forest-emerald text-forest-ink'
                      : 'bg-forest-canvas border-forest-border text-forest-muted hover:border-forest-border-strong'
                  }`}
                >
                  <div className="flex items-center gap-1.5 text-forest-emerald">
                    <CheckCircle className="h-4 w-4" />
                    <span className="font-semibold">Sanction &amp; Catalog</span>
                  </div>
                  <p className="text-[11px] text-forest-muted mt-1">
                    Promote to sanctioned catalog with SSO integration.
                  </p>
                </button>

                <button
                  type="button"
                  id="btn-decision-quarantine"
                  onClick={() => setSelectedDecision('QUARANTINE')}
                  className={`p-3 rounded-md border text-left transition-colors cursor-pointer ${
                    selectedDecision === 'QUARANTINE'
                      ? 'bg-forest-elevated border-forest-danger text-forest-ink'
                      : 'bg-forest-canvas border-forest-border text-forest-muted hover:border-forest-border-strong'
                  }`}
                >
                  <div className="flex items-center gap-1.5 text-forest-danger">
                    <ShieldAlert className="h-4 w-4" />
                    <span className="font-semibold">Quarantine &amp; Block</span>
                  </div>
                  <p className="text-[11px] text-forest-muted mt-1">
                    Enact perimeter block and redirect to alternatives.
                  </p>
                </button>
              </div>
            </div>

            {selectedDecision === 'TEMP_APPROVE' && (
              <div className="p-3 bg-forest-canvas border border-forest-gold/35 rounded-md space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-medium text-forest-gold flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5" />
                    <span>Exception Duration (Auto-Revocation TTL)</span>
                  </span>
                  <span className="text-xs font-mono tabular-nums font-semibold text-[#070d0b] bg-forest-gold px-2 py-0.5 rounded">
                    {durationDays} Days ({durationDays * 24}h)
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={90}
                  value={durationDays}
                  onChange={(e) => setDurationDays(parseInt(e.target.value, 10))}
                  className="w-full h-1.5 bg-forest-elevated rounded-lg appearance-none cursor-pointer accent-forest-gold"
                />
                <div className="flex justify-between text-[10px] text-forest-dim font-mono">
                  <span>1 Day</span>
                  <span>14 Days</span>
                  <span>30 Days</span>
                  <span>90 Days Max</span>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block font-medium text-forest-ink mb-1">
                  2. Reviewing SecOps Officer
                </label>
                <input
                  type="text"
                  value={reviewerName}
                  onChange={(e) => setReviewerName(e.target.value)}
                  className="w-full bg-forest-canvas border border-forest-border-strong rounded-md px-3 py-2 text-forest-ink text-xs focus:outline-none focus:border-forest-emerald"
                />
              </div>

              <div>
                <label className="block font-medium text-forest-ink mb-1">
                  3. Automated Perimeter Action
                </label>
                <select
                  value={policyUpdateAction}
                  onChange={(e) => setPolicyUpdateAction(e.target.value as any)}
                  className="w-full bg-forest-canvas border border-forest-border-strong rounded-md px-3 py-2 text-forest-ink text-xs focus:outline-none focus:border-forest-emerald cursor-pointer"
                >
                  <option value="CREATE_CONDITIONAL_POLICY">Create Conditional Access DLP Rule</option>
                  <option value="ADD_TO_SANCTIONED">Add Application to Sanctioned Catalog</option>
                  <option value="ADD_TO_BLOCKLIST">Add Destination ASN / FQDN to Blocklist</option>
                  <option value="UPDATE_WHITELIST">Add to False-Positive Whitelist</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block font-medium text-forest-ink mb-1">
                4. Decision Justification &amp; Audit Notes
              </label>
              <textarea
                rows={2}
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                placeholder="Document reasons for approval, compensating controls, or block enforcement..."
                className="w-full bg-forest-canvas border border-forest-border-strong rounded-md p-2.5 text-forest-ink placeholder-forest-dim text-xs focus:outline-none focus:border-forest-emerald"
              />
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-3.5 border-t border-forest-border">
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-2 bg-forest-elevated hover:bg-forest-border text-forest-muted hover:text-forest-ink border border-forest-border-strong rounded-md text-xs font-medium cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                id="btn-execute-decision"
                className="px-4 py-2 bg-forest-emerald hover:bg-forest-emerald-hover text-[#04110c] font-semibold rounded-md text-xs transition-colors cursor-pointer inline-flex items-center gap-1.5"
              >
                <CheckCircle className="h-4 w-4" />
                <span>Execute &amp; Apply Governance Policy</span>
              </button>
            </div>
          </form>
        )}

        {formatMode === 'AUDIT_CERTIFICATE' && (
          <div className="space-y-3.5">
            <div className="bg-forest-canvas p-4 rounded-md border border-forest-border space-y-3.5 text-xs font-mono">
              <div className="border-b border-forest-border pb-2.5 flex justify-between items-center gap-2">
                <div>
                  <div className="text-forest-gold font-semibold text-sm">SECURITY EXEMPTION CERTIFICATE</div>
                  <div className="text-[10px] text-forest-dim">STANDARDS: NIST 800-53 / ISO 27001 / SOC2 TYPE II</div>
                </div>
                <div className="px-2 py-1 bg-forest-elevated border border-forest-gold/40 text-forest-gold rounded text-[10px] font-semibold shrink-0">
                  AUTH-ID: #{incident.id}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-forest-muted">
                <div>TARGET ASSET: <span className="text-forest-ink font-semibold">{incident.appName}</span></div>
                <div>DECISION: <span className="text-forest-emerald font-semibold">{selectedDecision}</span></div>
                <div>EXEMPTION TTL: <span className="text-forest-gold">{durationDays} DAYS</span></div>
                <div>REVIEWER: <span className="text-forest-ink">{reviewerName}</span></div>
              </div>

              <div className="p-3 bg-forest-surface rounded border border-forest-border text-forest-muted leading-relaxed">
                <span className="text-forest-ink font-semibold block mb-1">AUDIT RATIONALE:</span>
                {adminNotes}
              </div>
            </div>

            <div className="flex justify-between items-center pt-1">
              <button
                type="button"
                onClick={() => handleCopyText(`AUTH-CERT-${incident.id}: ${selectedDecision} on ${incident.appName} by ${reviewerName}`)}
                className="px-3 py-1.5 bg-forest-elevated hover:bg-forest-border text-forest-ink border border-forest-border-strong rounded-md text-xs inline-flex items-center gap-1.5 cursor-pointer"
              >
                {copiedText ? <Check className="h-3.5 w-3.5 text-forest-emerald" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copiedText ? 'Certificate Copied' : 'Copy Exemption Hash'}</span>
              </button>
              <button
                type="button"
                onClick={() => handleDecisionSubmit()}
                className="px-4 py-2 bg-forest-emerald hover:bg-forest-emerald-hover text-[#04110c] font-semibold rounded-md text-xs cursor-pointer"
              >
                Sign &amp; Execute Certificate
              </button>
            </div>
          </div>
        )}

        {formatMode === 'SIEM_POLICY_JSON' && (
          <div className="space-y-3.5">
            <div className="relative">
              <textarea
                readOnly
                rows={12}
                value={generateSiemPolicyJson()}
                className="w-full bg-forest-canvas font-mono text-[11px] text-forest-emerald p-3.5 rounded-md border border-forest-border focus:outline-none"
              />
              <button
                type="button"
                onClick={() => handleCopyText(generateSiemPolicyJson())}
                className="absolute top-2.5 right-2.5 px-2.5 py-1 bg-forest-elevated hover:bg-forest-border text-forest-ink border border-forest-border-strong rounded text-xs inline-flex items-center gap-1 cursor-pointer"
              >
                {copiedText ? <Check className="h-3 w-3 text-forest-emerald" /> : <Copy className="h-3 w-3" />}
                <span>{copiedText ? 'Copied' : 'Copy JSON'}</span>
              </button>
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={() => handleDecisionSubmit()}
                className="px-4 py-2 bg-forest-emerald hover:bg-forest-emerald-hover text-[#04110c] font-semibold rounded-md text-xs cursor-pointer"
              >
                Push Policy to SIEM Pipeline
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
