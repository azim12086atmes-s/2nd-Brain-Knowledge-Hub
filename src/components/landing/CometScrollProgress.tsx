'use client';

import { useEffect, useState, useRef, useMemo } from 'react';
import { motion, useSpring } from 'framer-motion';
import { ClientOnly } from './MotionWrapper';

interface Particle {
  id: number;
  x: number;
  y: number;
  opacity: number;
  scale: number;
  velocity: { x: number; y: number };
  hue: number;
  life: number;
}

function AnimatedCometScrollProgress() {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [particles, setParticles] = useState<Particle[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const particleIdRef = useRef(0);
  const lastProgressRef = useRef(0);
  const windowWidthRef = useRef(0);

  // Smooth spring animation for comet position
  const smoothProgress = useSpring(0, {
    stiffness: 80,
    damping: 20,
    restDelta: 0.001,
  });

  // Calculate scroll progress
  useEffect(() => {
    const handleScroll = () => {
      const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = scrollHeight > 0 ? window.scrollY / scrollHeight : 0;
      setScrollProgress(progress);
      smoothProgress.set(progress);
      windowWidthRef.current = window.innerWidth;
    };

    windowWidthRef.current = window.innerWidth;
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [smoothProgress]);

  // Generate particles when scrolling
  useEffect(() => {
    const progressDelta = Math.abs(scrollProgress - lastProgressRef.current);

    if (progressDelta > 0.001) {
      // Add new particles
      const newParticles: Particle[] = [];
      const particleCount = Math.floor(progressDelta * 100) + 1;

      for (let i = 0; i < particleCount; i++) {
        const hue = Math.random() > 0.5 ? 280 + Math.random() * 40 : 320 + Math.random() * 30;
        newParticles.push({
          id: particleIdRef.current++,
          x: scrollProgress * (windowWidthRef.current - 40) + 20,
          y: 6 + Math.random() * 6,
          opacity: 0.8 + Math.random() * 0.2,
          scale: 0.5 + Math.random() * 1,
          velocity: {
            x: (Math.random() - 0.5) * 3,
            y: Math.random() * 2 + 1,
          },
          hue,
          life: 1,
        });
      }

      particlesRef.current = [...particlesRef.current.slice(-30), ...newParticles];
      setParticles([...particlesRef.current]);
      lastProgressRef.current = scrollProgress;
    }
  }, [scrollProgress]);

  // Animate particles
  useEffect(() => {
    let animationId: number;

    const animate = () => {
      particlesRef.current = particlesRef.current
        .map((p) => ({
          ...p,
          x: p.x + p.velocity.x,
          y: p.y + p.velocity.y,
          opacity: p.opacity * 0.95,
          life: p.life - 0.02,
          scale: p.scale * 0.98,
        }))
        .filter((p) => p.life > 0 && p.opacity > 0.1);

      setParticles([...particlesRef.current]);
      animationId = requestAnimationFrame(animate);
    };

    animationId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationId);
  }, []);

  // Compute trail segments directly (no state)
  const trail = useMemo(() => {
    const segmentCount = 20;
    const segments: { x: number; opacity: number }[] = [];

    for (let i = 0; i < segmentCount; i++) {
      const segmentProgress = scrollProgress - i * 0.015;
      if (segmentProgress > 0) {
        segments.push({
          x: segmentProgress,
          opacity: 1 - i / segmentCount,
        });
      }
    }
    return segments;
  }, [scrollProgress]);

  // Compute progress stars
  const progressStars = useMemo(() => {
    return [...Array(10)].map((_, i) => {
      const starProgress = (i + 1) / 11;
      return {
        progress: starProgress,
        isActive: scrollProgress >= starProgress,
      };
    });
  }, [scrollProgress]);

  return (
    <div className="fixed top-0 left-0 right-0 h-3 z-[100] pointer-events-none">
      {/* Background track */}
      <div className="absolute inset-x-0 top-0 h-[2px] bg-white/5" />

      {/* Trail segments */}
      {trail.map((segment, index) => (
        <div
          key={index}
          className="absolute top-0 h-[2px]"
          style={{
            left: `${segment.x * 100}%`,
            width: '20px',
            background: `linear-gradient(90deg, transparent, rgba(168, 85, 247, ${segment.opacity * 0.5}), rgba(236, 72, 153, ${segment.opacity * 0.3}))`,
            transform: 'translateX(-50%)',
          }}
        />
      ))}

      {/* Particles */}
      {particles.map((particle) => (
        <motion.div
          key={particle.id}
          className="absolute rounded-full"
          style={{
            left: particle.x,
            top: particle.y,
            width: 2 * particle.scale,
            height: 2 * particle.scale,
            background: `hsla(${particle.hue}, 80%, 70%, ${particle.opacity})`,
            boxShadow: `0 0 ${4 * particle.scale}px hsla(${particle.hue}, 80%, 70%, ${particle.opacity * 0.8})`,
            transform: 'translate(-50%, -50%)',
          }}
          initial={{ scale: 1 }}
          animate={{ scale: 0 }}
          transition={{ duration: 0.5 }}
        />
      ))}

      {/* Comet head */}
      <motion.div
        className="absolute top-1/2 -translate-y-1/2"
        style={{
          left: `${scrollProgress * 100}%`,
        }}
        animate={{
          x: [0, -2, 2, 0],
        }}
        transition={{
          duration: 0.5,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      >
        {/* Outer glow */}
        <div
          className="absolute -inset-4 rounded-full"
          style={{
            background: 'radial-gradient(circle, rgba(168, 85, 247, 0.4) 0%, rgba(236, 72, 153, 0.2) 50%, transparent 70%)',
            filter: 'blur(4px)',
          }}
        />

        {/* Inner glow */}
        <div
          className="absolute -inset-2 rounded-full"
          style={{
            background: 'radial-gradient(circle, rgba(255, 255, 255, 0.8) 0%, rgba(168, 85, 247, 0.6) 50%, transparent 70%)',
          }}
        />

        {/* Comet core */}
        <div
          className="relative w-3 h-3 rounded-full"
          style={{
            background: 'radial-gradient(circle, #ffffff 0%, #a855f7 50%, #ec4899 100%)',
            boxShadow: `
              0 0 10px rgba(168, 85, 247, 0.8),
              0 0 20px rgba(236, 72, 153, 0.6),
              0 0 30px rgba(168, 85, 247, 0.4)
            `,
          }}
        />

        {/* Tail effect */}
        <div
          className="absolute top-1/2 -translate-y-1/2 -left-8 w-12 h-1"
          style={{
            background: 'linear-gradient(90deg, transparent, rgba(168, 85, 247, 0.6), rgba(236, 72, 153, 0.8))',
            borderRadius: '50%',
            filter: 'blur(1px)',
          }}
        />

        {/* Sparkle particles around comet */}
        {[...Array(3)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 rounded-full bg-white"
            style={{
              top: '50%',
              left: '50%',
            }}
            animate={{
              x: [0, Math.cos((i * Math.PI * 2) / 3) * 8],
              y: [0, Math.sin((i * Math.PI * 2) / 3) * 8],
              opacity: [0.8, 0],
              scale: [1, 0.5],
            }}
            transition={{
              duration: 0.8,
              repeat: Infinity,
              delay: i * 0.2,
              ease: 'easeOut',
            }}
          />
        ))}
      </motion.div>

      {/* Progress stars along the path */}
      {progressStars.map((star, i) => (
        <motion.div
          key={i}
          className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2"
          style={{ left: `${star.progress * 100}%` }}
          initial={{ scale: 0, opacity: 0 }}
          animate={{
            scale: star.isActive ? 1 : 0.3,
            opacity: star.isActive ? 1 : 0.2,
          }}
          transition={{ duration: 0.3 }}
        >
          <div
            className="w-1.5 h-1.5 rounded-full"
            style={{
              background: star.isActive
                ? 'radial-gradient(circle, #ffffff 0%, #a855f7 50%, #ec4899 100%)'
                : 'rgba(255, 255, 255, 0.3)',
              boxShadow: star.isActive
                ? '0 0 6px rgba(168, 85, 247, 0.8), 0 0 12px rgba(236, 72, 153, 0.4)'
                : 'none',
            }}
          />
        </motion.div>
      ))}

      {/* Percentage indicator */}
      <motion.div
        className="absolute -bottom-6 text-[10px] font-bold tracking-wider"
        style={{
          left: `${Math.max(2, Math.min(98, scrollProgress * 100))}%`,
          transform: 'translateX(-50%)',
          color: 'rgba(255, 255, 255, 0.7)',
        }}
        initial={{ opacity: 0, y: -5 }}
        animate={{ opacity: scrollProgress > 0.02 ? 1 : 0, y: 0 }}
        transition={{ duration: 0.2 }}
      >
        <span
          style={{
            background: 'linear-gradient(135deg, #a855f7, #ec4899)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
          }}
        >
          {Math.round(scrollProgress * 100)}%
        </span>
      </motion.div>
    </div>
  );
}

export function CometScrollProgress() {
  return (
    <ClientOnly>
      <AnimatedCometScrollProgress />
    </ClientOnly>
  );
}

export default CometScrollProgress;
