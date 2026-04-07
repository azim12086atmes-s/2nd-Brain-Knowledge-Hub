'use client';

import { useRef, Suspense } from 'react';
import dynamic from 'next/dynamic';
import { motion, useScroll, useTransform, useInView } from 'framer-motion';
import { Badge } from '@/components/ui/badge';
import { ArrowRight, Zap, Sparkles } from 'lucide-react';
import { MagneticButtonV2 } from '@/components/landing/MagneticButtonV2';

// ═══════════════════════════════════════════════════════════════
// ANIMATED LETTER COMPONENT
// Each letter animates individually with 3D rotation
// ═══════════════════════════════════════════════════════════════

interface AnimatedLetterProps {
  letter: string;
  index: number;
  isGradient?: boolean;
}

function AnimatedLetter({ letter, index, isGradient = false }: AnimatedLetterProps) {
  return (
    <motion.span
      className={`inline-block ${isGradient ? 'gradient-text-shimmer' : 'text-white'}`}
      initial={{ opacity: 0, y: 50, rotateX: -90 }}
      animate={{ opacity: 1, y: 0, rotateX: 0 }}
      transition={{
        duration: 0.5,
        delay: index * 0.03,
        ease: [0.25, 0.1, 0.25, 1],
      }}
      style={{ transformOrigin: 'center bottom' }}
    >
      {letter}
    </motion.span>
  );
}

// ═══════════════════════════════════════════════════════════════
// ANIMATED TITLE
// Splits text into words and letters for stagger animation
// ═══════════════════════════════════════════════════════════════

interface AnimatedTitleProps {
  text: string;
  isGradient?: boolean;
  delayOffset?: number;
}

function AnimatedTitle({ text, isGradient = false, delayOffset = 0 }: AnimatedTitleProps) {
  const words = text.split(' ');
  let letterCount = delayOffset;

  return (
    <span className="inline-flex flex-wrap justify-center gap-x-[0.25em]">
      {words.map((word, wordIndex) => (
        <span key={wordIndex} className="inline-flex">
          {word.split('').map((letter, letterIndex) => {
            const currentOffset = letterCount++;
            return (
              <AnimatedLetter
                key={letterIndex}
                letter={letter}
                index={currentOffset}
                isGradient={isGradient}
              />
            );
          })}
        </span>
      ))}
    </span>
  );
}

// Removed old FloatingElements component as it clashes with the new global VolcanoLamp

// ═══════════════════════════════════════════════════════════════
// TRUST BADGES
// ═══════════════════════════════════════════════════════════════

const trustItems = [
  { emoji: '🔒', label: 'Privacy First' },
  { emoji: '📱', label: 'All Devices' },
  { emoji: '⚡', label: 'Works Offline' },
];

function TrustBadges() {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true });

  return (
    <motion.div
      ref={ref}
      className="flex flex-wrap justify-center gap-3 sm:gap-4"
      initial={{ opacity: 0, y: 20 }}
      animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
      transition={{ duration: 0.6, delay: 1.2 }}
    >
      {trustItems.map((item, index) => (
        <motion.div
          key={item.label}
          className="flex items-center gap-2 px-4 py-2 rounded-full border border-white/10 bg-white/[0.04] hover:bg-white/[0.08] hover:border-white/20 transition-all duration-300"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={isInView ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.9 }}
          transition={{ delay: 1.3 + index * 0.1 }}
          whileHover={{ scale: 1.05, y: -2 }}
        >
          <span className="text-sm">{item.emoji}</span>
          <span className="text-sm font-medium text-white/70">{item.label}</span>
        </motion.div>
      ))}
    </motion.div>
  );
}

// ═══════════════════════════════════════════════════════════════
// SCROLL INDICATOR
// ═══════════════════════════════════════════════════════════════

function ScrollIndicator() {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true });

  return (
    <motion.div
      ref={ref}
      className="absolute bottom-8 left-1/2 -translate-x-1/2"
      initial={{ opacity: 0, y: 20 }}
      animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
      transition={{ duration: 0.6, delay: 1.5 }}
    >
      <motion.div
        className="w-6 h-10 rounded-full border-2 border-white/20 flex justify-center p-2"
        animate={{ opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 2, repeat: Infinity }}
      >
        <motion.div
          className="w-1 h-2 rounded-full bg-white/60"
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
        />
      </motion.div>
    </motion.div>
  );
}

// ═══════════════════════════════════════════════════════════════
// MAIN HERO SECTION
// ═══════════════════════════════════════════════════════════════

export function HeroSectionV2() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  // Parallax effect for content
  const y = useTransform(scrollYProgress, [0, 1], [0, 150]);
  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative min-h-screen flex items-center justify-center overflow-hidden bg-transparent"
    >
      {/* Subtle top fade for navbar integration */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#030014]/40 to-transparent pointer-events-none" />

      {/* Main Content with parallax */}
      <motion.div
        className="relative z-10 text-center px-4 sm:px-6 max-w-5xl mx-auto pt-24 pb-32"
        style={{ y, opacity }}
      >
        {/* Badge */}
        <motion.div
          className="mb-8"
          initial={{ opacity: 0, y: 20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.05 }}
        >
          <Badge
            variant="secondary"
            className="px-5 py-2.5 text-sm font-semibold rounded-full border border-white/15 bg-white/[0.06] hover:bg-white/[0.1] transition-all duration-300 text-white/85"
          >
            <Sparkles className="w-3.5 h-3.5 mr-2 text-amber-400" />
            Free & Open Source
            <span className="mx-2 text-white/25">·</span>
            <span className="text-white/50">v2.0</span>
          </Badge>
        </motion.div>

        {/* Main Title */}
        <div className="mb-6">
          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl xl:text-8xl font-black tracking-[-0.02em] leading-[1.05]">
            <AnimatedTitle text="YOUR SECOND BRAIN," />
          </h1>
          <div className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl xl:text-8xl font-black tracking-[-0.02em] leading-[1.05] mt-1 sm:mt-2">
            <AnimatedTitle text="BEAUTIFULLY ORGANIZED" isGradient delayOffset={22} />
          </div>
        </div>

        {/* Subtitle */}
        <motion.p
          className="text-base sm:text-lg md:text-xl text-white/60 max-w-2xl mx-auto mb-12 sm:mb-14 leading-relaxed font-normal"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.8 }}
        >
          A Notion-like workspace for capturing ideas, building{' '}
          <span className="text-white/90 font-medium">knowledge graphs</span>, and organizing your thoughts.
          <br className="hidden sm:block" />
          <span className="text-white/40">Works offline. Looks stunning. Remains yours.</span>
        </motion.p>

        {/* CTA Buttons */}
        <motion.div
          className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-14 sm:mb-16"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 1 }}
        >
          {/* Primary CTA */}
          <MagneticButtonV2
            className="group relative inline-flex items-center gap-2 px-8 py-4 text-base sm:text-lg font-bold rounded-full transition-all duration-300 bg-gradient-to-br from-purple-500 via-pink-500 to-rose-500 text-white animate-breathe"
            href="/app"
            glowColor="rgba(168, 85, 247, 0.6)"
          >
            <Zap className="w-5 h-5" />
            <span>Launch App</span>
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </MagneticButtonV2>

          {/* Secondary CTA */}
          <MagneticButtonV2
            className="group inline-flex items-center gap-2 px-8 py-4 text-base sm:text-lg font-semibold rounded-full transition-all duration-300 text-white bg-white/[0.05] border border-white/15 hover:bg-white/[0.1] hover:border-white/25"
            href="#features"
            showParticles={false}
          >
            See Features
          </MagneticButtonV2>
        </motion.div>

        {/* Trust Badges */}
        <TrustBadges />
      </motion.div>

      {/* Scroll Indicator */}
      <ScrollIndicator />

      {/* Bottom fade */}
      <div className="absolute bottom-0 left-0 right-0 h-40 pointer-events-none bg-gradient-to-t from-[#030014] to-transparent" />
    </section>
  );
}

export default HeroSectionV2;
