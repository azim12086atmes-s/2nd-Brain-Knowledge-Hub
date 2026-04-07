'use client';

import { useEffect, useState, useCallback } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { useIsClient } from '@/hooks/useIsClient';

interface BlobConfig {
  color: string;
  size: number;
  blur: number;
  position: { x: string; y: string };
  speed: number;
  delay: number;
}

interface NebulaBlobsProps {
  blobs?: BlobConfig[];
  className?: string;
}

const defaultBlobs: BlobConfig[] = [
  {
    color: 'rgba(255, 45, 146, 0.4)', // Stellar Pink
    size: 500,
    blur: 120,
    position: { x: '10%', y: '15%' },
    speed: 0.8,
    delay: 0,
  },
  {
    color: 'rgba(107, 47, 255, 0.35)', // Cosmic Purple
    size: 600,
    blur: 140,
    position: { x: '60%', y: '25%' },
    speed: 1.2,
    delay: 2,
  },
  {
    color: 'rgba(0, 212, 255, 0.25)', // Cyan Spark
    size: 400,
    blur: 100,
    position: { x: '75%', y: '65%' },
    speed: 0.5,
    delay: 4,
  },
];

function NebulaBlob({
  color,
  size,
  blur,
  position,
  speed,
  delay,
}: BlobConfig) {
  const isClient = useIsClient();
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  
  const springX = useSpring(mouseX, { stiffness: 30, damping: 20 });
  const springY = useSpring(mouseY, { stiffness: 30, damping: 20 });

  useEffect(() => {
    if (!isClient) return;
    
    const handleMouseMove = (e: MouseEvent) => {
      const centerX = window.innerWidth / 2;
      const centerY = window.innerHeight / 2;
      mouseX.set((e.clientX - centerX) * 0.02 * speed);
      mouseY.set((e.clientY - centerY) * 0.02 * speed);
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [mouseX, mouseY, speed, isClient]);

  // Static placeholder during SSR
  if (!isClient) {
    return (
      <div
        className="absolute pointer-events-none"
        style={{
          left: position.x,
          top: position.y,
          width: size,
          height: size,
          background: color,
          filter: `blur(${blur}px)`,
          borderRadius: '50%',
          opacity: 0.3,
        }}
      />
    );
  }

  return (
    <motion.div
      className="absolute pointer-events-none"
      style={{
        left: position.x,
        top: position.y,
        x: springX,
        y: springY,
      }}
      initial={{ opacity: 0, scale: 0.5 }}
      animate={{
        opacity: [0.25, 0.4, 0.25],
        scale: [1, 1.1, 1],
      }}
      transition={{
        opacity: {
          duration: 8 + delay,
          repeat: Infinity,
          ease: 'easeInOut',
          delay: delay * 0.1,
        },
        scale: {
          duration: 10 + delay,
          repeat: Infinity,
          ease: 'easeInOut',
          delay: delay * 0.1,
        },
        initial: { delay: delay * 0.1 },
      }}
    >
      <div
        style={{
          width: size,
          height: size,
          background: color,
          filter: `blur(${blur}px)`,
          borderRadius: '50%',
        }}
      />
    </motion.div>
  );
}

export function NebulaBlobs({
  blobs = defaultBlobs,
  className = '',
}: NebulaBlobsProps) {
  return (
    <div className={`absolute inset-0 overflow-hidden ${className}`}>
      {blobs.map((blob, index) => (
        <NebulaBlob key={index} {...blob} />
      ))}
    </div>
  );
}

export default NebulaBlobs;
