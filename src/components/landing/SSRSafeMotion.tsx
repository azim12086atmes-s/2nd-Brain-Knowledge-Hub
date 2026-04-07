'use client';

import { motion, AnimatePresence, type HTMLMotionProps } from 'framer-motion';
import { useIsClient } from '@/hooks/useIsClient';
import { ReactNode, useMemo } from 'react';

/**
 * SSR-safe motion components that prevent hydration mismatches.
 * 
 * During SSR, these render static elements without motion animations.
 * On client, they render with full Framer Motion animations.
 * 
 * This ensures hydration matches between server and client.
 */

interface SSRSafeMotionDivProps extends HTMLMotionProps<'div'> {
  children?: ReactNode;
  staticStyle?: React.CSSProperties;
}

interface SSRSafeMotionSpanProps extends HTMLMotionProps<'span'> {
  children?: ReactNode;
  staticStyle?: React.CSSProperties;
}

interface SSRSafeMotionAProps extends HTMLMotionProps<'a'> {
  children?: ReactNode;
  staticStyle?: React.CSSProperties;
}

// SSR-safe motion.div
export function SSRSafeMotionDiv({ 
  children, 
  staticStyle, 
  style, 
  className, 
  ...props 
}: SSRSafeMotionDivProps) {
  const isClient = useIsClient();
  
  // During SSR, render static div
  if (!isClient) {
    return (
      <div className={className} style={staticStyle}>
        {children}
      </div>
    );
  }
  
  // On client, render motion component
  return (
    <motion.div style={style} className={className} {...props}>
      {children}
    </motion.div>
  );
}

// SSR-safe motion.span
export function SSRSafeMotionSpan({ 
  children, 
  staticStyle, 
  style, 
  className, 
  ...props 
}: SSRSafeMotionSpanProps) {
  const isClient = useIsClient();
  
  if (!isClient) {
    return (
      <span className={className} style={staticStyle}>
        {children}
      </span>
    );
  }
  
  return (
    <motion.span style={style} className={className} {...props}>
      {children}
    </motion.span>
  );
}

// SSR-safe motion.a
export function SSRSafeMotionA({ 
  children, 
  staticStyle, 
  style, 
  className, 
  ...props 
}: SSRSafeMotionAProps) {
  const isClient = useIsClient();
  
  if (!isClient) {
    return (
      <a className={className} style={staticStyle} href={props.href}>
        {children}
      </a>
    );
  }
  
  return (
    <motion.a style={style} className={className} {...props}>
      {children}
    </motion.a>
  );
}

// Wrapper component that only renders children on client
export function ClientOnly({ 
  children, 
  fallback = null 
}: { 
  children: ReactNode; 
  fallback?: ReactNode;
}) {
  const isClient = useIsClient();
  
  if (!isClient) {
    return <>{fallback}</>;
  }
  
  return <>{children}</>;
}

// Hook to generate stable random values that are consistent across SSR/client
export function useStableRandom(seed: string, count: number): number[] {
  return useMemo(() => {
    // Simple seeded random generator
    let hash = 0;
    for (let i = 0; i < seed.length; i++) {
      const char = seed.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    
    const values: number[] = [];
    for (let i = 0; i < count; i++) {
      // Simple LCG random
      hash = (hash * 1103515245 + 12345) & 0x7fffffff;
      values.push(hash / 0x7fffffff);
    }
    
    return values;
  }, [seed, count]);
}

export default SSRSafeMotionDiv;
