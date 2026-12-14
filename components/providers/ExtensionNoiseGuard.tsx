'use client';

import {useEffect} from 'react';

/**
 * Prevents injected browser wallet extensions (e.g. MetaMask inpage.js)
 * from surfacing unrelated chrome-extension rejections in non-Web3 pages.
 * All first-party and Firebase application errors propagate untouched.
 */
export function ExtensionNoiseGuard() {
  useEffect(() => {
    const onUnhandledRejection = (event: PromiseRejectionEvent) => {
      const reason = event.reason as {message?: string; stack?: string} | undefined;
      const message =
        typeof reason?.message === 'string'
          ? reason.message
          : typeof event.reason === 'string'
            ? event.reason
            : '';
      const stack = typeof reason?.stack === 'string' ? reason.stack : '';

      if (
        stack.includes('chrome-extension://') &&
        message.includes('MetaMask')
      ) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    };

    const onWindowError = (event: ErrorEvent) => {
      const filename = typeof event.filename === 'string' ? event.filename : '';
      const message = typeof event.message === 'string' ? event.message : '';
      if (
        filename.startsWith('chrome-extension://') &&
        message.includes('MetaMask')
      ) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    };

    window.addEventListener('unhandledrejection', onUnhandledRejection, true);
    window.addEventListener('error', onWindowError, true);
    return () => {
      window.removeEventListener(
        'unhandledrejection',
        onUnhandledRejection,
        true
      );
      window.removeEventListener('error', onWindowError, true);
    };
  }, []);

  return null;
}
