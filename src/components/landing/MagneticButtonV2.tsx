'use client';

import { useRef, useCallback, useState, useEffect, useMemo } from 'react';
import { motion, useMotionValue, useSpring, AnimatePresence } from 'framer-motion';
import { useIsClient } from '@/hooks/useIsClient';

interface Particle {
  id: number;
  angle: number;
  distance: number;
  size: number;
  opacity: number;
}

interface MagneticButtonV2Props {
  children: React.ReactNode;
  className?: string;
  href?: string;
  onClick?: () => void;
  magneticStrength?: number;
  showParticles?: boolean;
  glowColor?: string;
}

function AnimatedMagneticButton({
  children,
  className = '',
  href,
  onClick,
  magneticStrength = 0.4,
  showParticles = true,
  glowColor = 'rgba(168, 85, 247, 0.5)',
}: MagneticButtonV2Props) {
  const ref = useRef<HTMLAnchorElement | HTMLButtonElement>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [particles, setParticles] = useState<Particle[]>([]);
  const particleIdRef = useRef(0);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const x = useMotionValue(0);
  const y = useMotionValue(0);

  // Spring config for magnetic effect
  const springConfig = { damping: 15, stiffness: 150 };
  const xSpring = useSpring(x, springConfig);
  const ySpring = useSpring(y, springConfig);

  // Generate initial particles - memoized to avoid recreation
  const initialParticles = useMemo(() => {
    const particles: Particle[] = [];
    for (let i = 0; i < 8; i++) {
      particles.push({
        id: particleIdRef.current++,
        angle: (i / 8) * Math.PI * 2,
        distance: 40 + Math.random() * 20,
        size: 3 + Math.random() * 3,
        opacity: 0.4 + Math.random() * 0.4,
      });
    }
    return particles;
  }, []);

  // Handle particle animation when hover state changes
  useEffect(() => {
    // Clear any existing interval
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    if (!isHovered || !showParticles) {
      // Clear particles when not hovered - use requestAnimationFrame to defer
      const timeoutId = requestAnimationFrame(() => {
        setParticles([]);
      });
      return () => cancelAnimationFrame(timeoutId);
    }

    // Set initial particles
    setParticles(initialParticles);

    // Animate particles orbiting
    intervalRef.current = setInterval(() => {
      setParticles(prev => prev.map(p => ({
        ...p,
        angle: p.angle + 0.05,
        distance: 20 + Math.random() * 10,
      })));
    }, 16);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [isHovered, showParticles, initialParticles]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    x.set((e.clientX - centerX) * magneticStrength);
    y.set((e.clientY - centerY) * magneticStrength);
  }, [magneticStrength, x, y]);

  const handleMouseEnter = useCallback(() => {
    setIsHovered(true);
  }, []);

  const handleMouseLeave = useCallback(() => {
    setIsHovered(false);
    x.set(0);
    y.set(0);
  }, [x, y]);

  // Button content with particle effects
  const content = (
    <>
      {/* Orbiting particles */}
      <AnimatePresence>
        {isHovered && showParticles && particles.map((particle) => (
          <motion.div
            key={particle.id}
            className="absolute rounded-full pointer-events-none"
            initial={{ scale: 0, opacity: 0 }}
            animate={{
              scale: 1,
              opacity: particle.opacity,
              x: Math.cos(particle.angle) * particle.distance,
              y: Math.sin(particle.angle) * particle.distance,
            }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            style={{
              width: particle.size,
              height: particle.size,
              background: `radial-gradient(circle, ${glowColor}, transparent)`,
              left: '50%',
              top: '50%',
              transform: 'translate(-50%, -50%)',
            }}
          />
        ))}
      </AnimatePresence>

      {/* Converging particles effect on hover */}
      <AnimatePresence>
        {isHovered && showParticles && (
          <>
            {[...Array(6)].map((_, i) => (
              <motion.div
                key={`converge-${i}`}
                className="absolute rounded-full pointer-events-none"
                initial={{
                  x: Math.cos((i / 6) * Math.PI * 2) * 60,
                  y: Math.sin((i / 6) * Math.PI * 2) * 60,
                  opacity: 0,
                  scale: 0,
                }}
                animate={{
                  x: 0,
                  y: 0,
                  opacity: [0, 0.8, 0],
                  scale: [0, 1, 0],
                }}
                transition={{
                  duration: 0.6,
                  delay: i * 0.05,
                  ease: 'easeOut',
                }}
                style={{
                  width: 4,
                  height: 4,
                  background: glowColor,
                  left: '50%',
                  top: '50%',
                }}
              />
            ))}
          </>
        )}
      </AnimatePresence>

      {/* Button content */}
      <span className="relative z-10">{children}</span>
    </>
  );

  // Shared motion props
  const motionProps = {
    ref: ref as React.RefObject<HTMLAnchorElement>,
    style: { x: xSpring, y: ySpring },
    className: `relative overflow-visible ${className}`,
    onMouseMove: handleMouseMove,
    onMouseEnter: handleMouseEnter,
    onMouseLeave: handleMouseLeave,
    whileHover: { scale: 1.03 },
    whileTap: { scale: 0.98 },
    transition: { type: 'spring', stiffness: 400, damping: 17 } as const,
  };

  if (href) {
    return (
      <motion.a href={href} {...motionProps}>
        {content}
      </motion.a>
    );
  }

  return (
    <motion.button onClick={onClick} {...motionProps}>
      {content}
    </motion.button>
  );
}

// Static fallback for SSR
function StaticButton({
  children,
  className = '',
  href,
  onClick,
}: Omit<MagneticButtonV2Props, 'magneticStrength' | 'showParticles' | 'glowColor'>) {
  if (href) {
    return (
      <a href={href} className={className}>
        {children}
      </a>
    );
  }
  return (
    <button onClick={onClick} className={className}>
      {children}
    </button>
  );
}

export function MagneticButtonV2(props: MagneticButtonV2Props) {
  const isClient = useIsClient();

  if (!isClient) {
    return <StaticButton {...props} />;
  }

  return <AnimatedMagneticButton {...props} />;
}

export default MagneticButtonV2;
