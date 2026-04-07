'use client';

import { motion, Variants } from 'framer-motion';
import { useIsClient } from '@/hooks/useIsClient';

interface KineticTitleProps {
  text: string;
  className?: string;
  gradient?: boolean;
  delay?: number;
}

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.04,
      delayChildren: 0.3,
    },
  },
};

const letterVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 50,
    rotateX: -90,
    filter: 'blur(8px)',
  },
  visible: {
    opacity: 1,
    y: 0,
    rotateX: 0,
    filter: 'blur(0px)',
    transition: {
      type: 'spring',
      damping: 12,
      stiffness: 100,
    },
  },
};

const gradientContainerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.03,
      delayChildren: 0.5,
    },
  },
};

const gradientLetterVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 30,
    scale: 0.8,
    filter: 'blur(10px)',
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    filter: 'blur(0px)',
    transition: {
      type: 'spring',
      damping: 15,
      stiffness: 150,
    },
  },
};

export function KineticTitle({
  text,
  className = '',
  gradient = false,
  delay = 0,
}: KineticTitleProps) {
  const isClient = useIsClient();
  const words = text.split(' ');

  if (!isClient) {
    // Static fallback for SSR
    if (gradient) {
      return (
        <span
          className={`bg-clip-text text-transparent bg-gradient-to-r from-pink-400 via-purple-400 to-cyan-400 ${className}`}
        >
          {text}
        </span>
      );
    }
    return <span className={className}>{text}</span>;
  }

  if (gradient) {
    return (
      <motion.span
        className={`inline-block ${className}`}
        variants={gradientContainerVariants}
        initial="hidden"
        animate="visible"
        style={{ perspective: '1000px' }}
      >
        {text.split('').map((char, index) => (
          <motion.span
            key={index}
            variants={gradientLetterVariants}
            className="inline-block bg-clip-text text-transparent bg-gradient-to-r from-pink-400 via-purple-400 to-cyan-400"
            style={{
              backgroundSize: '200% 100%',
            }}
          >
            {char === ' ' ? '\u00A0' : char}
          </motion.span>
        ))}
      </motion.span>
    );
  }

  return (
    <motion.span
      className={`inline-block ${className}`}
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      style={{ perspective: '1000px' }}
    >
      {words.map((word, wordIndex) => (
        <span key={wordIndex} className="inline-block whitespace-nowrap">
          {word.split('').map((char, charIndex) => (
            <motion.span
              key={charIndex}
              variants={letterVariants}
              className="inline-block"
              style={{ transformOrigin: 'center bottom' }}
            >
              {char}
            </motion.span>
          ))}
          {wordIndex < words.length - 1 && (
            <motion.span variants={letterVariants} className="inline-block">
              &nbsp;
            </motion.span>
          )}
        </span>
      ))}
    </motion.span>
  );
}

export default KineticTitle;
