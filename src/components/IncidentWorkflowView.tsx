import React, { useState } from 'react';
import {
  ShieldAlert,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  Clock,
  UserCheck,
  Sparkles,
  FileText,
  AlertTriangle,
  ChevronRight,
  RefreshCw,
  PlusCircle,
  ExternalLink,
  Lock,
  Eye
} from 'lucide-react';
import { ShadowITIncident, IncidentStatus, RiskLevel } from '../types';

interface IncidentWorkflowViewProps {
  incidents: ShadowITIncident[];
  onSelectIncident: (inc: ShadowITIncident) => void;
  onOpenJustification: (inc: ShadowITIncident) => void;
  onOpenAdminReview: (inc: ShadowITIncident) => void;
  onRunGeminiAnalysis: (inc: ShadowITIncident) => void;
  isAnalyzingAi: boolean;
}

export const IncidentWorkflowView: React.FC<IncidentWorkflowViewProps> = ({
  incidents,
  onSelectIncident,
  onOpenJustification,
  onOpenAdminReview,
  onRunGeminiAnalysis,
  isAnalyzingAi,
}) => {
  const [activeStatusFilter, setActiveStatusFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedRiskFilter, setSelectedRiskFilter] = useState<string>('ALL');

  const statusTabs: { id: string; label: string; count: number; icon: any }[] = [
    { id: 'ALL', label: 'All Incidents', count: incidents.length, icon: ShieldAlert },
    { id: 'DETECTED', label: '1. Detected', count: incidents.filter(i => i.status === 'DETECTED').length, icon: AlertTriangle },
    { id: 'JUSTIFICATION_PENDING', label: '2. Justification Pending', count: incidents.filter(i => i.status === 'JUSTIFICATION_PENDING').length, icon: UserCheck },
    { id: 'UNDER_REVIEW', label: '3. Under IT Review', count: incidents.filter(i => i.status === 'UNDER_REVIEW').length, icon: Clock },
    { id: 'TEMP_APPROVED', label: '4. Temp Approved', count: incidents.filter(i => i.status === 'TEMP_APPROVED').length, icon: CheckCircle2 },
    { id: 'APPROVED', label: 'Sanctioned', count: incidents.filter(i => i.status === 'APPROVED').length, icon: CheckCircle2 },
    { id: 'REJECTED', label: 'Rejected / Blocked', count: incidents.filter(i => i.status === 'REJECTED').length, icon: XCircle },
  ];

  const filteredIncidents = incidents.filter(inc => {
    if (activeStatusFilter !== 'ALL' && inc.status !== activeStatusFilter) return false;
    if (selectedRiskFilter !== 'ALL' && inc.riskAssessment.riskLevel !== selectedRiskFilter) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        inc.appName.toLowerCase().includes(q) ||
        inc.user.toLowerCase().includes(q) ||
        inc.department.toLowerCase().includes(q) ||
        inc.id.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-5">
      {/* 5-Feature Callout Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-white flex items-center space-x-2">
              <ShieldAlert className="h-5 w-5 text-cyan-400" />
              <span>Shadow IT Incident Governance Workbench</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Closed-loop lifecycle: Automated Discovery → Explainable Risk Scoring → Employee Justification → IT Decision → Audit Trail.
            </p>
          </div>

          <div className="flex items-center space-x-2 text-xs">
            <span className="px-2.5 py-1 rounded-md bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 font-medium">
              5 Core Extensions Active
            </span>
          </div>
        </div>

        {/* Status Filter Tabs */}
        <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center space-x-1.5 overflow-x-auto pb-1 scrollbar-none">
          {statusTabs.map(tab => {
            const Icon = tab.icon;
            const isActive = activeStatusFilter === tab.id;
            return (
              <button
                key={tab.id}
                id={`filter-tab-${tab.id}`}
                onClick={() => setActiveStatusFilter(tab.id)}
                className={`flex items-center space-x-1.5 px-3 py-1.5 rounded text-[11px] font-bold uppercase tracking-wider whitespace-nowrap transition-all cursor-pointer ${
                  isActive
                    ? 'bg-slate-800 text-indigo-400 border border-slate-700 shadow-sm'
                    : 'bg-slate-900 text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 border border-transparent'
                }`}
              >
                <Icon className={`h-3.5 w-3.5 ${isActive ? 'text-indigo-400' : 'text-slate-500'}`} />
                <span>{tab.label}</span>
                <span className={`px-1.5 py-0.2 rounded text-[10px] font-mono font-bold ${
                  isActive ? 'bg-indigo-900/60 text-indigo-300 border border-indigo-700/60' : 'bg-slate-800 text-slate-400'
                }`}>
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Search & Risk Filter Row */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-900/60 p-3 rounded-lg border border-slate-800">
        <div className="relative w-full sm:w-80">
          <Search className="h-4 w-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            id="input-search-incidents"
            type="text"
            placeholder="Search by app, user, department, or ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-950 border border-slate-700 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
          />
        </div>

        <div className="flex items-center space-x-2 w-full sm:w-auto justify-end">
          <span className="text-xs text-slate-400 flex items-center">
            <Filter className="h-3.5 w-3.5 mr-1" /> Risk Filter:
          </span>
          {['ALL', 'CRITICAL', 'HIGH', 'MEDIUM', 'LOW'].map(level => (
            <button
              key={level}
              id={`btn-risk-filter-${level}`}
              onClick={() => setSelectedRiskFilter(level)}
              className={`px-2.5 py-1 rounded text-[11px] font-medium transition-all cursor-pointer ${
                selectedRiskFilter === level
                  ? 'bg-slate-700 text-white font-bold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {level}
            </button>
          ))}
        </div>
      </div>

      {/* Incident Cards Grid */}
      <div className="space-y-3.5">
        {filteredIncidents.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-12 text-center text-slate-400">
            <ShieldAlert className="h-10 w-10 mx-auto text-slate-600 mb-2" />
            <p className="font-semibold text-sm text-slate-300">No Incidents Match Active Filter</p>
            <p className="text-xs text-slate-500 mt-1">Try clearing your search query or selecting 'All Incidents'.</p>
          </div>
        ) : (
          filteredIncidents.map(inc => {
            const risk = inc.riskAssessment;
            const anomaly = inc.anomalyMetrics;
            const justification = inc.employeeJustification;
            const decision = inc.adminDecision;

            return (
              <div
                key={inc.id}
                className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-xl p-4 shadow-sm transition-all relative overflow-hidden"
              >
                {/* Status Color Strip */}
                <div className={`absolute top-0 left-0 bottom-0 w-1 ${
                  risk.riskLevel === 'CRITICAL' ? 'bg-rose-500' :
                  risk.riskLevel === 'HIGH' ? 'bg-amber-500' :
                  risk.riskLevel === 'MEDIUM' ? 'bg-cyan-500' :
                  'bg-emerald-500'
                }`} />

                <div className="pl-2">
                  {/* Top Bar: Name, Risk Score, Status */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center space-x-3">
                      <div className={`p-2 rounded-lg ${
                        risk.riskLevel === 'CRITICAL' ? 'bg-red-950/50 text-red-400 border border-red-800' :
                        risk.riskLevel === 'HIGH' ? 'bg-amber-950/50 text-amber-400 border border-amber-800' :
                        'bg-indigo-950/50 text-indigo-400 border border-indigo-800'
                      }`}>
                        <ShieldAlert className="h-4 w-4" />
                      </div>
                      <div>
                        <div className="flex items-center space-x-2">
                          <h3 className="font-bold text-sm text-white">{inc.appName}</h3>
                          <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700 uppercase font-mono">
                            {inc.appCategory}
                          </span>
                          <span className="text-[10px] text-slate-500 font-mono">
                            {inc.id}
                          </span>
                        </div>
                        <div className="text-xs text-slate-400 mt-0.5">
                          User: <span className="text-slate-200 font-medium">{inc.user}</span> ({inc.userRole}, {inc.department}) • Host: <span className="text-slate-300 font-mono">{inc.deviceIp}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2 self-start sm:self-center">
                      {/* Risk Score Pill */}
                      <div className={`px-2.5 py-1 rounded text-xs font-mono font-bold flex items-center space-x-1.5 border ${
                        risk.riskLevel === 'CRITICAL' ? 'bg-red-900/40 text-red-300 border-red-800' :
                        risk.riskLevel === 'HIGH' ? 'bg-amber-900/40 text-amber-300 border-amber-800' :
                        'bg-indigo-900/40 text-indigo-300 border-indigo-800'
                      }`}>
                        <span>Risk {risk.overallRiskScore}/100</span>
                        <span className="text-[10px] font-sans font-bold uppercase">({risk.riskLevel})</span>
                      </div>

                      {/* Status Pill */}
                      <div className={`px-2.5 py-1 rounded text-[10px] font-bold uppercase border ${
                        inc.status === 'UNDER_REVIEW' ? 'bg-indigo-900/40 text-indigo-300 border-indigo-800' :
                        inc.status === 'JUSTIFICATION_PENDING' ? 'bg-amber-900/40 text-amber-300 border-amber-800 animate-pulse' :
                        inc.status === 'TEMP_APPROVED' ? 'bg-emerald-900/40 text-emerald-300 border-emerald-800' :
                        inc.status === 'REJECTED' ? 'bg-red-900/40 text-red-300 border-red-800' :
                        'bg-slate-800 text-slate-300 border-slate-700'
                      }`}>
                        {inc.status.replace('_', ' ')}
                      </div>
                    </div>
                  </div>

                  {/* Middle Section: Feature 3 - Explainable Risk Breakdown */}
                  <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-3 bg-slate-950/70 p-3 rounded-lg border border-slate-800/80 text-xs">
                    {/* Sub-scores breakdown */}
                    <div>
                      <span className="font-semibold text-slate-300 block mb-1.5">Risk Sub-Score Decomposition:</span>
                      <div className="space-y-1 text-[11px]">
                        <div className="flex justify-between">
                          <span className="text-slate-400">Network Anomaly (25%):</span>
                          <span className="text-slate-200 font-mono font-medium">{risk.subScores.networkBehavior}/100</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Data Transfer (25%):</span>
                          <span className="text-slate-200 font-mono font-medium">{risk.subScores.dataSensitivity}/100</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">User Context (20%):</span>
                          <span className="text-slate-200 font-mono font-medium">{risk.subScores.userContext}/100</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Policy Violation (20%):</span>
                          <span className="text-slate-200 font-mono font-medium">{risk.subScores.policyViolation}/100</span>
                        </div>
                      </div>
                    </div>

                    {/* SHAP-style Explainable Reasons */}
                    <div className="md:col-span-2">
                      <span className="font-semibold text-slate-300 block mb-1.5">Explainable AI Risk Factors:</span>
                      <div className="space-y-1">
                        {risk.explainableFactors.slice(0, 2).map((factor, idx) => (
                          <div key={idx} className="flex items-start space-x-1.5 text-[11px] text-slate-300">
                            <span className={`px-1.5 py-0.2 rounded font-mono font-bold shrink-0 text-[10px] ${
                              factor.weight > 20 ? 'bg-rose-500/20 text-rose-300' :
                              factor.weight > 0 ? 'bg-amber-500/20 text-amber-300' :
                              'bg-emerald-500/20 text-emerald-300'
                            }`}>
                              {factor.weight > 0 ? `+${factor.weight}` : factor.weight}
                            </span>
                            <div>
                              <strong className="text-slate-200">{factor.factor}:</strong>{' '}
                              <span className="text-slate-400">{factor.description}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Feature 2 & 4: Justification / Admin Decision Context */}
                  {justification && (
                    <div className="mt-2.5 p-2.5 bg-indigo-950/30 border border-indigo-500/30 rounded-lg text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-indigo-300 flex items-center space-x-1.5">
                          <UserCheck className="h-3.5 w-3.5" />
                          <span>Employee Justification Submitted:</span>
                        </span>
                        <span className="text-[10px] px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 font-mono">
                          Urgency: {justification.businessUrgency} • Data: {justification.dataClassificationInvolved}
                        </span>
                      </div>
                      <p className="text-slate-300 mt-1 text-[11px]">
                        "{justification.businessNeed}"
                      </p>
                    </div>
                  )}

                  {decision && (
                    <div className="mt-2.5 p-2.5 bg-slate-950 rounded-lg border border-slate-800 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-slate-300">
                          IT Admin Decision ({decision.decision}):
                        </span>
                        <span className="text-[10px] text-slate-400">
                          By {decision.reviewerName} • {decision.decidedAt ? new Date(decision.decidedAt).toLocaleDateString() : 'Recent'}
                        </span>
                      </div>
                      <p className="text-slate-400 mt-0.5 text-[11px]">{decision.notes}</p>
                      {decision.expiresAt && (
                        <div className="mt-1.5 flex items-center space-x-1.5 text-emerald-400 text-[10px] font-mono">
                          <Clock className="h-3 w-3" />
                          <span>Expires at: {new Date(decision.expiresAt).toLocaleDateString()} (Auto-Revocation Active)</span>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Action Buttons Bar */}
                  <div className="mt-3.5 pt-3 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center space-x-2">
                      <button
                        id={`btn-deep-inspect-${inc.id}`}
                        onClick={() => onSelectIncident(inc)}
                        className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded-lg border border-slate-700 transition-all cursor-pointer flex items-center space-x-1.5"
                      >
                        <Eye className="h-3.5 w-3.5 text-cyan-400" />
                        <span>Inspect Telemetry & Audit Log</span>
                      </button>

                      <button
                        id={`btn-ai-analyze-${inc.id}`}
                        onClick={() => onRunGeminiAnalysis(inc)}
                        disabled={isAnalyzingAi}
                        className="px-3 py-1.5 bg-indigo-600/30 hover:bg-indigo-600/50 text-indigo-300 border border-indigo-500/40 text-xs font-medium rounded-lg transition-all cursor-pointer flex items-center space-x-1.5"
                      >
                        <Sparkles className="h-3.5 w-3.5 text-yellow-400" />
                        <span>Gemini Deep Threat Analysis</span>
                      </button>
                    </div>

                    <div className="flex items-center space-x-2">
                      {inc.status === 'DETECTED' && (
                        <button
                          id={`btn-req-justification-${inc.id}`}
                          onClick={() => onOpenJustification(inc)}
                          className="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold rounded-lg shadow-sm transition-all cursor-pointer flex items-center space-x-1"
                        >
                          <UserCheck className="h-3.5 w-3.5" />
                          <span>Request / Submit Justification</span>
                        </button>
                      )}

                      {inc.status === 'JUSTIFICATION_PENDING' && (
                        <button
                          id={`btn-submit-justification-${inc.id}`}
                          onClick={() => onOpenJustification(inc)}
                          className="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold rounded-lg shadow-sm transition-all cursor-pointer flex items-center space-x-1"
                        >
                          <UserCheck className="h-3.5 w-3.5" />
                          <span>Enter Employee Justification</span>
                        </button>
                      )}

                      {(inc.status === 'UNDER_REVIEW' || inc.status === 'DETECTED') && (
                        <button
                          id={`btn-admin-review-action-${inc.id}`}
                          onClick={() => onOpenAdminReview(inc)}
                          className="px-3.5 py-1.5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold rounded-lg shadow-sm transition-all cursor-pointer flex items-center space-x-1"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>IT Admin Review & Decision</span>
                        </button>
                      )}

                      {inc.status === 'TEMP_APPROVED' && (
                        <button
                          id={`btn-admin-recheck-${inc.id}`}
                          onClick={() => onOpenAdminReview(inc)}
                          className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium rounded-lg border border-slate-700 transition-all cursor-pointer"
                        >
                          Modify / Revoke TTL
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
