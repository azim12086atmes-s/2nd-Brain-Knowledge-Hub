'use client';

import { useRef } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { useIsClient } from '@/hooks/useIsClient';

interface InteractiveOrbProps {
  className?: string;
  size?: number;
  hue?: number;
  blur?: number;
  initialPosition: { x: string; y: string };
  magneticStrength?: number;
}

function AnimatedInteractiveOrb({
  className = '',
  size = 300,
  hue = 280,
  blur = 80,
  initialPosition,
  magneticStrength = 0.05,
}: InteractiveOrbProps) {
  const ref = useRef<HTMLDivElement>(null);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { stiffness: 50, damping: 20 };
  const x = useSpring(mouseX, springConfig);
  const y = useSpring(mouseY, springConfig);

  // Scale based on mouse proximity
  const scale = useSpring(
    useTransform(
      [x, y],
      ([latestX, latestY]) => {
        const distance = Math.sqrt(latestX * latestX + latestY * latestY);
        return 1 + Math.max(0, (1 - distance / 500) * 0.3);
      }
    ),
    { stiffness: 100, damping: 20 }
  );

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    mouseX.set((e.clientX - centerX) * magneticStrength);
    mouseY.set((e.clientY - centerY) * magneticStrength);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <motion.div
      ref={ref}
      className={`absolute rounded-full pointer-events-none ${className}`}
      style={{
        width: size,
        height: size,
        left: initialPosition.x,
        top: initialPosition.y,
        transform: 'translate(-50%, -50%)',
        x,
        y,
        scale,
      }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {/* Multiple glow layers for depth */}
      {[3, 2, 1].map((layer) => (
        <div
          key={layer}
          className="absolute inset-0 rounded-full"
          style={{
            background: `radial-gradient(circle, hsla(${hue}, 80%, 60%, ${0.15 / layer}) 0%, transparent 70%)`,
            filter: `blur(${blur / layer}px)`,
            transform: `scale(${1 + layer * 0.2})`,
          }}
        />
      ))}
    </motion.div>
  );
}

/**
 * InteractiveOrb - A gradient orb that responds to mouse proximity
 * Creates a magnetic-like effect with scale and position
 */
export function InteractiveOrb(props: InteractiveOrbProps) {
  const isClient = useIsClient();

  if (!isClient) {
    return (
      <div
        className={`absolute rounded-full pointer-events-none ${props.className}`}
        style={{
          width: props.size,
          height: props.size,
          left: props.initialPosition.x,
          top: props.initialPosition.y,
          transform: 'translate(-50%, -50%)',
          background: `radial-gradient(circle, hsla(${props.hue || 280}, 80%, 60%, 0.2) 0%, transparent 70%)`,
          filter: `blur(${props.blur || 80}px)`,
        }}
      />
    );
  }

  return <AnimatedInteractiveOrb {...props} />;
}

// Grid of interactive dots
interface InteractiveGridProps {
  className?: string;
  dotSize?: number;
  gap?: number;
  color?: string;
}

export function InteractiveGrid({
  className = '',
  dotSize = 2,
  gap = 40,
  color = 'rgba(255, 255, 255, 0.1)',
}: InteractiveGridProps) {
  const isClient = useIsClient();

  if (!isClient) {
    return (
      <div
        className={`absolute inset-0 pointer-events-none ${className}`}
        style={{
          backgroundImage: `radial-gradient(circle, ${color} 1px, transparent 1px)`,
          backgroundSize: `${gap}px ${gap}px`,
        }}
      />
    );
  }

  return (
    <motion.div
      className={`absolute inset-0 pointer-events-none ${className}`}
      style={{
        backgroundImage: `radial-gradient(circle, ${color} ${dotSize}px, transparent ${dotSize}px)`,
        backgroundSize: `${gap}px ${gap}px`,
      }}
      initial={{ opacity: 0.3 }}
      whileInView={{ opacity: 0.6 }}
      viewport={{ once: false }}
    />
  );
}

// Floating particles
interface Particle {
  id: number;
  x: string;
  y: string;
  size: number;
  duration: number;
  delay: number;
}

export function FloatingParticles({
  count = 20,
  className = '',
}: {
  count?: number;
  className?: string;
}) {
  const isClient = useIsClient();

  const particles: Particle[] = Array.from({ length: count }, (_, i) => ({
    id: i,
    x: `${Math.random() * 100}%`,
    y: `${Math.random() * 100}%`,
    size: Math.random() * 4 + 2,
    duration: Math.random() * 10 + 10,
    delay: Math.random() * 5,
  }));

  if (!isClient) {
    return (
      <div className={`absolute inset-0 pointer-events-none ${className}`}>
        {particles.map((p) => (
          <div
            key={p.id}
            className="absolute rounded-full bg-white/20"
            style={{
              width: p.size,
              height: p.size,
              left: p.x,
              top: p.y,
            }}
          />
        ))}
      </div>
    );
  }

  return (
    <div className={`absolute inset-0 pointer-events-none overflow-hidden ${className}`}>
      {particles.map((p) => (
        <motion.div
          key={p.id}
          className="absolute rounded-full bg-white/30"
          style={{
            width: p.size,
            height: p.size,
            left: p.x,
            top: p.y,
          }}
          animate={{
            y: [0, -30, 0],
            opacity: [0.2, 0.6, 0.2],
            scale: [1, 1.2, 1],
          }}
          transition={{
            duration: p.duration,
            delay: p.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      ))}
    </div>
  );
}

// Glowing line decoration
export function GlowingLine({
  className = '',
  direction = 'horizontal',
  color = 'rgba(168, 85, 247, 0.5)',
}: {
  className?: string;
  direction?: 'horizontal' | 'vertical';
  color?: string;
}) {
  const isClient = useIsClient();

  return (
    <motion.div
      className={`absolute pointer-events-none ${className}`}
      style={{
        background: direction === 'horizontal'
          ? `linear-gradient(90deg, transparent, ${color}, transparent)`
          : `linear-gradient(180deg, transparent, ${color}, transparent)`,
        width: direction === 'horizontal' ? '100%' : '1px',
        height: direction === 'horizontal' ? '1px' : '100%',
      }}
      initial={{ opacity: 0.3 }}
      animate={{ opacity: [0.3, 0.7, 0.3] }}
      transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
    />
  );
}

export default InteractiveOrb;
