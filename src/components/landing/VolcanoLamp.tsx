'use client';

import { motion } from 'framer-motion';
import { useMemo } from 'react';

export function VolcanoLamp() {
  // Ultra-vivid, pure neon hex colors for maximum brightness
  const neonColors = [
    '#FF0055', // Neon Pink
    '#00FF66', // Neon Green
    '#00E5FF', // Neon Cyan
    '#FF3300', // Neon Orange
    '#FFE600', // Neon Yellow
    '#9D00FF', // Neon Purple
    '#FF00FF', // Magenta
    '#2979FF', // Electric Blue
  ];

  // We are dynamically imported with ssr: false, so we can generate unique blobs safely.
  // Generate 80 blobs spread evenly down the document to create depth without making it feel empty or overwhelming.
  const blobs = useMemo(() => {
    return Array.from({ length: 80 }).map((_, i) => {
      const color = neonColors[i % neonColors.length];
      
      // 5 Huge anchor blobs scattered throughout. Then distributed large, medium, small.
      let sizeLevel: 'huge' | 'large' | 'medium' | 'small' = 'small';
      if (i % 16 === 0) sizeLevel = 'huge'; // Exactly 5 huge blobs (0, 16, 32, 48, 64) out of 80
      else if (i % 5 === 0) sizeLevel = 'large';
      else if (i % 2 === 0) sizeLevel = 'medium';

      let sizeNum;
      if (sizeLevel === 'huge') sizeNum = Math.random() * 15 + 30;      // 30rem to 45rem (Massive)
      else if (sizeLevel === 'large') sizeNum = Math.random() * 5 + 15; // 15rem to 20rem
      else if (sizeLevel === 'medium') sizeNum = Math.random() * 5 + 8; // 8rem to 13rem
      else sizeNum = Math.random() * 4 + 2;                             // 2rem to 6rem
      
      const size = `${sizeNum}rem`;

      // Spread them vertically from 0% to 100% of the long absolute container
      const topPct = (i / 80) * 100 + (Math.random() * 6 - 3);
      const leftPct = Math.random() * 100;
      
      // Floating offset ranges (they float around locally rather than traversing the whole document)
      const xOffset1 = Math.random() * 20 - 10;
      const xOffset2 = Math.random() * 30 - 15;
      const yOffset1 = Math.random() * 20 - 10;
      const yOffset2 = Math.random() * 30 - 15;

      return {
        color,
        size,
        top: `${topPct}%`,
        left: `${leftPct}%`,
        sizeLevel,
        xMoves: [`0vw`, `${xOffset1}vw`, `${xOffset2}vw`, `0vw`],
        yMoves: [`0vh`, `${yOffset1}vh`, `${yOffset2}vh`, `0vh`],
        duration: Math.random() * 20 + 20, // 20-40 seconds
        delay: Math.random() * -20, // Random start
      };
    });
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-[1]">
      {/* Main container with heavy additive blending */}
      <div className="absolute inset-0 mix-blend-screen">
        {blobs.map((blob, i) => (
          <motion.div
            key={i}
            className="absolute rounded-full"
            style={{
              width: blob.size,
              height: blob.size,
              top: blob.top,
              left: blob.left,
              // Inner glowing core radiating out to the neon color
              background: `radial-gradient(circle at 40% 40%, rgba(255,255,255,0.6) 0%, ${blob.color} 40%, transparent 80%)`,
              opacity: blob.sizeLevel === 'huge' ? 0.2 : blob.sizeLevel === 'large' ? 0.3 : blob.sizeLevel === 'medium' ? 0.4 : 0.5,
              filter: blob.sizeLevel === 'huge' ? 'blur(100px)' : blob.sizeLevel === 'large' ? 'blur(80px)' : blob.sizeLevel === 'medium' ? 'blur(50px)' : 'blur(20px)',
              transform: 'translate(-50%, -50%)'
            }}
            animate={{
              x: blob.xMoves,
              y: blob.yMoves,
              scale: [1, 1.25, 0.85, 1.15, 1],
              rotate: [0, 90, 180, 270, 360],
              borderRadius: [
                '40% 60% 70% 30% / 40% 50% 60% 50%',
                '60% 40% 30% 70% / 60% 30% 70% 40%',
                '50% 50% 20% 80% / 25% 80% 20% 75%',
                '40% 60% 70% 30% / 40% 50% 60% 50%',
              ],
            }}
            transition={{
              duration: blob.duration,
              repeat: Infinity,
              ease: "linear",
              delay: blob.delay
            }}
          />
        ))}
      </div>
    </div>
  );
}

export default VolcanoLamp;
