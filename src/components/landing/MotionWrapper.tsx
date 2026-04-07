'use client';

import { ReactNode } from 'react';
import { useIsClient } from '@/hooks/useIsClient';

/**
 * Wrapper component that only renders children after client-side hydration.
 * Uses standard useState/useEffect approach to avoid Turbopack/Suspense glitches.
 */
export function ClientOnly({ children }: { children: ReactNode }) {
  const hasMounted = useIsClient();

  if (!hasMounted) {
    return null;
  }

  return <>{children}</>;
}

export default ClientOnly;
