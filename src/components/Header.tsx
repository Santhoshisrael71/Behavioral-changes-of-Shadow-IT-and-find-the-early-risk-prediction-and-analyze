import React from 'react';
import { ScanLine } from 'lucide-react';
import { PWAInstallButton } from './PWAInstallButton';

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  openIncidentsCount: number;
  onQuickScan: () => void;
  isScanning: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  openIncidentsCount,
  onQuickScan,
  isScanning,
}) => {
  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'logs', label: 'Logs' },
    { id: 'approved', label: 'Approved' },
    { id: 'pipeline', label: 'Pipeline' },
  ];

  return (
    <header className="bg-forest-surface border-b border-forest-border sticky top-0 z-40">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-6">
        <button
          type="button"
          onClick={() => setActiveTab('overview')}
          className="flex items-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <img
            src="/icon.svg"
            alt="Shadow IT Guard"
            className="w-7 h-7 rounded-md border border-forest-border-strong shrink-0"
          />
          <span className="text-[15px] font-bold text-forest-ink tracking-tight whitespace-nowrap">
            Shadow IT Guard
          </span>
        </button>

        <nav className="flex items-center gap-6 sm:gap-8 overflow-x-auto scrollbar-none h-full">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`tab-nav-${tab.id}`}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`relative h-full inline-flex items-center text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer ${
                  isActive
                    ? 'text-forest-ink'
                    : 'text-forest-muted hover:text-forest-ink'
                }`}
              >
                <span>{tab.label}</span>
                {tab.id === 'overview' && openIncidentsCount > 0 && (
                  <span className="ml-1.5 text-[11px] font-mono font-semibold tabular-nums text-forest-gold">
                    {openIncidentsCount}
                  </span>
                )}
                {isActive && (
                  <span className="absolute inset-x-0 bottom-0 h-0.5 bg-forest-emerald" />
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          <div className="hidden md:block">
            <PWAInstallButton />
          </div>
          <button
            id="btn-header-quick-scan"
            type="button"
            onClick={onQuickScan}
            disabled={isScanning}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-md bg-forest-emerald hover:bg-forest-emerald-hover disabled:opacity-60 text-[#04110c] text-xs font-bold whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer"
          >
            <ScanLine className="h-3.5 w-3.5" />
            <span>{isScanning ? 'Scanning…' : 'Scan Traffic'}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
