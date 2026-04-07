import { useState, useEffect } from 'react';

/**
 * Custom hook to detect if the component has mounted on the client.
 *
 * Uses the standard useState/useEffect pattern to perfectly match SSR
 * and avoid Next.js 14+ hydration mismatches and Suspense bailouts
 * that can occur with useSyncExternalStore.
 */
export function useIsClient(): boolean {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  return isClient;
}

export default useIsClient;
