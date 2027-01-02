import React, { useState } from 'react';
import {
  Download,
  Monitor,
  Smartphone,
  Share2,
  ExternalLink,
  X,
  CheckCircle2,
} from 'lucide-react';
import { usePWAInstall } from '../lib/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, isInIframe, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  const isElectron =
    typeof window !== 'undefined' &&
    Boolean((window as unknown as { desktopApp?: { isElectron?: boolean } }).desktopApp?.isElectron);

  if (isInstalled || isElectron) {
    return null;
  }

  const handleInstallClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  const directInstallUrl =
    typeof window !== 'undefined' ? window.location.href : '/';

  return (
    <>
      <button
        id="btn-install-pwa"
        type="button"
        onClick={handleInstallClick}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-forest-elevated hover:bg-forest-border border border-forest-border-strong text-forest-ink text-xs font-medium rounded-md transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0"
        title="Install Shadow IT Guard directly on your device"
      >
        <Download className="h-3.5 w-3.5 text-forest-gold" />
        <span>Install App</span>
      </button>

      {showGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#040806]/85 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-xl bg-forest-surface border border-forest-border-strong p-5 text-forest-ink relative">
            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="absolute top-4 right-4 p-1.5 rounded-md bg-forest-elevated text-forest-muted hover:text-forest-ink cursor-pointer"
              aria-label="Close install dialog"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <img
                src="/icon.svg"
                alt="Shadow IT Guard"
                className="w-10 h-10 rounded-lg border border-forest-border-strong shrink-0"
              />
              <div>
                <h3 className="text-sm font-bold text-forest-ink">Install Shadow IT Guard</h3>
                <p className="text-xs text-forest-muted">Direct install — no ZIP or extra files</p>
              </div>
            </div>

            {isInIframe && (
              <div className="mb-3 p-3 rounded-lg bg-forest-elevated border border-forest-emerald/40 space-y-2">
                <p className="text-xs text-forest-ink leading-relaxed">
                  Open the app in a full browser tab, then click <strong>Install App</strong> to install it directly.
                </p>
                <a
                  href={directInstallUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2 rounded-md bg-forest-emerald hover:bg-forest-emerald-hover text-[#04110c] text-xs font-bold flex items-center justify-center gap-2 transition-colors"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>Open in New Tab</span>
                </a>
              </div>
            )}

            <div className="space-y-2 text-xs">
              <div className="p-3 rounded-lg bg-forest-canvas border border-forest-border space-y-1">
                <div className="flex items-center gap-2 font-semibold text-forest-ink">
                  <Smartphone className="h-3.5 w-3.5 text-forest-emerald" />
                  <span>Android (Chrome)</span>
                </div>
                <p className="text-forest-muted">
                  Tap <strong className="text-forest-ink">&#8942; (Menu)</strong> &rarr; <strong className="text-forest-ink">Install app</strong>.
                </p>
              </div>

              <div className="p-3 rounded-lg bg-forest-canvas border border-forest-border space-y-1">
                <div className="flex items-center gap-2 font-semibold text-forest-ink">
                  <Monitor className="h-3.5 w-3.5 text-forest-gold" />
                  <span>Desktop (Chrome / Edge)</span>
                </div>
                <p className="text-forest-muted">
                  Click the <strong className="text-forest-ink">Install</strong> icon in the address bar.
                </p>
              </div>

              <div className={`p-3 rounded-lg border space-y-1 ${
                isIOS
                  ? 'bg-forest-elevated border-forest-gold/50'
                  : 'bg-forest-canvas border-forest-border'
              }`}>
                <div className="flex items-center gap-2 font-semibold text-forest-ink">
                  <Share2 className="h-3.5 w-3.5 text-forest-emerald" />
                  <span>iPhone / iPad (Safari)</span>
                </div>
                <p className="text-forest-muted">
                  Tap <strong className="text-forest-ink">Share</strong> &rarr; <strong className="text-forest-ink">Add to Home Screen</strong>.
                </p>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between pt-3 border-t border-forest-border">
              <div className="flex items-center gap-1.5 text-[11px] text-forest-emerald">
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>Works offline as a standalone app</span>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="px-3.5 py-1.5 rounded-md bg-forest-elevated hover:bg-forest-border text-xs font-medium text-forest-ink cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
