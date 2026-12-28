import { useCallback, useEffect, useState } from 'react';

function checkStandalone() {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia?.('(display-mode: standalone)').matches ||
    window.matchMedia?.('(display-mode: minimal-ui)').matches ||
    Boolean(window.navigator?.standalone)
  );
}

function checkIos() {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  return (
    /iphone|ipad|ipod/i.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  );
}

/**
 * Tracks standalone PWA status, iOS Safari detection, and captures Chrome/Edge's
 * beforeinstallprompt event so both the landing page and Settings can offer 1-tap install.
 */
export function usePwaInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isStandalone, setIsStandalone] = useState(checkStandalone);
  const [installedViaEvent, setInstalledViaEvent] = useState(false);
  const isIos = checkIos();

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;

    const handleBeforeInstall = (event) => {
      event.preventDefault();
      setDeferredPrompt(event);
    };
    const handleInstalled = () => {
      setDeferredPrompt(null);
      setInstalledViaEvent(true);
      setIsStandalone(true);
    };
    const mq = window.matchMedia?.('(display-mode: standalone)');
    const handleModeChange = () => setIsStandalone(checkStandalone());

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleInstalled);
    mq?.addEventListener?.('change', handleModeChange);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleInstalled);
      mq?.removeEventListener?.('change', handleModeChange);
    };
  }, []);

  const promptInstall = useCallback(async () => {
    if (!deferredPrompt) return false;
    try {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      setDeferredPrompt(null);
      return choice?.outcome === 'accepted';
    } catch {
      return false;
    }
  }, [deferredPrompt]);

  return {
    isStandalone,
    isInstalled: isStandalone || installedViaEvent,
    canInstall: Boolean(deferredPrompt),
    isIos,
    promptInstall,
  };
}
