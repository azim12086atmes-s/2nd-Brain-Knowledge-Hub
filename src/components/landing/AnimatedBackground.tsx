'use client';

import { motion } from 'framer-motion';

/**
 * Animated Background Orbs
 * Uses Framer Motion for smooth animations
 * Must be loaded with ssr: false to prevent hydration mismatch
 */
export function AnimatedBackground() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
      {/* Primary purple orb */}
      <motion.div
        className="absolute rounded-full"
        style={{
          width: 500,
          height: 500,
          background: 'radial-gradient(circle, rgba(168, 85, 247, 0.25) 0%, rgba(139, 92, 246, 0.1) 40%, transparent 70%)',
          left: '-5%',
          top: '10%',
          filter: 'blur(60px)',
        }}
        initial={{ x: 0, y: 0, scale: 1 }}
        animate={{
          x: [0, 40, 0],
          y: [0, 30, 0],
          scale: [1, 1.05, 1],
        }}
        transition={{
          duration: 12,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />

      {/* Pink orb */}
      <motion.div
        className="absolute rounded-full"
        style={{
          width: 450,
          height: 450,
          background: 'radial-gradient(circle, rgba(236, 72, 153, 0.2) 0%, rgba(219, 39, 119, 0.08) 50%, transparent 70%)',
          right: '-5%',
          top: '20%',
          filter: 'blur(60px)',
        }}
        initial={{ x: 0, y: 0, scale: 1 }}
        animate={{
          x: [0, -30, 0],
          y: [0, 40, 0],
          scale: [1, 1.08, 1],
        }}
        transition={{
          duration: 14,
          repeat: Infinity,
          ease: 'easeInOut',
          delay: 2,
        }}
      />

      {/* Cyan orb */}
      <motion.div
        className="absolute rounded-full"
        style={{
          width: 350,
          height: 350,
          background: 'radial-gradient(circle, rgba(6, 182, 212, 0.15) 0%, rgba(8, 145, 178, 0.05) 50%, transparent 70%)',
          left: '30%',
          bottom: '5%',
          filter: 'blur(50px)',
        }}
        initial={{ x: 0, y: 0, scale: 1 }}
        animate={{
          x: [0, 30, 0],
          y: [0, -30, 0],
          scale: [1, 1.06, 1],
        }}
        transition={{
          duration: 10,
          repeat: Infinity,
          ease: 'easeInOut',
          delay: 4,
        }}
      />
    </div>
  );
}

export default AnimatedBackground;
