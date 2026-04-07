'use client';

import { useRef, useCallback } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import { useIsClient } from '@/hooks/useIsClient';

interface MagneticButtonProps {
  children: React.ReactNode;
  className?: string;
  href?: string;
  onClick?: () => void;
  magneticStrength?: number;
}

function AnimatedMagneticButton({
  children,
  className = '',
  href,
  onClick,
  magneticStrength = 0.35,
}: MagneticButtonProps) {
  const ref = useRef<HTMLAnchorElement | HTMLButtonElement>(null);

  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const springConfig = { damping: 15, stiffness: 150 };
  const xSpring = useSpring(x, springConfig);
  const ySpring = useSpring(y, springConfig);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    x.set((e.clientX - centerX) * magneticStrength);
    y.set((e.clientY - centerY) * magneticStrength);
  }, [magneticStrength, x, y]);

  const handleMouseLeave = useCallback(() => {
    x.set(0);
    y.set(0);
  }, [x, y]);

  // Shared motion props
  const motionProps = {
    ref: ref as React.RefObject<HTMLAnchorElement>,
    style: { x: xSpring, y: ySpring },
    className,
    onMouseMove: handleMouseMove,
    onMouseLeave: handleMouseLeave,
    whileHover: { scale: 1.03 },
    whileTap: { scale: 0.98 },
    transition: { type: 'spring', stiffness: 400, damping: 17 } as const,
  };

  if (href) {
    return (
      <motion.a href={href} {...motionProps}>
        {children}
      </motion.a>
    );
  }

  return (
    <motion.button onClick={onClick} {...motionProps}>
      {children}
    </motion.button>
  );
}

export function MagneticButton(props: MagneticButtonProps) {
  const isClient = useIsClient();

  if (!isClient) {
    const { children, className, href, onClick } = props;
    if (href) {
      return (
        <a href={href} className={className}>
          {children}
        </a>
      );
    }
    return (
      <button onClick={onClick} className={className}>
        {children}
      </button>
    );
  }

  return <AnimatedMagneticButton {...props} />;
}

// Magnetic wrapper for other elements
interface MagneticWrapperProps {
  children: React.ReactNode;
  className?: string;
  magneticStrength?: number;
  scaleOnHover?: number;
}

function AnimatedMagneticWrapper({
  children,
  className = '',
  magneticStrength = 0.3,
  scaleOnHover = 1.02,
}: MagneticWrapperProps) {
  const ref = useRef<HTMLDivElement>(null);

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const scale = useMotionValue(1);

  const springConfig = { damping: 20, stiffness: 200 };
  const xSpring = useSpring(x, springConfig);
  const ySpring = useSpring(y, springConfig);
  const scaleSpring = useSpring(scale, { damping: 20, stiffness: 300 });

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    x.set((e.clientX - centerX) * magneticStrength);
    y.set((e.clientY - centerY) * magneticStrength);
    scale.set(scaleOnHover);
  }, [magneticStrength, scaleOnHover, x, y, scale]);

  const handleMouseLeave = useCallback(() => {
    x.set(0);
    y.set(0);
    scale.set(1);
  }, [x, y, scale]);

  return (
    <motion.div
      ref={ref}
      style={{ x: xSpring, y: ySpring, scale: scaleSpring }}
      className={className}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {children}
    </motion.div>
  );
}

export function MagneticWrapper(props: MagneticWrapperProps) {
  const isClient = useIsClient();

  if (!isClient) {
    return (
      <div className={props.className}>
        {props.children}
      </div>
    );
  }

  return <AnimatedMagneticWrapper {...props} />;
}

export default MagneticButton;
