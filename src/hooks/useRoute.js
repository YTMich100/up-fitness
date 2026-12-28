import { useCallback, useEffect, useRef, useState } from 'react';

export function isStandaloneMode() {
  if (typeof window === 'undefined') return false;
  return Boolean(
    window.matchMedia?.('(display-mode: standalone)').matches ||
      window.matchMedia?.('(display-mode: minimal-ui)').matches ||
      window.navigator?.standalone === true
  );
}

function getRouteFromPath(pathname = '/') {
  if (pathname.startsWith('/privacy')) return 'privacy';
  if (pathname.startsWith('/app')) return 'app';
  return 'landing';
}

function resolveInitialRoute() {
  if (typeof window === 'undefined') return 'landing';

  const pathname = window.location.pathname;
  if (pathname.startsWith('/privacy')) return 'privacy';

  const params = new URLSearchParams(window.location.search);
  const hasAppLaunchParam =
    params.has('action') || params.has('tab') || params.get('source') === 'pwa';
  const onAppPath = pathname.startsWith('/app');

  if (isStandaloneMode() || hasAppLaunchParam) {
    if (!onAppPath) {
      window.history.replaceState({}, '', `/app${window.location.search}`);
    }
    return 'app';
  }

  return onAppPath ? 'app' : 'landing';
}

export function useRoute() {
  const [route, setRoute] = useState(resolveInitialRoute);
  const returnToRef = useRef(isStandaloneMode() ? 'app' : 'landing');

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;

    const handlePopState = () => {
      setRoute(getRouteFromPath(window.location.pathname));
    };

    const mq = window.matchMedia?.('(display-mode: standalone)');
    const handleStandaloneChange = (event) => {
      if (event.matches && !window.location.pathname.startsWith('/privacy')) {
        if (!window.location.pathname.startsWith('/app')) {
          window.history.replaceState({}, '', '/app');
        }
        setRoute('app');
      }
    };

    window.addEventListener('popstate', handlePopState);
    if (mq?.addEventListener) {
      mq.addEventListener('change', handleStandaloneChange);
    } else if (mq?.addListener) {
      mq.addListener(handleStandaloneChange);
    }

    return () => {
      window.removeEventListener('popstate', handlePopState);
      if (mq?.removeEventListener) {
        mq.removeEventListener('change', handleStandaloneChange);
      } else if (mq?.removeListener) {
        mq.removeListener(handleStandaloneChange);
      }
    };
  }, []);

  const navigateToApp = useCallback(() => {
    if (typeof window === 'undefined') return;
    if (!window.location.pathname.startsWith('/app')) {
      window.history.pushState({}, '', '/app');
    }
    setRoute('app');
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  const navigateToLanding = useCallback(() => {
    if (typeof window === 'undefined') return;
    if (window.location.pathname !== '/') {
      window.history.pushState({}, '', '/');
    }
    setRoute('landing');
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  const navigateToPrivacy = useCallback(() => {
    if (typeof window === 'undefined') return;
    const current = getRouteFromPath(window.location.pathname);
    if (current === 'app' || current === 'landing') {
      returnToRef.current = current;
    }
    if (!window.location.pathname.startsWith('/privacy')) {
      window.history.pushState({}, '', '/privacy');
    }
    setRoute('privacy');
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  const navigateBackFromPrivacy = useCallback(() => {
    const target = returnToRef.current === 'app' ? 'app' : 'landing';
    if (target === 'app') {
      navigateToApp();
    } else {
      navigateToLanding();
    }
  }, [navigateToApp, navigateToLanding]);

  return {
    route,
    navigateToApp,
    navigateToLanding,
    navigateToPrivacy,
    navigateBackFromPrivacy,
  };
}
