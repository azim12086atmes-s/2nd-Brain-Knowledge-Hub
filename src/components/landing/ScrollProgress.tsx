'use client';

import { useEffect, useState } from 'react';
import { motion, useSpring } from 'framer-motion';
import { ClientOnly } from './MotionWrapper';

function AnimatedScrollProgress() {
  const [scrollProgress, setScrollProgress] = useState(0);

  const scaleX = useSpring(scrollProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001,
  });

  useEffect(() => {
    const handleScroll = () => {
      const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = scrollHeight > 0 ? window.scrollY / scrollHeight : 0;
      setScrollProgress(progress);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <motion.div
      className="fixed top-0 left-0 right-0 h-[3px] origin-left z-[100]"
      style={{
        scaleX,
        background: 'linear-gradient(90deg, #a855f7, #ec4899, #06b6d4)',
      }}
    />
  );
}

export function ScrollProgress() {
  return (
    <ClientOnly>
      <AnimatedScrollProgress />
    </ClientOnly>
  );
}

export default ScrollProgress;
