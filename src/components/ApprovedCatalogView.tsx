import React, { useState } from 'react';
import {
  Clock,
  ShieldCheck,
  PlusCircle,
  Search,
  Trash2,
} from 'lucide-react';
import { ApprovedApplication } from '../types';

interface ApprovedCatalogViewProps {
  apps: ApprovedApplication[];
  onAddApprovedApp: (app: ApprovedApplication) => void;
  onRevokeApp: (appId: string) => void;
}

export const ApprovedCatalogView: React.FC<ApprovedCatalogViewProps> = ({
  apps,
  onAddApprovedApp,
  onRevokeApp,
}) => {
  const [activeTab, setActiveTab] = useState<'ALL' | 'SANCTIONED' | 'TEMP_EXCEPTION' | 'BLOCKED'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [isAddingNew, setIsAddingNew] = useState(false);

  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState('Productivity & AI');
  const [newVendor, setNewVendor] = useState('');
  const [newStatus, setNewStatus] = useState<'SANCTIONED' | 'TEMP_APPROVED'>('TEMP_APPROVED');
  const [newTtlDays, setNewTtlDays] = useState(14);
  const [newAllowedDepts, setNewAllowedDepts] = useState('Engineering, Product');
  const [newAllowedRoles] = useState('Software Engineer, Data Scientist');
  const [newMaxRisk] = useState(40);

  const filteredApps = apps.filter(app => {
    if (activeTab === 'SANCTIONED' && app.status !== 'SANCTIONED') return false;
    if (activeTab === 'TEMP_EXCEPTION' && app.status !== 'TEMP_APPROVED') return false;
    if (activeTab === 'BLOCKED' && app.status !== 'BLOCKED') return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        app.name.toLowerCase().includes(q) ||
        app.category.toLowerCase().includes(q) ||
        app.vendor.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;

    let expiresAt: string | undefined = undefined;
    if (newStatus === 'TEMP_APPROVED') {
      const d = new Date();
      d.setDate(d.getDate() + newTtlDays);
      expiresAt = d.toISOString();
    }

    const app: ApprovedApplication = {
      id: `app-cat-${Date.now()}`,
      name: newName,
      category: newCategory,
      vendor: newVendor || 'Independent Vendor',
      status: newStatus,
      approvedAt: new Date().toISOString(),
      expiresAt,
      allowedDepartments: newAllowedDepts.split(',').map(s => s.trim()),
      allowedRoles: newAllowedRoles.split(',').map(s => s.trim()),
      maxAllowedRiskScore: newMaxRisk,
      reviewFrequencyMonths: 6,
    };

    onAddApprovedApp(app);
    setIsAddingNew(false);
    setNewName('');
    setNewVendor('');
  };

  return (
    <div className="space-y-4">
      <div className="bg-forest-surface border border-forest-border rounded-lg p-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-forest-ink flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-forest-emerald" />
              <span>Approved Software Catalog &amp; Exception Registry</span>
            </h2>
            <p className="text-xs text-forest-muted mt-0.5">
              Active enterprise software authorizations, department scopes, and time-decay temporary exception grants.
            </p>
          </div>

          <button
            id="btn-open-add-app"
            type="button"
            onClick={() => setIsAddingNew(true)}
            className="px-3.5 py-2 bg-forest-emerald hover:bg-forest-emerald-hover text-[#04110c] text-xs font-semibold rounded-md transition-colors cursor-pointer inline-flex items-center gap-1.5 shrink-0"
          >
            <PlusCircle className="h-3.5 w-3.5" />
            <span>Register Software Exception</span>
          </button>
        </div>

        <div className="mt-3.5 pt-3 border-t border-forest-border flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5 text-xs">
            {[
              { id: 'ALL', label: 'All Catalog Items', count: apps.length },
              { id: 'SANCTIONED', label: 'Permanent Sanctioned', count: apps.filter(a => a.status === 'SANCTIONED').length },
              { id: 'TEMP_EXCEPTION', label: 'Time-Bounded Exceptions', count: apps.filter(a => a.status === 'TEMP_APPROVED').length },
            ].map(tab => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-3 py-1.5 rounded-md font-medium transition-colors cursor-pointer border ${
                  activeTab === tab.id
                    ? 'bg-forest-elevated text-forest-emerald border-forest-border-strong'
                    : 'text-forest-muted hover:text-forest-ink border-transparent hover:bg-forest-elevated/60'
                }`}
              >
                {tab.label} <span className="font-mono tabular-nums text-[11px] opacity-80">({tab.count})</span>
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="h-3.5 w-3.5 absolute left-2.5 top-2 text-forest-dim" />
            <input
              type="text"
              placeholder="Search catalog..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-forest-canvas border border-forest-border-strong rounded-md pl-8 pr-3 py-1.5 text-xs text-forest-ink placeholder-forest-dim focus:outline-none focus:border-forest-emerald"
            />
          </div>
        </div>
      </div>

      {isAddingNew && (
        <div className="bg-forest-surface border border-forest-emerald/40 rounded-lg p-4 text-xs space-y-3.5">
          <div className="flex items-center justify-between pb-2.5 border-b border-forest-border">
            <h3 className="font-semibold text-forest-ink flex items-center gap-2 text-sm">
              <PlusCircle className="h-4 w-4 text-forest-emerald" />
              <span>Register New Application or Temporary Exception</span>
            </h3>
            <button
              type="button"
              onClick={() => setIsAddingNew(false)}
              className="text-forest-muted hover:text-forest-ink cursor-pointer"
            >
              Cancel
            </button>
          </div>

          <form onSubmit={handleCreateSubmit} className="space-y-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block font-medium text-forest-muted mb-1">Application Name</label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Cursor IDE / Raycast"
                  className="w-full bg-forest-canvas border border-forest-border-strong rounded-md px-3 py-1.5 text-forest-ink placeholder-forest-dim focus:outline-none focus:border-forest-emerald"
                />
              </div>

              <div>
                <label className="block font-medium text-forest-muted mb-1">Category</label>
                <input
                  type="text"
                  required
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  placeholder="e.g. AI Code Editor"
                  className="w-full bg-forest-canvas border border-forest-border-strong rounded-md px-3 py-1.5 text-forest-ink placeholder-forest-dim focus:outline-none focus:border-forest-emerald"
                />
              </div>

              <div>
                <label className="block font-medium text-forest-muted mb-1">Vendor / Developer</label>
                <input
                  type="text"
                  value={newVendor}
                  onChange={(e) => setNewVendor(e.target.value)}
                  placeholder="e.g. Anysphere Inc."
                  className="w-full bg-forest-canvas border border-forest-border-strong rounded-md px-3 py-1.5 text-forest-ink placeholder-forest-dim focus:outline-none focus:border-forest-emerald"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block font-medium text-forest-muted mb-1">Authorization Scope</label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value as any)}
                  className="w-full bg-forest-canvas border border-forest-border-strong rounded-md px-3 py-1.5 text-forest-ink focus:outline-none focus:border-forest-emerald cursor-pointer"
                >
                  <option value="TEMP_APPROVED">Temporary Exception (Auto-Expiring)</option>
                  <option value="SANCTIONED">Permanent Sanctioned Enterprise App</option>
                </select>
              </div>

              {newStatus === 'TEMP_APPROVED' && (
                <div>
                  <label className="block font-medium text-forest-muted mb-1">TTL Duration (Days)</label>
                  <input
                    type="number"
                    value={newTtlDays}
                    onChange={(e) => setNewTtlDays(Number(e.target.value))}
                    min={1}
                    max={90}
                    className="w-full bg-forest-canvas border border-forest-border-strong rounded-md px-3 py-1.5 text-forest-ink font-mono tabular-nums focus:outline-none focus:border-forest-emerald"
                  />
                </div>
              )}

              <div>
                <label className="block font-medium text-forest-muted mb-1">Allowed Departments</label>
                <input
                  type="text"
                  value={newAllowedDepts}
                  onChange={(e) => setNewAllowedDepts(e.target.value)}
                  placeholder="e.g. Engineering, Product"
                  className="w-full bg-forest-canvas border border-forest-border-strong rounded-md px-3 py-1.5 text-forest-ink placeholder-forest-dim focus:outline-none focus:border-forest-emerald"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-forest-border">
              <button
                type="button"
                onClick={() => setIsAddingNew(false)}
                className="px-3.5 py-1.5 bg-forest-elevated hover:bg-forest-border text-forest-muted hover:text-forest-ink border border-forest-border-strong rounded-md cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 bg-forest-emerald hover:bg-forest-emerald-hover text-[#04110c] font-semibold rounded-md cursor-pointer"
              >
                Save to Catalog
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {filteredApps.map(app => {
          const isTemp = app.status === 'TEMP_APPROVED';
          let daysRemaining: number | null = null;
          if (app.expiresAt) {
            const diff = new Date(app.expiresAt).getTime() - Date.now();
            daysRemaining = Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
          }

          return (
            <div
              key={app.id}
              className="bg-forest-surface border border-forest-border hover:border-forest-border-strong rounded-lg p-3.5 flex flex-col justify-between transition-colors"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="font-semibold text-sm text-forest-ink truncate">{app.name}</h3>
                    <p className="text-[11px] text-forest-muted truncate">{app.category} · {app.vendor}</p>
                  </div>

                  <span
                    className={`shrink-0 text-[10px] font-semibold uppercase tracking-wider font-mono ${
                      isTemp ? 'text-forest-gold' : 'text-forest-emerald'
                    }`}
                  >
                    {isTemp ? 'TEMP TTL' : 'SANCTIONED'}
                  </span>
                </div>

                {isTemp && daysRemaining !== null && (
                  <div className="mt-3 p-2.5 bg-forest-canvas border border-forest-gold/30 rounded-md text-xs">
                    <div className="flex items-center justify-between text-[11px] font-medium text-forest-gold">
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        <span>Auto-Revoking Exception</span>
                      </span>
                      <span className="font-mono tabular-nums">{daysRemaining}d left</span>
                    </div>
                    <div className="w-full bg-forest-elevated h-1 rounded-full mt-1.5 overflow-hidden">
                      <div
                        className="bg-forest-gold h-full rounded-full"
                        style={{ width: `${Math.min(100, (daysRemaining / 30) * 100)}%` }}
                      />
                    </div>
                  </div>
                )}

                <div className="mt-3 space-y-1 text-[11px] text-forest-muted">
                  <div>
                    <span className="text-forest-dim font-medium">Scope:</span>{' '}
                    {app.allowedDepartments.join(', ')}
                  </div>
                  <div>
                    <span className="text-forest-dim font-medium">Roles:</span>{' '}
                    {app.allowedRoles.join(', ')}
                  </div>
                  <div>
                    <span className="text-forest-dim font-medium">Max Risk Cap:</span>{' '}
                    <span className="font-mono tabular-nums text-forest-emerald">&le; {app.maxAllowedRiskScore}/100</span>
                  </div>
                </div>
              </div>

              <div className="mt-3.5 pt-2.5 border-t border-forest-border flex items-center justify-between">
                <span className="text-[10px] text-forest-dim font-mono tabular-nums">
                  Approved {new Date(app.approvedAt).toLocaleDateString()}
                </span>
                <button
                  id={`btn-revoke-${app.id}`}
                  type="button"
                  onClick={() => onRevokeApp(app.id)}
                  className="px-2.5 py-1 rounded-md bg-forest-elevated hover:bg-forest-danger/15 text-forest-muted hover:text-forest-danger border border-forest-border hover:border-forest-danger/40 text-xs transition-colors cursor-pointer inline-flex items-center gap-1"
                >
                  <Trash2 className="h-3 w-3" />
                  <span>Revoke</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
