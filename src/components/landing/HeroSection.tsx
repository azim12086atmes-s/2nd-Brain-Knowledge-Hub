'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Badge } from '@/components/ui/badge';
import { ArrowRight, Sparkles, Zap, Shield, CloudOff, Smartphone, LucideIcon } from 'lucide-react';
import { MagneticButton } from '@/components/landing/MagneticButton';
import { useIsClient } from '@/hooks/useIsClient';
import { useMemo, useEffect, useState } from 'react';

// ═══════════════════════════════════════════════════════════════
// ANIMATED TITLE - Letter by letter with gradient shimmer
// ═══════════════════════════════════════════════════════════════

function AnimatedTitle({ text, isGradient = false, delay = 0 }: { text: string; isGradient?: boolean; delay?: number }) {
  const isClient = useIsClient();
  const words = text.split(' ');

  // During SSR, render static title
  if (!isClient) {
    return (
      <span className="inline-block">
        {words.map((word, wordIndex) => (
          <span key={wordIndex} className="inline-block whitespace-nowrap">
            <span className={isGradient ? 'gradient-text-shimmer' : 'text-white'}>
              {word}
            </span>
            {wordIndex < words.length - 1 && '\u00A0'}
          </span>
        ))}
      </span>
    );
  }

  // On client, render animated title
  return (
    <span className="inline-block">
      {words.map((word, wordIndex) => (
        <motion.span
          key={wordIndex}
          className="inline-block whitespace-nowrap"
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.8,
            delay: delay + wordIndex * 0.12,
            ease: [0.25, 0.1, 0.25, 1],
          }}
        >
          {word.split('').map((char, charIndex) => (
            <motion.span
              key={charIndex}
              className={`inline-block ${isGradient ? 'gradient-text-shimmer' : 'text-white'}`}
              initial={{ opacity: 0, y: 30, rotateX: -90 }}
              animate={{ opacity: 1, y: 0, rotateX: 0 }}
              transition={{
                duration: 0.5,
                delay: delay + wordIndex * 0.12 + charIndex * 0.025,
                ease: [0.25, 0.1, 0.25, 1],
              }}
            >
              {char}
            </motion.span>
          ))}
          {wordIndex < words.length - 1 && '\u00A0'}
        </motion.span>
      ))}
    </span>
  );
}

// ═══════════════════════════════════════════════════════════════
// TRUST BADGES - Clean and minimal
// ═══════════════════════════════════════════════════════════════

const trustItems: { icon: LucideIcon; label: string; color: string }[] = [
  { icon: Shield, label: 'Privacy First', color: '#a855f7' },
  { icon: CloudOff, label: 'Works Offline', color: '#ec4899' },
  { icon: Smartphone, label: 'All Devices', color: '#06b6d4' },
];

function TrustBadges() {
  const isClient = useIsClient();

  // During SSR, render static badges
  if (!isClient) {
    return (
      <div className="flex flex-wrap justify-center gap-3 sm:gap-4">
        {trustItems.map(({ icon: Icon, label, color }) => (
          <div
            key={label}
            className="flex items-center gap-2 px-4 py-2.5 rounded-full border border-white/10 bg-white/[0.04]"
          >
            <Icon className="w-4 h-4" style={{ color }} />
            <span className="text-sm font-medium text-white/60">{label}</span>
          </div>
        ))}
      </div>
    );
  }

  // On client, render animated badges
  return (
    <motion.div
      className="flex flex-wrap justify-center gap-3 sm:gap-4"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay: 1.0 }}
    >
      {trustItems.map(({ icon: Icon, label, color }, index) => (
        <motion.div
          key={label}
          className="flex items-center gap-2 px-4 py-2.5 rounded-full border border-white/10 bg-white/[0.04] hover:bg-white/[0.08] hover:border-white/20 transition-all duration-300 cursor-default"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 1.1 + index * 0.1 }}
          whileHover={{ scale: 1.05, y: -2 }}
        >
          <Icon className="w-4 h-4" style={{ color }} />
          <span className="text-sm font-medium text-white/60">{label}</span>
        </motion.div>
      ))}
    </motion.div>
  );
}

// ═══════════════════════════════════════════════════════════════
// FLOATING ORBS - Subtle gradient background (Client only)
// ═══════════════════════════════════════════════════════════════

function FloatingOrbs() {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {/* Top-left gradient orb */}
      <motion.div
        className="absolute -left-20 top-20 w-[400px] h-[400px] rounded-full"
        style={{
          background: 'radial-gradient(circle, rgba(168, 85, 247, 0.15) 0%, transparent 70%)',
          filter: 'blur(60px)',
        }}
        animate={{
          x: [0, 30, 0],
          y: [0, 20, 0],
          scale: [1, 1.1, 1],
        }}
        transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}
      />
      {/* Top-right gradient orb */}
      <motion.div
        className="absolute -right-20 top-40 w-[350px] h-[350px] rounded-full"
        style={{
          background: 'radial-gradient(circle, rgba(236, 72, 153, 0.12) 0%, transparent 70%)',
          filter: 'blur(60px)',
        }}
        animate={{
          x: [0, -25, 0],
          y: [0, 30, 0],
          scale: [1, 1.15, 1],
        }}
        transition={{ duration: 15, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
      />
      {/* Bottom gradient orb */}
      <motion.div
        className="absolute left-1/3 bottom-0 w-[300px] h-[300px] rounded-full"
        style={{
          background: 'radial-gradient(circle, rgba(6, 182, 212, 0.1) 0%, transparent 70%)',
          filter: 'blur(50px)',
        }}
        animate={{
          x: [0, 20, 0],
          y: [0, -25, 0],
          scale: [1, 1.08, 1],
        }}
        transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut', delay: 4 }}
      />
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// GRID BACKGROUND - Subtle depth (Static, no hydration issues)
// ═══════════════════════════════════════════════════════════════

function GridBackground() {
  return (
    <div
      className="absolute inset-0 pointer-events-none"
      style={{
        backgroundImage: 'linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)',
        backgroundSize: '80px 80px',
        maskImage: 'radial-gradient(ellipse 70% 50% at 50% 40%, black 20%, transparent 100%)',
        WebkitMaskImage: 'radial-gradient(ellipse 70% 50% at 50% 40%, black 20%, transparent 100%)',
      }}
    />
  );
}

// ═══════════════════════════════════════════════════════════════
// PARTICLE FIELD - Client only with seeded random for consistency
// ═══════════════════════════════════════════════════════════════

function ParticleField() {
  // Use useMemo with empty deps to generate particles once on mount
  const particles = useMemo(() => 
    Array.from({ length: 20 }, (_, i) => ({
      id: i,
      // Use index-based pseudo-random for consistency
      x: ((i * 73) % 100),
      y: ((i * 137) % 100),
      size: ((i * 17) % 3) + 1,
      duration: ((i * 23) % 20) + 15,
      delay: ((i * 31) % 5),
    }))
  , []);

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {particles.map((particle) => (
        <motion.div
          key={particle.id}
          className="absolute rounded-full bg-white/20"
          style={{
            left: `${particle.x}%`,
            top: `${particle.y}%`,
            width: particle.size,
            height: particle.size,
          }}
          animate={{
            y: [0, -30, 0],
            opacity: [0.2, 0.4, 0.2],
          }}
          transition={{
            duration: particle.duration,
            repeat: Infinity,
            delay: particle.delay,
            ease: 'easeInOut',
          }}
        />
      ))}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// MAIN HERO SECTION
// ═══════════════════════════════════════════════════════════════

export function HeroSection() {
  const isClient = useIsClient();

  // Static badge content for SSR
  const badgeContent = (
    <Badge
      variant="secondary"
      className="px-5 py-2.5 text-sm font-semibold rounded-full border border-white/10 bg-white/[0.05] hover:bg-white/[0.08] transition-all duration-300 text-white/80"
    >
      <Sparkles className="w-3.5 h-3.5 mr-2 text-amber-400" />
      Free &amp; Open Source
      <span className="mx-2 text-white/20">·</span>
      <span className="text-white/40">v2.0</span>
    </Badge>
  );

  // Static subtitle for SSR
  const subtitleContent = (
    <p className="text-base sm:text-lg md:text-xl text-white/50 max-w-2xl mx-auto mb-12 sm:mb-14 leading-relaxed">
      A Notion-like workspace for capturing ideas, building{' '}
      <span className="text-white/80 font-medium">knowledge graphs</span>, and organizing your thoughts.
      <br className="hidden sm:block" />
      <span className="text-white/35">Works offline. Looks stunning. Remains yours.</span>
    </p>
  );

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-black">
      {/* Background layers - only render dynamic ones on client */}
      {isClient && <FloatingOrbs />}
      <GridBackground />
      {isClient && <ParticleField />}

      {/* Radial vignette */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse 100% 80% at 50% 50%, transparent 0%, rgba(0,0,0,0.4) 100%)',
        }}
      />

      {/* Main Content */}
      <div className="relative z-10 text-center px-4 sm:px-6 max-w-5xl mx-auto pt-24 pb-32">
        {/* Badge */}
        {isClient ? (
          <motion.div
            className="mb-8"
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.05 }}
          >
            {badgeContent}
          </motion.div>
        ) : (
          <div className="mb-8">{badgeContent}</div>
        )}

        {/* Main Title - Properly scaled typography */}
        <div className="mb-8">
          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl xl:text-8xl font-extrabold tracking-[-0.02em] leading-[1.1]">
            <AnimatedTitle text="YOUR SECOND BRAIN," delay={0.1} />
          </h1>
          <div className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl xl:text-8xl font-extrabold tracking-[-0.02em] leading-[1.1] mt-2 sm:mt-3">
            <AnimatedTitle text="BEAUTIFULLY ORGANIZED" isGradient delay={0.3} />
          </div>
        </div>

        {/* Subtitle */}
        {isClient ? (
          <motion.p
            className="text-base sm:text-lg md:text-xl text-white/50 max-w-2xl mx-auto mb-12 sm:mb-14 leading-relaxed"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.7 }}
          >
            A Notion-like workspace for capturing ideas, building{' '}
            <span className="text-white/80 font-medium">knowledge graphs</span>, and organizing your thoughts.
            <br className="hidden sm:block" />
            <span className="text-white/35">Works offline. Looks stunning. Remains yours.</span>
          </motion.p>
        ) : (
          subtitleContent
        )}

        {/* CTA Buttons */}
        {isClient ? (
          <motion.div
            className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-14 sm:mb-16"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.85 }}
          >
            {/* Primary CTA */}
            <MagneticButton
              className="group relative inline-flex items-center gap-2 px-8 py-4 text-base sm:text-lg font-bold rounded-full transition-all duration-300 bg-gradient-to-br from-purple-500 via-pink-500 to-rose-500 text-white hover:shadow-[0_0_40px_rgba(168,85,247,0.4)]"
              href="/app"
            >
              <Zap className="w-5 h-5" />
              <span>Launch App</span>
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </MagneticButton>

            {/* Secondary CTA */}
            <MagneticButton
              className="group inline-flex items-center gap-2 px-8 py-4 text-base sm:text-lg font-semibold rounded-full transition-all duration-300 text-white bg-white/[0.05] border border-white/10 hover:bg-white/[0.1] hover:border-white/20"
              href="#features"
            >
              See Features
            </MagneticButton>
          </motion.div>
        ) : (
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-14 sm:mb-16">
            {/* Static Primary CTA for SSR */}
            <a
              href="/app"
              className="group relative inline-flex items-center gap-2 px-8 py-4 text-base sm:text-lg font-bold rounded-full transition-all duration-300 bg-gradient-to-br from-purple-500 via-pink-500 to-rose-500 text-white hover:shadow-[0_0_40px_rgba(168,85,247,0.4)]"
            >
              <Zap className="w-5 h-5" />
              <span>Launch App</span>
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </a>
            {/* Static Secondary CTA for SSR */}
            <a
              href="#features"
              className="group inline-flex items-center gap-2 px-8 py-4 text-base sm:text-lg font-semibold rounded-full transition-all duration-300 text-white bg-white/[0.05] border border-white/10 hover:bg-white/[0.1] hover:border-white/20"
            >
              See Features
            </a>
          </div>
        )}

        {/* Trust Badges */}
        <TrustBadges />
      </div>

      {/* Bottom fade */}
      <div className="absolute bottom-0 left-0 right-0 h-40 pointer-events-none bg-gradient-to-t from-black to-transparent" />
    </section>
  );
}

export default HeroSection;
