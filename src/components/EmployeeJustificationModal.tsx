import React, { useState } from 'react';
import {
  X,
  UserCheck,
  Sparkles,
  CheckCircle,
  FileText,
  ShieldCheck,
  Layers,
  Copy,
  Check,
  FileCode2,
  FileSpreadsheet,
  FileBadge,
} from 'lucide-react';
import { ShadowITIncident, EmployeeJustification } from '../types';
import { JUSTIFICATION_TEMPLATES, JustificationTemplate } from '../lib/templates';

interface EmployeeJustificationModalProps {
  incident: ShadowITIncident;
  onClose: () => void;
  onSubmitJustification: (incidentId: string, justification: EmployeeJustification) => void;
}

export const EmployeeJustificationModal: React.FC<EmployeeJustificationModalProps> = ({
  incident,
  onClose,
  onSubmitJustification,
}) => {
  const existing = incident.employeeJustification;

  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('ai-research');
  const [formatMode, setFormatMode] = useState<'FORM' | 'EXECUTIVE_MEMO' | 'COMPLIANCE_AUDIT' | 'MARKDOWN'>('FORM');
  const [copiedText, setCopiedText] = useState(false);

  const [businessNeed, setBusinessNeed] = useState(
    existing?.businessNeed || JUSTIFICATION_TEMPLATES[0].data.businessNeed
  );
  const [businessUrgency, setBusinessUrgency] = useState<'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL_PROJECT'>(
    existing?.businessUrgency || JUSTIFICATION_TEMPLATES[0].data.businessUrgency
  );
  const [alternativeSanctionedToolConsidered, setAlternativeSanctionedToolConsidered] = useState(
    existing?.alternativeSanctionedToolConsidered || JUSTIFICATION_TEMPLATES[0].data.alternativeSanctionedToolConsidered
  );
  const [dataClassificationInvolved, setDataClassificationInvolved] = useState<
    'PUBLIC' | 'INTERNAL' | 'CONFIDENTIAL' | 'RESTRICTED_PII_FINANCIAL'
  >(existing?.dataClassificationInvolved || JUSTIFICATION_TEMPLATES[0].data.dataClassificationInvolved);
  const [projectContext, setProjectContext] = useState(
    existing?.projectContext || JUSTIFICATION_TEMPLATES[0].data.projectContext
  );
  const [employeeComments, setEmployeeComments] = useState(
    existing?.employeeComments || JUSTIFICATION_TEMPLATES[0].data.employeeComments
  );

  const handleApplyTemplate = (tmpl: JustificationTemplate) => {
    setSelectedTemplateId(tmpl.id);
    setBusinessNeed(tmpl.data.businessNeed);
    setBusinessUrgency(tmpl.data.businessUrgency);
    setAlternativeSanctionedToolConsidered(tmpl.data.alternativeSanctionedToolConsidered);
    setDataClassificationInvolved(tmpl.data.dataClassificationInvolved);
    setProjectContext(tmpl.data.projectContext);
    setEmployeeComments(tmpl.data.employeeComments);
  };

  const [isEvaluatingAi, setIsEvaluatingAi] = useState(false);
  const [aiAuditResult, setAiAuditResult] = useState<any | null>(null);

  const handleAiPreAudit = async () => {
    if (!businessNeed.trim()) return;
    setIsEvaluatingAi(true);
    try {
      const res = await fetch('/api/gemini/evaluate-justification', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          incident,
          justification: {
            businessNeed,
            businessUrgency,
            alternativeSanctionedToolConsidered,
            dataClassificationInvolved,
            projectContext,
            employeeComments,
          },
        }),
      });
      const data = await res.json();
      setAiAuditResult(data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsEvaluatingAi(false);
    }
  };

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!businessNeed.trim()) return;

    const justification: EmployeeJustification = {
      submittedAt: new Date().toISOString(),
      businessNeed,
      businessUrgency,
      alternativeSanctionedToolConsidered,
      dataClassificationInvolved,
      projectContext,
      employeeComments,
      userEmail: incident.user,
    };

    onSubmitJustification(incident.id, justification);
    onClose();
  };

  const generateMarkdownSource = () => {
    return `# SHADOW IT BUSINESS JUSTIFICATION MEMORANDUM
**Incident ID:** ${incident.id}
**Target Application:** ${incident.appName} (${incident.appCategory})
**Employee:** ${incident.user} (${incident.department})
**Timestamp:** ${new Date().toISOString()}

---

### 1. Business Workflow & Need
${businessNeed || '[No input provided]'}

### 2. Business Urgency & Project Context
- **Urgency Level:** ${businessUrgency}
- **Project Context:** ${projectContext || 'General Operations'}

### 3. Evaluated Sanctioned Alternatives
- **Tool Considered:** ${alternativeSanctionedToolConsidered || 'None'}
- **Reason for Incompatibility:** Corporate tool failed required workflow parameters.

### 4. Data Security & Risk Classification
- **Data Classification:** ${dataClassificationInvolved}
- **Security Controls Applied:** ${employeeComments || 'Standard encryption with anonymized tokens'}`;
  };

  const handleCopyMarkdown = () => {
    navigator.clipboard.writeText(generateMarkdownSource());
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#040806]/85 backdrop-blur-sm overflow-y-auto">
      <div className="bg-forest-surface border border-forest-border-strong rounded-lg max-w-3xl w-full p-5 shadow-2xl text-forest-ink relative max-h-[92vh] overflow-y-auto">
        <button
          id="btn-close-justification-modal"
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-md bg-forest-elevated text-forest-muted hover:text-forest-ink border border-forest-border transition-colors cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-3 mb-4 pr-8">
          <div className="p-2 rounded-md bg-forest-gold/15 text-forest-gold border border-forest-gold/30">
            <UserCheck className="h-5 w-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-semibold text-forest-ink">Employee Business Justification Portal</h3>
              <span className="text-[10px] font-mono uppercase tracking-wider text-forest-gold">
                Feature 2
              </span>
            </div>
            <p className="text-xs text-forest-muted">
              Provide business requirements for <strong className="text-forest-ink">{incident.appName}</strong> ({incident.user})
            </p>
          </div>
        </div>

        <div className="bg-forest-canvas p-3 rounded-md border border-forest-border mb-3.5">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-forest-muted uppercase tracking-wider">
              <Layers className="h-3.5 w-3.5 text-forest-gold" />
              <span>Justification Template</span>
            </div>
            <span className="text-[10px] text-forest-dim font-mono">6 Formats</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {JUSTIFICATION_TEMPLATES.map((tmpl) => {
              const isSelected = selectedTemplateId === tmpl.id;
              return (
                <button
                  key={tmpl.id}
                  type="button"
                  id={`btn-template-${tmpl.id}`}
                  onClick={() => handleApplyTemplate(tmpl)}
                  className={`text-left p-2 rounded-md border text-xs transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-forest-elevated border-forest-gold text-forest-ink'
                      : 'bg-forest-surface border-forest-border text-forest-muted hover:border-forest-border-strong hover:text-forest-ink'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-semibold text-[11px] truncate">{tmpl.badge}</span>
                    {isSelected && <Check className="h-3 w-3 text-forest-gold shrink-0" />}
                  </div>
                  <div className="text-[10px] text-forest-dim truncate mt-0.5">{tmpl.name}</div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between bg-forest-canvas p-1.5 rounded-md border border-forest-border mb-4 text-xs gap-2">
          <span className="text-[10px] font-semibold text-forest-dim uppercase tracking-wider px-2">
            View Format
          </span>
          <div className="flex flex-wrap gap-1">
            {[
              { id: 'FORM', label: 'Interactive Form', icon: FileText, elId: 'format-tab-form' },
              { id: 'EXECUTIVE_MEMO', label: 'Executive Memo', icon: FileBadge, elId: 'format-tab-memo' },
              { id: 'COMPLIANCE_AUDIT', label: 'Audit Questionnaire', icon: FileSpreadsheet, elId: 'format-tab-audit' },
              { id: 'MARKDOWN', label: 'Markdown', icon: FileCode2, elId: 'format-tab-markdown' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  id={item.elId}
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
          <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
            <div>
              <label className="block font-medium text-forest-ink mb-1">
                1. What specific business outcome or workflow does this tool provide? <span className="text-forest-danger">*</span>
              </label>
              <textarea
                id="input-business-need"
                required
                rows={3}
                value={businessNeed}
                onChange={(e) => setBusinessNeed(e.target.value)}
                placeholder="e.g. We require this specialized Python AI agent for financial statement reconciliation..."
                className="w-full bg-forest-canvas border border-forest-border-strong rounded-md p-2.5 text-forest-ink placeholder-forest-dim focus:outline-none focus:border-forest-emerald text-xs"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block font-medium text-forest-ink mb-1">
                  2. Business Urgency
                </label>
                <select
                  id="select-urgency"
                  value={businessUrgency}
                  onChange={(e) => setBusinessUrgency(e.target.value as any)}
                  className="w-full bg-forest-canvas border border-forest-border-strong rounded-md px-3 py-2 text-forest-ink focus:outline-none focus:border-forest-emerald text-xs cursor-pointer"
                >
                  <option value="LOW">Low (Exploratory / Non-urgent)</option>
                  <option value="MEDIUM">Medium (Next sprint requirement)</option>
                  <option value="HIGH">High (Active deadline in progress)</option>
                  <option value="CRITICAL_PROJECT">Critical Project / Executive Mandate</option>
                </select>
              </div>

              <div>
                <label className="block font-medium text-forest-ink mb-1">
                  3. Data Classification Involved
                </label>
                <select
                  id="select-data-classification"
                  value={dataClassificationInvolved}
                  onChange={(e) => setDataClassificationInvolved(e.target.value as any)}
                  className="w-full bg-forest-canvas border border-forest-border-strong rounded-md px-3 py-2 text-forest-ink focus:outline-none focus:border-forest-emerald text-xs cursor-pointer"
                >
                  <option value="PUBLIC">Public Information</option>
                  <option value="INTERNAL">Internal Business Data</option>
                  <option value="CONFIDENTIAL">Confidential / Proprietary Code</option>
                  <option value="RESTRICTED_PII_FINANCIAL">Restricted PII / Financial / PHI</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block font-medium text-forest-ink mb-1">
                4. Why did corporate sanctioned tools not meet this need?
              </label>
              <input
                id="input-alternatives-tried"
                type="text"
                value={alternativeSanctionedToolConsidered}
                onChange={(e) => setAlternativeSanctionedToolConsidered(e.target.value)}
                placeholder="e.g. OneDrive / SharePoint / Slack Enterprise / Corporate Copilot"
                className="w-full bg-forest-canvas border border-forest-border-strong rounded-md px-3 py-2 text-forest-ink placeholder-forest-dim focus:outline-none focus:border-forest-emerald text-xs"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block font-medium text-forest-ink mb-1">
                  5. Project / Client Name
                </label>
                <input
                  id="input-project-context"
                  type="text"
                  value={projectContext}
                  onChange={(e) => setProjectContext(e.target.value)}
                  placeholder="e.g. Q3 Financial Audit / Project Falcon"
                  className="w-full bg-forest-canvas border border-forest-border-strong rounded-md px-3 py-2 text-forest-ink placeholder-forest-dim focus:outline-none focus:border-forest-emerald text-xs"
                />
              </div>

              <div>
                <label className="block font-medium text-forest-ink mb-1">
                  6. Additional Employee Notes
                </label>
                <input
                  id="input-employee-notes"
                  type="text"
                  value={employeeComments}
                  onChange={(e) => setEmployeeComments(e.target.value)}
                  placeholder="e.g. Anonymized data used, no credentials uploaded"
                  className="w-full bg-forest-canvas border border-forest-border-strong rounded-md px-3 py-2 text-forest-ink placeholder-forest-dim focus:outline-none focus:border-forest-emerald text-xs"
                />
              </div>
            </div>

            <div className="pt-1">
              <button
                type="button"
                id="btn-ai-pre-audit"
                onClick={handleAiPreAudit}
                disabled={isEvaluatingAi || !businessNeed.trim()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-forest-elevated hover:bg-forest-border text-forest-gold border border-forest-gold/35 rounded-md text-xs font-medium transition-colors cursor-pointer disabled:opacity-50"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>{isEvaluatingAi ? 'Evaluating Compliance...' : 'Run Policy Pre-Audit'}</span>
              </button>

              {aiAuditResult && (
                <div className="mt-3 p-3 bg-forest-canvas rounded-md border border-forest-gold/35 text-xs space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-forest-gold flex items-center gap-1.5">
                      <ShieldCheck className="h-4 w-4" />
                      <span>Pre-Audit Verdict: {aiAuditResult.recommendation || aiAuditResult.verdict}</span>
                    </span>
                    <span className="text-[11px] font-mono tabular-nums text-forest-emerald">
                      Confidence {aiAuditResult.confidence || 92}%
                    </span>
                  </div>
                  <p className="text-forest-muted leading-relaxed">{aiAuditResult.analysis || aiAuditResult.reasoning}</p>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-3.5 border-t border-forest-border">
              <button
                type="button"
                id="btn-cancel-justification"
                onClick={onClose}
                className="px-3.5 py-2 bg-forest-elevated hover:bg-forest-border text-forest-muted hover:text-forest-ink border border-forest-border-strong rounded-md font-medium transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                id="btn-submit-justification"
                className="px-4 py-2 bg-forest-gold hover:bg-[#e0b865] text-[#070d0b] font-semibold rounded-md transition-colors cursor-pointer inline-flex items-center gap-1.5"
              >
                <CheckCircle className="h-4 w-4" />
                <span>Submit Justification for IT Review</span>
              </button>
            </div>
          </form>
        )}

        {formatMode === 'EXECUTIVE_MEMO' && (
          <div className="space-y-3.5">
            <div className="bg-forest-canvas p-4 rounded-md border border-forest-border space-y-3.5 text-xs">
              <div className="border-b border-forest-border pb-2.5 flex justify-between items-start gap-2">
                <div>
                  <h4 className="text-sm font-semibold text-forest-ink uppercase tracking-wider">
                    Executive Exception Request &amp; Business Case
                  </h4>
                  <div className="text-forest-muted mt-1">
                    Application: <span className="text-forest-gold font-medium">{incident.appName}</span> · User: {incident.user} ({incident.department})
                  </div>
                </div>
                <div className="text-right font-mono text-[10px] text-forest-dim shrink-0">
                  REF: SEC-REQ-{incident.id}
                </div>
              </div>

              <div className="space-y-3 text-forest-muted">
                <div>
                  <div className="text-forest-dim uppercase font-semibold text-[10px] tracking-wider">1. Executive Summary &amp; Workflow Need</div>
                  <div className="mt-1 p-2.5 bg-forest-surface rounded border border-forest-border leading-relaxed text-forest-ink">
                    {businessNeed}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <div className="text-forest-dim uppercase font-semibold text-[10px] tracking-wider">2. Urgency &amp; Project Milestone</div>
                    <div className="mt-1 p-2 bg-forest-surface rounded border border-forest-border font-medium text-forest-gold">
                      {businessUrgency} · {projectContext || 'General Operations'}
                    </div>
                  </div>
                  <div>
                    <div className="text-forest-dim uppercase font-semibold text-[10px] tracking-wider">3. Data Classification</div>
                    <div className="mt-1 p-2 bg-forest-surface rounded border border-forest-border font-medium text-forest-emerald">
                      {dataClassificationInvolved}
                    </div>
                  </div>
                </div>

                <div>
                  <div className="text-forest-dim uppercase font-semibold text-[10px] tracking-wider">4. Gap Analysis Against Sanctioned Software</div>
                  <div className="mt-1 p-2 bg-forest-surface rounded border border-forest-border text-forest-ink">
                    {alternativeSanctionedToolConsidered}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-between items-center pt-1">
              <button
                type="button"
                onClick={handleCopyMarkdown}
                className="px-3 py-1.5 bg-forest-elevated hover:bg-forest-border text-forest-ink border border-forest-border-strong rounded-md text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
              >
                {copiedText ? <Check className="h-3.5 w-3.5 text-forest-emerald" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copiedText ? 'Memo Copied' : 'Copy Formatted Memo'}</span>
              </button>
              <button
                type="button"
                onClick={() => handleSubmit()}
                className="px-4 py-2 bg-forest-gold hover:bg-[#e0b865] text-[#070d0b] font-semibold rounded-md text-xs cursor-pointer"
              >
                Submit Executive Memo
              </button>
            </div>
          </div>
        )}

        {formatMode === 'COMPLIANCE_AUDIT' && (
          <div className="space-y-3.5">
            <div className="bg-forest-canvas p-4 rounded-md border border-forest-border space-y-3 text-xs">
              <div className="flex items-center justify-between border-b border-forest-border pb-2">
                <span className="font-semibold text-forest-ink">SOC2 Trust Criteria &amp; ISO 27001 Exception Form</span>
                <span className="text-[10px] text-forest-emerald font-mono">CC6.1 / CC6.8</span>
              </div>

              <div className="space-y-2">
                <div className="p-2.5 bg-forest-surface rounded border border-forest-border">
                  <span className="text-forest-muted font-medium block mb-1">Q1. Is customer PII, credit card data, or health data stored in this software?</span>
                  <span className="font-semibold text-forest-emerald">
                    Classification Level: {dataClassificationInvolved}
                  </span>
                </div>
                <div className="p-2.5 bg-forest-surface rounded border border-forest-border">
                  <span className="text-forest-muted font-medium block mb-1">Q2. What compensating controls are applied by the user?</span>
                  <span className="text-forest-ink">
                    {employeeComments || 'No persistent credential sharing; local session isolation applied.'}
                  </span>
                </div>
                <div className="p-2.5 bg-forest-surface rounded border border-forest-border">
                  <span className="text-forest-muted font-medium block mb-1">Q3. What is the business impact of immediate denial?</span>
                  <span className="text-forest-gold font-medium">
                    Urgency: {businessUrgency} — Delays {projectContext || 'critical operational milestones'}.
                  </span>
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={() => handleSubmit()}
                className="px-4 py-2 bg-forest-gold hover:bg-[#e0b865] text-[#070d0b] font-semibold rounded-md text-xs cursor-pointer"
              >
                Submit Audit Questionnaire
              </button>
            </div>
          </div>
        )}

        {formatMode === 'MARKDOWN' && (
          <div className="space-y-3.5">
            <div className="relative">
              <textarea
                readOnly
                rows={12}
                value={generateMarkdownSource()}
                className="w-full bg-forest-canvas font-mono text-[11px] text-forest-emerald p-3.5 rounded-md border border-forest-border focus:outline-none"
              />
              <button
                type="button"
                onClick={handleCopyMarkdown}
                className="absolute top-2.5 right-2.5 px-2.5 py-1 bg-forest-elevated hover:bg-forest-border text-forest-ink border border-forest-border-strong rounded text-xs inline-flex items-center gap-1 cursor-pointer"
              >
                {copiedText ? <Check className="h-3 w-3 text-forest-emerald" /> : <Copy className="h-3 w-3" />}
                <span>{copiedText ? 'Copied' : 'Copy'}</span>
              </button>
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={() => handleSubmit()}
                className="px-4 py-2 bg-forest-gold hover:bg-[#e0b865] text-[#070d0b] font-semibold rounded-md text-xs cursor-pointer"
              >
                Submit Markdown Justification
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
