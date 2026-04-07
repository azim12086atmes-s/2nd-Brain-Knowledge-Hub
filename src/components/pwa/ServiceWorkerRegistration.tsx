'use client';

import { useEffect } from 'react';

/**
 * Service Worker Registration Component
 * 
 * Safely registers the service worker with proper update handling
 * to prevent infinite reload loops.
 * 
 * Key safety features:
 * - Only registers once on page load
 * - Does NOT auto-reload when updates are found
 * - Notifies user that update is available (optional notification)
 * - Cleanup on unmount to prevent duplicate registrations
 */
export function ServiceWorkerRegistration() {
  useEffect(() => {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
      return;
    }

    let registration: ServiceWorkerRegistration | null = null;

    const registerSW = async () => {
      try {
        registration = await navigator.serviceWorker.register('/sw.js', {
          scope: '/',
        });

        console.log('[PWA] Service Worker registered:', registration.scope);

        // Handle updates - but DON'T auto-reload
        registration.addEventListener('updatefound', () => {
          const newWorker = registration?.installing;
          if (!newWorker) return;

          newWorker.addEventListener('statechange', () => {
            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
              // New version available - notify user instead of auto-reloading
              console.log('[PWA] New version available. Refresh to update.');
              
              // Optional: Show a toast notification to user
              // You can integrate with your toast system here
            }
          });
        });
      } catch (error) {
        console.log('[PWA] Service Worker registration failed:', error);
      }
    };

    // Only register after page load to avoid blocking initial render
    if (document.readyState === 'complete') {
      registerSW();
    } else {
      window.addEventListener('load', registerSW);
    }

    return () => {
      // Cleanup: remove the listener if component unmounts
      window.removeEventListener('load', registerSW);
    };
  }, []);

  return null; // This component doesn't render anything
}
