'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { motion, useMotionValue, useSpring, AnimatePresence } from 'framer-motion';

interface Particle {
  id: number;
  x: number;
  y: number;
  size: number;
  opacity: number;
}

export function EnhancedCursor() {
  const [isVisible, setIsVisible] = useState(false);
  const [isHovering, setIsHovering] = useState(false);
  const [isClicking, setIsClicking] = useState(false);
  const [cursorVariant, setCursorVariant] = useState<'default' | 'button' | 'link' | 'text'>('default');
  const [particles, setParticles] = useState<Particle[]>([]);
  const particleIdRef = useRef(0);

  const cursorX = useMotionValue(-100);
  const cursorY = useMotionValue(-100);

  // Spring config for smooth cursor movement
  const springConfig = { damping: 25, stiffness: 400 };
  const cursorXSpring = useSpring(cursorX, springConfig);
  const cursorYSpring = useSpring(cursorY, springConfig);

  // Trail spring - slightly slower for trailing effect
  const trailSpringConfig = { damping: 30, stiffness: 200 };
  const trailXSpring = useSpring(cursorX, trailSpringConfig);
  const trailYSpring = useSpring(cursorY, trailSpringConfig);

  // Create particle on movement
  const createParticle = useCallback((x: number, y: number) => {
    const id = particleIdRef.current++;
    const newParticle: Particle = {
      id,
      x,
      y,
      size: Math.random() * 4 + 2,
      opacity: 0.6,
    };

    setParticles(prev => [...prev.slice(-15), newParticle]);

    // Remove particle after animation
    setTimeout(() => {
      setParticles(prev => prev.filter(p => p.id !== id));
    }, 800);
  }, []);

  useEffect(() => {
    // Check for touch device
    const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    if (isTouchDevice) return;

    let lastParticleTime = 0;

    const moveCursor = (e: MouseEvent) => {
      cursorX.set(e.clientX);
      cursorY.set(e.clientY);
      setIsVisible(true);

      // Create particles at intervals while moving
      const now = Date.now();
      if (now - lastParticleTime > 50) {
        createParticle(e.clientX, e.clientY);
        lastParticleTime = now;
      }
    };

    const handleMouseDown = () => setIsClicking(true);
    const handleMouseUp = () => setIsClicking(false);
    const handleMouseEnter = () => setIsVisible(true);
    const handleMouseLeave = () => setIsVisible(false);

    const handleHover = (e: MouseEvent) => {
      const target = e.target as HTMLElement;

      // Detect interactive elements
      const isButton = !!target.closest('button') || target.tagName === 'BUTTON';
      const isLink = !!target.closest('a') || target.tagName === 'A';
      const isText = target.tagName === 'P' || target.tagName === 'SPAN' || target.tagName === 'H1' || target.tagName === 'H2' || target.tagName === 'H3';
      const isInteractive = isButton || isLink || target.classList.contains('cursor-pointer');

      setIsHovering(isInteractive);

      if (isButton) {
        setCursorVariant('button');
      } else if (isLink) {
        setCursorVariant('link');
      } else if (isText) {
        setCursorVariant('text');
      } else {
        setCursorVariant('default');
      }
    };

    window.addEventListener('mousemove', moveCursor);
    window.addEventListener('mousemove', handleHover);
    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);
    document.body.addEventListener('mouseenter', handleMouseEnter);
    document.body.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      window.removeEventListener('mousemove', moveCursor);
      window.removeEventListener('mousemove', handleHover);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
      document.body.removeEventListener('mouseenter', handleMouseEnter);
      document.body.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [cursorX, cursorY, createParticle]);

  if (!isVisible) return null;

  const getCursorSize = () => {
    if (isClicking) return { dot: 6, ring: 24 };
    if (cursorVariant === 'button') return { dot: 14, ring: 56 };
    if (cursorVariant === 'link') return { dot: 10, ring: 48 };
    if (cursorVariant === 'text') return { dot: 3, ring: 4 };
    return { dot: 8, ring: 36 };
  };

  const size = getCursorSize();

  return (
    <>
      {/* Particle trail */}
      {particles.map((particle) => (
        <motion.div
          key={particle.id}
          className="fixed pointer-events-none z-[9997] rounded-full"
          initial={{ 
            x: particle.x, 
            y: particle.y, 
            opacity: particle.opacity,
            scale: 1 
          }}
          animate={{ 
            opacity: 0,
            scale: 0 
          }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          style={{
            width: particle.size,
            height: particle.size,
            background: `radial-gradient(circle, rgba(168, 85, 247, 0.8), rgba(236, 72, 153, 0.4))`,
          }}
        />
      ))}

      {/* Trail circle - follows cursor with delay */}
      <motion.div
        className="fixed top-0 left-0 pointer-events-none z-[9998]"
        style={{
          x: trailXSpring,
          y: trailYSpring,
          translateX: '-50%',
          translateY: '-50%',
        }}
      >
        <motion.div
          className="rounded-full border border-purple-500/30"
          animate={{
            width: size.ring + 16,
            height: size.ring + 16,
            opacity: isClicking ? 0.3 : 0.5,
          }}
          transition={{ type: 'spring', damping: 20, stiffness: 300 }}
        />
      </motion.div>

      {/* Main cursor ring */}
      <motion.div
        className="fixed top-0 left-0 pointer-events-none z-[9999] mix-blend-difference"
        style={{
          x: cursorXSpring,
          y: cursorYSpring,
          translateX: '-50%',
          translateY: '-50%',
        }}
      >
        <motion.div
          className="rounded-full border-2 border-white/60"
          animate={{
            width: size.ring,
            height: size.ring,
            opacity: isClicking ? 0.8 : isHovering ? 0.7 : 0.5,
          }}
          transition={{ type: 'spring', damping: 20, stiffness: 300 }}
        />
      </motion.div>

      {/* Cursor dot */}
      <motion.div
        className="fixed top-0 left-0 pointer-events-none z-[10000] mix-blend-difference"
        style={{
          x: cursorXSpring,
          y: cursorYSpring,
          translateX: '-50%',
          translateY: '-50%',
        }}
      >
        <motion.div
          className="rounded-full bg-white"
          animate={{
            width: size.dot,
            height: size.dot,
          }}
          transition={{ type: 'spring', damping: 20, stiffness: 400 }}
        />
      </motion.div>

      {/* Magnetic glow effect when hovering buttons */}
      <AnimatePresence>
        {cursorVariant === 'button' && (
          <motion.div
            className="fixed top-0 left-0 pointer-events-none z-[9996]"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ 
              opacity: 0.3, 
              scale: 1,
              x: cursorXSpring,
              y: cursorYSpring,
            }}
            exit={{ opacity: 0, scale: 0.8 }}
            style={{
              translateX: '-50%',
              translateY: '-50%',
            }}
          >
            <div 
              className="w-20 h-20 rounded-full"
              style={{
                background: 'radial-gradient(circle, rgba(168, 85, 247, 0.4), transparent 70%)',
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hide default cursor on desktop */}
      <style jsx global>{`
        @media (hover: hover) and (pointer: fine) {
          body {
            cursor: none !important;
          }
          body * {
            cursor: none !important;
          }
        }
      `}</style>
    </>
  );
}

export default EnhancedCursor;
