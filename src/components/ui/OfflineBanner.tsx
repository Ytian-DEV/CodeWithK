import React, { useEffect, useState } from 'react';

export const OfflineBanner: React.FC = () => {
  const [offline, setOffline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? !navigator.onLine : false,
  );

  useEffect(() => {
    const onOffline = () => setOffline(true);
    const onOnline = () => setOffline(false);
    window.addEventListener('offline', onOffline);
    window.addEventListener('online', onOnline);
    return () => {
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('online', onOnline);
    };
  }, []);

  if (!offline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 right-4 z-50 max-w-sm rounded-[12px] border border-[#614716] bg-[#261D0F] px-4 py-3 text-xs leading-relaxed text-[#FEF3C7] shadow-lg"
    >
      <div className="font-mono font-semibold">Offline mode detected</div>
      <p className="mt-0.5 text-[#FEF3C7]/85">
        Local progress stays saved in your browser, but first-time Pyodide WASM CDN downloads
        and cloud sync require a connection.
      </p>
    </div>
  );
};
