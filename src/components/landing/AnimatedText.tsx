'use client';

import { motion, Variants } from 'framer-motion';
import { useIsClient } from '@/hooks/useIsClient';

interface AnimatedTextProps {
  text: string;
  className?: string;
  variant?: 'letter' | 'word' | 'line';
  delay?: number;
  gradient?: boolean;
}

// Animation variants for staggered text
const letterContainerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.03,
      delayChildren: 0.2,
    },
  },
};

const letterVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 50,
    rotateX: -90,
    filter: 'blur(10px)',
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

const wordContainerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.3,
    },
  },
};

const wordVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 30,
    filter: 'blur(8px)',
  },
  visible: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: {
      duration: 0.6,
      ease: [0.25, 0.1, 0.25, 1],
    },
  },
};

// Gradient text with shimmer effect
function GradientText({ 
  text, 
  className = '' 
}: { 
  text: string; 
  className?: string;
}) {
  return (
    <motion.span className={`relative inline-block ${className}`}>
      <motion.span
        className="bg-clip-text text-transparent bg-gradient-to-r from-pink-500 via-purple-500 to-cyan-500 bg-[length:200%_100%]"
        animate={{
          backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'],
        }}
        transition={{
          duration: 4,
          repeat: Infinity,
          ease: 'linear',
        }}
      >
        {text}
      </motion.span>
    </motion.span>
  );
}

export function AnimatedText({
  text,
  className = '',
  variant = 'word',
  delay = 0,
  gradient = false,
}: AnimatedTextProps) {
  const isClient = useIsClient();

  // SSR fallback
  if (!isClient) {
    if (gradient) {
      return (
        <span className={`bg-clip-text text-transparent bg-gradient-to-r from-pink-500 via-purple-500 to-cyan-500 ${className}`}>
          {text}
        </span>
      );
    }
    return <span className={className}>{text}</span>;
  }

  // Gradient text without letter animation
  if (gradient) {
    return <GradientText text={text} className={className} />;
  }

  // Letter by letter animation
  if (variant === 'letter') {
    return (
      <motion.span
        className={`inline-block ${className}`}
        variants={letterContainerVariants}
        initial="hidden"
        animate="visible"
        style={{ perspective: '1000px' }}
      >
        {text.split('').map((char, index) => (
          <motion.span
            key={index}
            variants={letterVariants}
            className="inline-block"
            style={{ transformOrigin: 'center bottom' }}
          >
            {char === ' ' ? '\u00A0' : char}
          </motion.span>
        ))}
      </motion.span>
    );
  }

  // Word by word animation
  const words = text.split(' ');
  return (
    <motion.span
      className={`inline-block ${className}`}
      variants={wordContainerVariants}
      initial="hidden"
      animate="visible"
    >
      {words.map((word, index) => (
        <motion.span
          key={index}
          variants={wordVariants}
          className="inline-block"
        >
          {word}
          {index < words.length - 1 && '\u00A0'}
        </motion.span>
      ))}
    </motion.span>
  );
}

// Typing animation effect
interface TypingTextProps {
  text: string;
  className?: string;
  speed?: number;
  delay?: number;
}

export function TypingText({ 
  text, 
  className = '', 
  speed = 50,
  delay = 0 
}: TypingTextProps) {
  const isClient = useIsClient();
  const [displayedText, setDisplayedText] = useState('');
  const [started, setStarted] = useState(false);

  useEffect(() => {
    if (!isClient) return;
    
    const startTimeout = setTimeout(() => setStarted(true), delay);
    return () => clearTimeout(startTimeout);
  }, [isClient, delay]);

  useEffect(() => {
    if (!isClient || !started) return;
    
    let index = 0;
    const interval = setInterval(() => {
      if (index < text.length) {
        setDisplayedText(text.slice(0, index + 1));
        index++;
      } else {
        clearInterval(interval);
      }
    }, speed);

    return () => clearInterval(interval);
  }, [isClient, started, text, speed]);

  if (!isClient) {
    return <span className={className}>{text}</span>;
  }

  return (
    <span className={className}>
      {displayedText}
      <motion.span
        animate={{ opacity: [1, 0] }}
        transition={{ duration: 0.5, repeat: Infinity }}
        className="inline-block w-[3px] h-[1em] bg-current ml-1 align-middle"
      />
    </span>
  );
}

export default AnimatedText;
