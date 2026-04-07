'use client';

import { useEffect, useRef, useCallback } from 'react';
import { ClientOnly } from './MotionWrapper';

interface Star {
  x: number;
  y: number;
  size: number;
  opacity: number;
  twinklePhase: number;
  twinkleSpeed: number;
  color: string;
}

interface Orb {
  x: number;
  y: number;
  radius: number;
  vx: number;
  vy: number;
  hue: number;
  targetX: number;
  targetY: number;
}

function AnimatedCosmicBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const starsRef = useRef<Star[]>([]);
  const orbsRef = useRef<Orb[]>([]);
  const animationRef = useRef<number>(0);
  const mouseRef = useRef({ x: -1000, y: -1000 });

  const initScene = useCallback((width: number, height: number) => {
    // Initialize stars - optimized count
    const stars: Star[] = [];
    const starCount = Math.floor((width * height) / 3000); // More dense stars

    const getStarColor = () => {
      const rand = Math.random();
      if (rand > 0.9) return '236, 72, 153'; // Pink
      if (rand > 0.8) return '168, 85, 247'; // Purple
      if (rand > 0.7) return '6, 182, 212';   // Cyan
      if (rand > 0.6) return '253, 224, 71';  // Pale Yellow
      return '255, 255, 255'; // White
    };

    for (let i = 0; i < starCount; i++) {
      stars.push({
        x: Math.random() * width,
        y: Math.random() * height,
        size: Math.random() * 1.8 + 0.8, // Reverted back to pristine sharp smaller size
        opacity: Math.random() * 0.5 + 0.5, // Higher base opacity (0.5 to 1.0)
        twinklePhase: Math.random() * Math.PI * 2,
        twinkleSpeed: Math.random() * 0.25 + 0.1, // Faster twinkle request
        color: getStarColor(),
      });
    }
    starsRef.current = stars;

    // Initialize gradient orbs - minimal for performance
    const orbs: Orb[] = [
      { x: width * 0.15, y: height * 0.2, radius: 100, vx: 0, vy: 0, hue: 280, targetX: width * 0.15, targetY: height * 0.2 },
      { x: width * 0.85, y: height * 0.35, radius: 80, vx: 0, vy: 0, hue: 320, targetX: width * 0.85, targetY: height * 0.35 },
      { x: width * 0.5, y: height * 0.8, radius: 120, vx: 0, vy: 0, hue: 190, targetX: width * 0.5, targetY: height * 0.8 },
    ];
    orbsRef.current = orbs;
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d', { alpha: false }); // Performance optimization
    if (!ctx) return;

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      initScene(canvas.width, canvas.height);
    };

    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.current = { x: e.clientX, y: e.clientY };
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    window.addEventListener('mousemove', handleMouseMove);

    let lastTime = 0;
    const targetFPS = 30; // Limit FPS for performance
    const frameInterval = 1000 / targetFPS;

    const animate = (currentTime: number) => {
      if (!ctx || !canvas) return;

      // Throttle frame rate
      const deltaTime = currentTime - lastTime;
      if (deltaTime < frameInterval) {
        animationRef.current = requestAnimationFrame(animate);
        return;
      }
      lastTime = currentTime - (deltaTime % frameInterval);

      // Clear canvas accurately to maintain perfect transparency
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw gradient orbs first (behind stars)
      orbsRef.current.forEach((orb) => {
        // Gentle movement
        orb.vx += (orb.targetX - orb.x) * 0.0001;
        orb.vy += (orb.targetY - orb.y) * 0.0001;

        // Mouse influence - repel from cursor
        const dx = mouseRef.current.x - orb.x;
        const dy = mouseRef.current.y - orb.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 350) {
          orb.vx -= dx * 0.00012;
          orb.vy -= dy * 0.00012;
        }

        orb.vx *= 0.99;
        orb.vy *= 0.99;
        orb.x += orb.vx;
        orb.y += orb.vy;

        // Random drift for targets
        if (Math.random() > 0.997) {
          orb.targetX += (Math.random() - 0.5) * 30;
          orb.targetY += (Math.random() - 0.5) * 30;
          orb.targetX = Math.max(0, Math.min(canvas.width, orb.targetX));
          orb.targetY = Math.max(0, Math.min(canvas.height, orb.targetY));
        }

        // Draw orb with glow layers
        for (let i = 2; i >= 0; i--) {
          const glowRadius = orb.radius + i * 20;
          const gradient = ctx.createRadialGradient(
            orb.x, orb.y, 0,
            orb.x, orb.y, glowRadius
          );

          const alpha = 0.03 - i * 0.008;
          gradient.addColorStop(0, `hsla(${orb.hue}, 70%, 50%, ${alpha})`);
          gradient.addColorStop(0.5, `hsla(${orb.hue}, 60%, 40%, ${alpha * 0.3})`);
          gradient.addColorStop(1, 'transparent');

          ctx.beginPath();
          ctx.arc(orb.x, orb.y, glowRadius, 0, Math.PI * 2);
          ctx.fillStyle = gradient;
          ctx.fill();
        }
      });

      // Draw stars with twinkle effect
      starsRef.current.forEach((star) => {
        star.twinklePhase += star.twinkleSpeed;
        const twinkle = Math.sin(star.twinklePhase) * 0.2 + 0.8; // Reduced dimming (0.6 to 1.0)
        const currentOpacity = star.opacity * twinkle;

        // Draw star
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${star.color}, ${currentOpacity})`;
        ctx.fill();
      });

      // Subtle vignette effect
      const vignette = ctx.createRadialGradient(
        canvas.width / 2, canvas.height / 2, 0,
        canvas.width / 2, canvas.height / 2, Math.max(canvas.width, canvas.height) * 0.7
      );
      vignette.addColorStop(0, 'transparent');
      vignette.addColorStop(1, 'rgba(0, 0, 0, 0.25)');
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      animationRef.current = requestAnimationFrame(animate);
    };

    animationRef.current = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(animationRef.current);
    };
  }, [initScene]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0 opacity-100"
    />
  );
}

/**
 * Unified cosmic background with stars and gradient orbs
 * Optimized for performance with throttled FPS
 */
export function CosmicBackground() {
  return (
    <ClientOnly>
      <AnimatedCosmicBackground />
    </ClientOnly>
  );
}

export default CosmicBackground;
