'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ClientOnly } from './MotionWrapper';

interface FloatingElement {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  hue: number;
  rotation: number;
  rotationSpeed: number;
  shape: 'circle' | 'square' | 'triangle' | 'star';
  baseX: number;
  baseY: number;
}

interface AntiGravityCanvasProps {
  elementCount?: number;
  repelRadius?: number;
  repelStrength?: number;
  returnStrength?: number;
  friction?: number;
}

function AnimatedAntiGravityElements({
  elementCount = 25,
  repelRadius = 180,
  repelStrength = 0.8,
  returnStrength = 0.03,
  friction = 0.92,
}: AntiGravityCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [elements, setElements] = useState<FloatingElement[]>([]);
  const elementsRef = useRef<FloatingElement[]>([]);
  const mouseRef = useRef({ x: -1000, y: -1000, active: false });
  const animationRef = useRef<number>(0);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const [isTouchDevice, setIsTouchDevice] = useState(false);

  // Initialize elements
  const initElements = useCallback((width: number, height: number) => {
    const shapes: FloatingElement['shape'][] = ['circle', 'square', 'triangle', 'star'];
    const newElements: FloatingElement[] = [];

    for (let i = 0; i < elementCount; i++) {
      const x = Math.random() * width;
      const y = Math.random() * height;
      newElements.push({
        id: i,
        x,
        y,
        vx: 0,
        vy: 0,
        size: Math.random() * 12 + 6,
        hue: 260 + Math.random() * 80, // Purple to pink range
        rotation: Math.random() * 360,
        rotationSpeed: (Math.random() - 0.5) * 2,
        shape: shapes[Math.floor(Math.random() * shapes.length)],
        baseX: x,
        baseY: y,
      });
    }
    elementsRef.current = newElements;
    setElements(newElements);
  }, [elementCount]);

  useEffect(() => {
    // Check for touch device
    const touchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    setIsTouchDevice(touchDevice);
    if (touchDevice) return;

    const updateDimensions = () => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        setDimensions({ width: rect.width, height: rect.height });
        initElements(rect.width, rect.height);
      }
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        mouseRef.current = {
          x: e.clientX - rect.left,
          y: e.clientY - rect.top,
          active: true,
        };
      }
    };

    const handleMouseLeave = () => {
      mouseRef.current.active = false;
    };

    updateDimensions();
    window.addEventListener('resize', updateDimensions);
    window.addEventListener('mousemove', handleMouseMove);
    document.body.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      window.removeEventListener('resize', updateDimensions);
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [initElements]);

  // Animation loop
  useEffect(() => {
    if (isTouchDevice || dimensions.width === 0) return;

    let frameCount = 0;

    const animate = () => {
      let hasChanges = false;

      elementsRef.current.forEach((el) => {
        // Calculate distance from mouse
        const dx = el.x - mouseRef.current.x;
        const dy = el.y - mouseRef.current.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        // Anti-gravity repulsion
        if (dist < repelRadius && mouseRef.current.active) {
          const force = (repelRadius - dist) / repelRadius;
          const angle = Math.atan2(dy, dx);
          el.vx += Math.cos(angle) * force * repelStrength;
          el.vy += Math.sin(angle) * force * repelStrength;
        }

        // Return to base position (spring-like)
        const returnDx = el.baseX - el.x;
        const returnDy = el.baseY - el.y;
        el.vx += returnDx * returnStrength;
        el.vy += returnDy * returnStrength;

        // Apply friction
        el.vx *= friction;
        el.vy *= friction;

        // Update position
        el.x += el.vx;
        el.y += el.vy;

        // Rotation based on velocity
        el.rotation += el.rotationSpeed + (Math.abs(el.vx) + Math.abs(el.vy)) * 2;

        if (Math.abs(el.vx) > 0.01 || Math.abs(el.vy) > 0.01) {
          hasChanges = true;
        }
      });

      // Update state periodically for rendering (every 2 frames for performance)
      frameCount++;
      if (hasChanges && frameCount % 2 === 0) {
        setElements([...elementsRef.current]);
      }

      animationRef.current = requestAnimationFrame(animate);
    };

    animationRef.current = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animationRef.current);
    };
  }, [isTouchDevice, dimensions, repelRadius, repelStrength, returnStrength, friction]);

  if (isTouchDevice || dimensions.width === 0) {
    return null;
  }

  // Render shape SVG
  const renderShape = (shape: FloatingElement['shape'], size: number, hue: number) => {
    const color = `hsla(${hue}, 70%, 60%, 0.7)`;
    const glowColor = `hsla(${hue}, 80%, 70%, 0.4)`;

    switch (shape) {
      case 'circle':
        return (
          <svg width={size} height={size} viewBox="0 0 20 20">
            <circle
              cx="10"
              cy="10"
              r="8"
              fill={color}
              stroke={glowColor}
              strokeWidth="1"
            />
          </svg>
        );
      case 'square':
        return (
          <svg width={size} height={size} viewBox="0 0 20 20">
            <rect
              x="3"
              y="3"
              width="14"
              height="14"
              rx="2"
              fill={color}
              stroke={glowColor}
              strokeWidth="1"
            />
          </svg>
        );
      case 'triangle':
        return (
          <svg width={size} height={size} viewBox="0 0 20 20">
            <polygon
              points="10,2 18,18 2,18"
              fill={color}
              stroke={glowColor}
              strokeWidth="1"
            />
          </svg>
        );
      case 'star':
        return (
          <svg width={size} height={size} viewBox="0 0 20 20">
            <polygon
              points="10,1 12.5,7 19,7 14,11.5 16,18 10,14 4,18 6,11.5 1,7 7.5,7"
              fill={color}
              stroke={glowColor}
              strokeWidth="0.5"
            />
          </svg>
        );
    }
  };

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 pointer-events-none overflow-hidden"
      style={{ zIndex: 1 }}
    >
      {elements.map((el) => (
        <motion.div
          key={el.id}
          className="absolute"
          style={{
            left: el.x,
            top: el.y,
            transform: `translate(-50%, -50%) rotate(${el.rotation}deg)`,
            filter: `drop-shadow(0 0 ${Math.max(4, el.size / 3)}px hsla(${el.hue}, 80%, 70%, 0.5))`,
          }}
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: el.id * 0.02 }}
        >
          {renderShape(el.shape, el.size, el.hue)}
        </motion.div>
      ))}
    </div>
  );
}

/**
 * AntiGravityElements - Floating shapes that repel from cursor
 * Inspired by Google Antigravity Easter egg
 */
export function AntiGravityElements(props: AntiGravityCanvasProps) {
  return (
    <ClientOnly>
      <AnimatedAntiGravityElements {...props} />
    </ClientOnly>
  );
}

// Cursor trail effect
interface TrailPoint {
  id: number;
  x: number;
  y: number;
  opacity: number;
}

function AnimatedCursorTrail() {
  const [trail, setTrail] = useState<TrailPoint[]>([]);
  const [isVisible, setIsVisible] = useState(false);
  const idRef = useRef(0);

  useEffect(() => {
    // Check for touch device
    const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    if (isTouchDevice) return;

    let lastX = 0;
    let lastY = 0;

    const handleMouseMove = (e: MouseEvent) => {
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      const speed = Math.sqrt(dx * dx + dy * dy);

      setIsVisible(true);

      // Add trail points based on movement speed
      if (speed > 5) {
        const newPoints: TrailPoint[] = [];
        const steps = Math.min(Math.floor(speed / 10), 3);

        for (let i = 0; i < steps; i++) {
          newPoints.push({
            id: idRef.current++,
            x: e.clientX - (dx * i) / steps,
            y: e.clientY - (dy * i) / steps,
            opacity: 1 - i * 0.2,
          });
        }

        setTrail((prev) => [...prev.slice(-30), ...newPoints]);
      }

      lastX = e.clientX;
      lastY = e.clientY;
    };

    const handleMouseLeave = () => {
      setIsVisible(false);
      setTrail([]);
    };

    window.addEventListener('mousemove', handleMouseMove);
    document.body.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  // Fade out trail
  useEffect(() => {
    const interval = setInterval(() => {
      setTrail((prev) =>
        prev
          .map((p) => ({ ...p, opacity: p.opacity - 0.05 }))
          .filter((p) => p.opacity > 0)
      );
    }, 50);

    return () => clearInterval(interval);
  }, []);

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-[9997]">
      {trail.map((point) => (
        <motion.div
          key={point.id}
          className="absolute rounded-full"
          style={{
            left: point.x,
            top: point.y,
            width: 6,
            height: 6,
            background: `radial-gradient(circle, rgba(168, 85, 247, ${point.opacity}) 0%, rgba(236, 72, 153, ${point.opacity * 0.5}) 100%)`,
            transform: 'translate(-50%, -50%)',
            boxShadow: `0 0 10px rgba(168, 85, 247, ${point.opacity * 0.5})`,
          }}
          initial={{ scale: 1 }}
          animate={{ scale: 0 }}
          transition={{ duration: 0.3 }}
        />
      ))}
    </div>
  );
}

export function CursorTrail() {
  return (
    <ClientOnly>
      <AnimatedCursorTrail />
    </ClientOnly>
  );
}

// Interactive hover glow that follows cursor
interface HoverGlowProps {
  size?: number;
  color?: string;
  blur?: number;
}

function AnimatedHoverGlow({ size = 400, color = 'rgba(168, 85, 247, 0.15)', blur = 60 }: HoverGlowProps) {
  const [position, setPosition] = useState({ x: -1000, y: -1000 });
  const [isHovering, setIsHovering] = useState(false);

  useEffect(() => {
    // Check for touch device
    const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    if (isTouchDevice) return;

    const handleMouseMove = (e: MouseEvent) => {
      setPosition({ x: e.clientX, y: e.clientY });

      const target = e.target as HTMLElement;
      const isInteractive =
        target.tagName === 'BUTTON' ||
        target.tagName === 'A' ||
        !!target.closest('button') ||
        !!target.closest('a');
      setIsHovering(isInteractive);
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  return (
    <motion.div
      className="fixed pointer-events-none z-[1] transition-opacity duration-300"
      style={{
        left: position.x,
        top: position.y,
        transform: 'translate(-50%, -50%)',
      }}
      animate={{
        scale: isHovering ? 1.5 : 1,
        opacity: isHovering ? 1 : 0.6,
      }}
      transition={{ type: 'spring', stiffness: 200, damping: 20 }}
    >
      <div
        style={{
          width: size,
          height: size,
          background: `radial-gradient(circle, ${color} 0%, transparent 70%)`,
          filter: `blur(${blur}px)`,
          borderRadius: '50%',
        }}
      />
    </motion.div>
  );
}

export function HoverGlow(props: HoverGlowProps) {
  return (
    <ClientOnly>
      <AnimatedHoverGlow {...props} />
    </ClientOnly>
  );
}

export default AntiGravityElements;
