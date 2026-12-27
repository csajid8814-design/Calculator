import React, { useState } from 'react';
import { Check, Copy, Download, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handlePrimaryClick = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (accepted) return;
    }
    setShowGuide(true);
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.origin);
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handlePrimaryClick}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-amber-500/15 hover:bg-amber-500/25 text-amber-400 border border-amber-500/35 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-500"
      >
        {isInstallable ? (
          <Download className="w-3.5 h-3.5 shrink-0" />
        ) : (
          <Smartphone className="w-3.5 h-3.5 shrink-0" />
        )}
        <span>{isInstallable ? 'Install App' : 'Mobile App'}</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
          onClick={() => setShowGuide(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="mobile-install-title"
        >
          <div
            className="w-full max-w-md bg-[var(--bg-panel)] border border-[var(--border-strong)] rounded-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[var(--border-subtle)]">
              <div className="flex items-center gap-2">
                <Smartphone className="w-4 h-4 text-amber-400" />
                <h2
                  id="mobile-install-title"
                  className="text-sm font-semibold text-slate-100"
                >
                  Install Calibron on Mobile
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Close mobile install guide"
                className="p-1 text-slate-400 hover:text-slate-100 rounded transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs text-slate-300 leading-relaxed">
              {isInstallable && (
                <button
                  type="button"
                  onClick={() => {
                    install();
                    setShowGuide(false);
                  }}
                  className="w-full py-2.5 px-4 rounded-lg bg-amber-500 hover:bg-amber-400 text-[#090B10] font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Install Now (Offline App)</span>
                </button>
              )}

              <div className="space-y-3">
                <div className="bg-[var(--bg-display)] border border-[var(--border-subtle)] rounded-lg p-3.5 space-y-1.5">
                  <div className="font-semibold text-slate-100">
                    Android (Chrome / Edge)
                  </div>
                  <p className="text-slate-400">
                    1. Open this app link in Chrome on your phone.
                    <br />
                    2. Tap the <span className="text-slate-200 font-medium">⋮ Menu</span>{' '}
                    and select{' '}
                    <span className="text-amber-400 font-medium">Install app</span> or{' '}
                    <span className="text-amber-400 font-medium">Add to Home screen</span>.
                  </p>
                </div>

                <div
                  className={`bg-[var(--bg-display)] border rounded-lg p-3.5 space-y-1.5 ${
                    isIOS ? 'border-amber-500/40' : 'border-[var(--border-subtle)]'
                  }`}
                >
                  <div className="font-semibold text-slate-100">
                    iPhone &amp; iPad (Safari)
                  </div>
                  <p className="text-slate-400">
                    1. Open this app link in Safari.
                    <br />
                    2. Tap the <span className="text-slate-200 font-medium">Share</span>{' '}
                    button in the toolbar, then choose{' '}
                    <span className="text-cyan-400 font-medium">Add to Home Screen</span>.
                  </p>
                </div>
              </div>

              <div className="pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between gap-3">
                <span className="text-[11px] text-slate-400 truncate font-mono">
                  {typeof window !== 'undefined' ? window.location.origin : ''}
                </span>
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--bg-control)] hover:bg-[var(--bg-control-hover)] border border-[var(--border-strong)] text-slate-200 font-medium shrink-0 cursor-pointer transition-colors"
                >
                  {copiedUrl ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="text-emerald-400">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy Link</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
