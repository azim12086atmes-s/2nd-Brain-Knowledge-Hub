'use client';

import { useRef, ReactNode } from 'react';
import { motion, useScroll, useTransform, useSpring } from 'framer-motion';
import { useIsClient } from '@/hooks/useIsClient';

interface ParallaxSectionProps {
  children: ReactNode;
  className?: string;
  /** Speed multiplier: 0 = no parallax, 1 = normal, 2 = fast */
  speed?: number;
  /** Direction of parallax effect */
  direction?: 'up' | 'down';
  /** Offset for scroll trigger: ['start of viewport', 'end of viewport'] */
  offset?: [string, string];
  /** Background content that moves at different speed */
  backgroundContent?: ReactNode;
  /** Background content speed (relative to main speed) */
  backgroundSpeed?: number;
}

function AnimatedParallaxSection({
  children,
  className = '',
  speed = 0.5,
  direction = 'up',
  offset = ['start end', 'end start'],
  backgroundContent,
  backgroundSpeed = 0.8,
}: ParallaxSectionProps) {
  const ref = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: offset as [string, string],
  });

  // Calculate parallax values
  const directionMultiplier = direction === 'up' ? -1 : 1;
  const parallaxDistance = speed * 200 * directionMultiplier;
  const backgroundParallaxDistance = backgroundSpeed * 200 * directionMultiplier;

  // Smooth spring animation
  const springConfig = { stiffness: 100, damping: 20 };

  const y = useSpring(
    useTransform(scrollYProgress, [0, 1], [parallaxDistance, -parallaxDistance]),
    springConfig
  );

  const backgroundY = useSpring(
    useTransform(scrollYProgress, [0, 1], [backgroundParallaxDistance, -backgroundParallaxDistance]),
    springConfig
  );

  // Opacity fade based on scroll position
  const opacity = useTransform(scrollYProgress, [0, 0.2, 0.8, 1], [0.6, 1, 1, 0.6]);

  return (
    <section ref={ref} className={`relative overflow-hidden ${className}`}>
      {/* Background layer with parallax */}
      {backgroundContent && (
        <motion.div
          className="absolute inset-0 pointer-events-none"
          style={{ y: backgroundY, opacity }}
        >
          {backgroundContent}
        </motion.div>
      )}

      {/* Main content with subtle parallax */}
      <motion.div
        className="relative z-10"
        style={{ y: speed > 0 ? y : 0 }}
      >
        {children}
      </motion.div>
    </section>
  );
}

/**
 * ParallaxSection - Creates depth effect with scroll-based parallax
 * Content moves at different speeds relative to scroll position
 */
export function ParallaxSection(props: ParallaxSectionProps) {
  const isClient = useIsClient();

  if (!isClient) {
    return (
      <section className={props.className}>
        {props.backgroundContent && (
          <div className="absolute inset-0 pointer-events-none">
            {props.backgroundContent}
          </div>
        )}
        <div className="relative z-10">{props.children}</div>
      </section>
    );
  }

  return <AnimatedParallaxSection {...props} />;
}

// Decorative floating elements for background
interface FloatingElementProps {
  className?: string;
  size?: number;
  color?: string;
  blur?: number;
  initialPosition?: { x: string; y: string };
}

export function FloatingElement({
  className = '',
  size = 300,
  color = 'rgba(168, 85, 247, 0.3)',
  blur = 60,
  initialPosition = { x: '50%', y: '50%' },
}: FloatingElementProps) {
  return (
    <motion.div
      className={`absolute rounded-full pointer-events-none ${className}`}
      style={{
        width: size,
        height: size,
        background: `radial-gradient(circle, ${color} 0%, transparent 70%)`,
        filter: `blur(${blur}px)`,
        left: initialPosition.x,
        top: initialPosition.y,
        transform: 'translate(-50%, -50%)',
      }}
      animate={{
        x: [0, 30, -20, 0],
        y: [0, -20, 30, 0],
        scale: [1, 1.1, 0.95, 1],
      }}
      transition={{
        duration: 15,
        repeat: Infinity,
        ease: 'easeInOut',
      }}
    />
  );
}

// Parallax-enabled decorative background
export function ParallaxBackground() {
  const isClient = useIsClient();

  if (!isClient) {
    return (
      <div className="absolute inset-0 pointer-events-none">
        <div
          className="absolute top-1/4 left-1/4 w-[400px] h-[400px] rounded-full opacity-20"
          style={{
            background: 'radial-gradient(circle, rgba(168, 85, 247, 0.4) 0%, transparent 70%)',
            filter: 'blur(60px)',
          }}
        />
        <div
          className="absolute bottom-1/4 right-1/4 w-[350px] h-[350px] rounded-full opacity-15"
          style={{
            background: 'radial-gradient(circle, rgba(236, 72, 153, 0.4) 0%, transparent 70%)',
            filter: 'blur(60px)',
          }}
        />
      </div>
    );
  }

  return (
    <div className="absolute inset-0 pointer-events-none">
      <FloatingElement
        size={400}
        color="rgba(168, 85, 247, 0.25)"
        initialPosition={{ x: '25%', y: '30%' }}
      />
      <FloatingElement
        size={350}
        color="rgba(236, 72, 153, 0.2)"
        initialPosition={{ x: '75%', y: '60%' }}
      />
      <FloatingElement
        size={250}
        color="rgba(6, 182, 212, 0.15)"
        initialPosition={{ x: '50%', y: '80%' }}
      />
    </div>
  );
}

export default ParallaxSection;
