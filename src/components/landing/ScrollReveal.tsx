'use client';

import { useRef, ReactNode } from 'react';
import { motion, useInView, Variants } from 'framer-motion';
import { useIsClient } from '@/hooks/useIsClient';

interface ScrollRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  duration?: number;
  direction?: 'up' | 'down' | 'left' | 'right' | 'none';
  distance?: number;
  once?: boolean;
  threshold?: number;
}

const getVariants = (direction: string, distance: number): Variants => {
  const hidden = {
    opacity: 0,
    ...(direction === 'up' && { y: distance }),
    ...(direction === 'down' && { y: -distance }),
    ...(direction === 'left' && { x: distance }),
    ...(direction === 'right' && { x: -distance }),
  };

  const visible = {
    opacity: 1,
    x: 0,
    y: 0,
  };

  return { hidden, visible };
};

function AnimatedScrollReveal({
  children,
  className = '',
  delay = 0,
  duration = 0.6,
  direction = 'up',
  distance = 40,
  once = true,
  threshold = 0.1,
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, {
    once,
    margin: `-${Math.round(threshold * 100)}px`,
  });

  const variants = getVariants(direction, distance);

  return (
    <motion.div
      ref={ref}
      className={className}
      initial="hidden"
      animate={isInView ? 'visible' : 'hidden'}
      variants={variants}
      transition={{
        duration,
        delay,
        ease: [0.25, 0.1, 0.25, 1],
      }}
    >
      {children}
    </motion.div>
  );
}

/**
 * ScrollReveal - Reveals content with animation when scrolled into view
 * Supports multiple directions and staggered delays
 */
export function ScrollReveal(props: ScrollRevealProps) {
  const isClient = useIsClient();

  if (!isClient) {
    return <div className={props.className}>{props.children}</div>;
  }

  return <AnimatedScrollReveal {...props} />;
}

// Stagger children wrapper
interface StaggerRevealProps {
  children: ReactNode;
  className?: string;
  staggerDelay?: number;
  direction?: 'up' | 'down' | 'left' | 'right';
  distance?: number;
  once?: boolean;
}

export function StaggerReveal({
  children,
  className = '',
  staggerDelay = 0.1,
  direction = 'up',
  distance = 40,
  once = true,
}: StaggerRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once, margin: '-100px' });
  const isClient = useIsClient();

  if (!isClient) {
    return <div className={className}>{children}</div>;
  }

  const variants = getVariants(direction, distance);

  return (
    <motion.div
      ref={ref}
      className={className}
      initial="hidden"
      animate={isInView ? 'visible' : 'hidden'}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: staggerDelay,
          },
        },
      }}
    >
      {Array.isArray(children)
        ? children.map((child, index) => (
            <motion.div key={index} variants={variants}>
              {child}
            </motion.div>
          ))
        : children}
    </motion.div>
  );
}

// Parallax on scroll
interface ParallaxRevealProps {
  children: ReactNode;
  className?: string;
  speed?: number; // -1 to 1, negative = opposite direction
}

export function ParallaxReveal({
  children,
  className = '',
  speed = 0.3,
}: ParallaxRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const isClient = useIsClient();

  if (!isClient) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      ref={ref}
      className={className}
      style={{ y: 0 }}
      whileInView={{
        y: speed * 100,
        transition: {
          type: 'spring',
          stiffness: 50,
          damping: 20,
        },
      }}
      viewport={{ once: false }}
    >
      {children}
    </motion.div>
  );
}

export default ScrollReveal;
