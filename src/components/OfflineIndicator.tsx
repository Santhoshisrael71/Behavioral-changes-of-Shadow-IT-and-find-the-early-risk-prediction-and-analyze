import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../lib/useOnlineStatus';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div className="fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-md bg-forest-gold px-3 py-1.5 text-xs font-semibold text-[#070d0b] shadow-lg border border-forest-gold/60">
      <WifiOff className="h-3.5 w-3.5" />
      <span>Offline Mode — Cached app &amp; data active</span>
    </div>
  );
};
