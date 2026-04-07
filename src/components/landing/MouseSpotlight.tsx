'use client';

import { useEffect, useRef, useState } from 'react';
import { useSpring, motion } from 'framer-motion';
import { ClientOnly } from './MotionWrapper';

interface MousePosition {
  x: number;
  y: number;
}

function AnimatedMouseSpotlight() {
  const spotlightRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [isHovering, setIsHovering] = useState(false);

  // Smooth spring animation for spotlight position
  const spotlightX = useSpring(0, { stiffness: 150, damping: 15 });
  const spotlightY = useSpring(0, { stiffness: 150, damping: 15 });

  useEffect(() => {
    // Check for touch device
    const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    if (isTouchDevice) return;

    const handleMouseMove = (e: MouseEvent) => {
      spotlightX.set(e.clientX);
      spotlightY.set(e.clientY);
      setIsVisible(true);
    };

    const handleHover = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const isInteractive =
        target.tagName === 'BUTTON' ||
        target.tagName === 'A' ||
        !!target.closest('button') ||
        !!target.closest('a') ||
        target.classList.contains('cursor-pointer');

      setIsHovering(isInteractive);
    };

    const handleMouseLeave = () => {
      setIsVisible(false);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mousemove', handleHover);
    document.body.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mousemove', handleHover);
      document.body.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [spotlightX, spotlightY]);

  if (!isVisible) return null;

  return (
    <>
      {/* Main spotlight - follows cursor smoothly */}
      <motion.div
        ref={spotlightRef}
        className="fixed pointer-events-none z-[1]"
        style={{
          x: spotlightX,
          y: spotlightY,
          translateX: '-50%',
          translateY: '-50%',
        }}
      >
        {/* Inner glow */}
        <motion.div
          className="absolute rounded-full"
          animate={{
            width: isHovering ? 400 : 300,
            height: isHovering ? 400 : 300,
            opacity: isHovering ? 0.15 : 0.08,
          }}
          transition={{ type: 'spring', stiffness: 200, damping: 20 }}
          style={{
            background: 'radial-gradient(circle, rgba(168, 85, 247, 0.4) 0%, rgba(236, 72, 153, 0.2) 30%, transparent 70%)',
            transform: 'translate(-50%, -50%)',
            filter: 'blur(40px)',
          }}
        />
      </motion.div>

      {/* Secondary glow - larger, slower follow */}
      <motion.div
        className="fixed pointer-events-none z-[0]"
        style={{
          x: spotlightX,
          y: spotlightY,
          translateX: '-50%',
          translateY: '-50%',
        }}
      >
        <motion.div
          className="absolute rounded-full"
          animate={{
            width: isHovering ? 600 : 500,
            height: isHovering ? 600 : 500,
            opacity: isHovering ? 0.08 : 0.04,
          }}
          transition={{ type: 'spring', stiffness: 100, damping: 20 }}
          style={{
            background: 'radial-gradient(circle, rgba(6, 182, 212, 0.3) 0%, transparent 60%)',
            transform: 'translate(-50%, -50%)',
            filter: 'blur(60px)',
          }}
        />
      </motion.div>

      {/* Interactive highlight ring */}
      {isHovering && (
        <motion.div
          className="fixed pointer-events-none z-[2]"
          style={{
            x: spotlightX,
            y: spotlightY,
            translateX: '-50%',
            translateY: '-50%',
          }}
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 1.2, opacity: 0 }}
        >
          <div
            className="w-16 h-16 rounded-full border border-purple-500/30"
            style={{
              transform: 'translate(-50%, -50%)',
              boxShadow: '0 0 30px rgba(168, 85, 247, 0.2), inset 0 0 20px rgba(168, 85, 247, 0.1)',
            }}
          />
        </motion.div>
      )}
    </>
  );
}

/**
 * Enhanced mouse spotlight with smooth following and interactive states
 * Creates an ambient glow that enhances interactivity
 */
export function MouseSpotlight() {
  return (
    <ClientOnly>
      <AnimatedMouseSpotlight />
    </ClientOnly>
  );
}

export default MouseSpotlight;
