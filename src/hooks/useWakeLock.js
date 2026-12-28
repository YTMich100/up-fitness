import { useEffect, useRef } from 'react';

/**
 * Acquires a Screen Wake Lock while `active` is true (e.g., Live workout session)
 * and re-acquires automatically when returning to the visible tab.
 * Fails silently on browsers without Wake Lock support.
 */
export function useWakeLock(active = false) {
  const sentinelRef = useRef(null);

  useEffect(() => {
    if (!active) return undefined;
    if (typeof navigator === 'undefined' || !navigator.wakeLock?.request) {
      return undefined;
    }

    let cancelled = false;

    const release = async () => {
      const current = sentinelRef.current;
      sentinelRef.current = null;
      if (current) {
        try {
          await current.release();
        } catch {
          // Ignore release errors
        }
      }
    };

    const request = async () => {
      if (cancelled || document.visibilityState !== 'visible') return;
      try {
        const sentinel = await navigator.wakeLock.request('screen');
        if (cancelled) {
          sentinel.release().catch(() => {});
          return;
        }
        sentinelRef.current = sentinel;
        sentinel.addEventListener('release', () => {
          if (sentinelRef.current === sentinel) sentinelRef.current = null;
        });
      } catch {
        // Ignore unsupported, low-battery, or permission errors silently
      }
    };

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') request();
    };

    request();
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', handleVisibility);
      release();
    };
  }, [active]);
}
