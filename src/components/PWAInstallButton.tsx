import { useState } from 'react';
import { Download, Smartphone } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md border border-[#E4E4E7] bg-white px-2.5 py-1.5 text-[12px] font-medium text-[#09090B] transition-colors hover:border-[#0D9488] hover:text-[#0D9488]"
        title="Install RESUME HANDLER on your device"
      >
        <Download className="h-3.5 w-3.5 text-[#0D9488]" aria-hidden="true" />
        <span className="hidden sm:inline">Install App</span>
      </button>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setShowGuide(true)}
        className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md border border-[#E4E4E7] bg-white px-2.5 py-1.5 text-[12px] font-medium text-[#09090B] transition-colors hover:border-[#0D9488] hover:text-[#0D9488]"
        title="Install RESUME HANDLER on Android or iPhone"
      >
        <Smartphone className="h-3.5 w-3.5 text-[#0D9488]" aria-hidden="true" />
        <span className="hidden sm:inline">Get App</span>
      </button>

      {showGuide && (
        <div
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-[#09090B]/45 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-label="Install RESUME HANDLER"
        >
          <div className="w-full max-w-sm rounded-xl border border-[#E4E4E7] bg-white p-5 shadow-xl">
            <div className="flex items-center gap-2.5">
              <img
                src="/logo.png"
                alt="RESUME HANDLER"
                className="h-8 w-8 rounded-[8px] object-cover"
              />
              <h3 className="text-[15px] font-bold tracking-[-0.02em] text-[#09090B]">
                Install RESUME HANDLER
              </h3>
            </div>
            {isIOS ? (
              <p className="mt-2 text-[13px] leading-[1.55] text-[#52525B]">
                1. Tap the <strong>Share</strong> button in Safari.
                <br />
                2. Tap <strong>Add to Home Screen</strong>.
                <br />
                3. Launch it anytime like a native app, even offline.
              </p>
            ) : (
              <p className="mt-2 text-[13px] leading-[1.55] text-[#52525B]">
                1. Open your browser menu (<strong>⋮</strong> in Chrome on Android).
                <br />
                2. Tap <strong>Install app</strong> or <strong>Add to Home screen</strong>.
                <br />
                <span className="mt-2 block text-[11.5px] text-[#71717A]">
                  Need a standalone signed <code>.apk</code>? Deploy this PWA URL and wrap it with{' '}
                  <strong>PWABuilder</strong> or <strong>Bubblewrap</strong> in 2 minutes.
                </span>
              </p>
            )}
            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-4 w-full rounded-lg bg-[#09090B] py-2 text-[12.5px] font-semibold text-white transition-colors hover:bg-[#0D9488]"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;
  return (
    <div className="no-print fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-lg bg-[#18181B] px-3 py-1.5 text-[11.5px] font-medium text-white shadow-lg">
      <span className="h-2 w-2 animate-pulse rounded-full bg-[#2DD4BF]" aria-hidden="true" />
      Offline — Changes saved locally
    </div>
  );
}
