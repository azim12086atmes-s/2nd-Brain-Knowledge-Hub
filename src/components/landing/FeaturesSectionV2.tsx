'use client';

import { useRef } from 'react';
import { motion, useInView, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import {
  FileText,
  Network,
  Database,
  Palette,
  Layers,
  Smartphone,
  Sparkles,
  LucideIcon,
} from 'lucide-react';
import { useIsClient } from '@/hooks/useIsClient';

interface Feature {
  icon: LucideIcon;
  title: string;
  description: string;
  gradientClass: string;
  iconColor: string;
  glowColor: string;
}

const features: Feature[] = [
  {
    icon: FileText,
    title: 'Rich Block Editor',
    description: '20+ block types including paragraphs, headings, lists, code blocks, callouts, embeds, and more.',
    gradientClass: 'bg-gradient-to-br from-pink-500 to-rose-500',
    iconColor: '#ec4899',
    glowColor: 'rgba(236, 72, 153, 0.4)',
  },
  {
    icon: Network,
    title: 'Knowledge Graph',
    description: 'See connections between your ideas with an interactive, visual knowledge graph that grows with you.',
    gradientClass: 'bg-gradient-to-br from-purple-500 to-violet-500',
    iconColor: '#a855f7',
    glowColor: 'rgba(168, 85, 247, 0.4)',
  },
  {
    icon: Database,
    title: 'Powerful Databases',
    description: 'Create tables, kanban boards, lists, and galleries with custom properties and multiple views.',
    gradientClass: 'bg-gradient-to-br from-blue-500 to-cyan-500',
    iconColor: '#3b82f6',
    glowColor: 'rgba(59, 130, 246, 0.4)',
  },
  {
    icon: Palette,
    title: 'Beautiful Themes',
    description: 'Light mode, dark mode, and custom colors. Make it truly yours with extensive customization.',
    gradientClass: 'bg-gradient-to-br from-amber-500 to-red-500',
    iconColor: '#f59e0b',
    glowColor: 'rgba(245, 158, 11, 0.4)',
  },
  {
    icon: Layers,
    title: 'Page Hierarchy',
    description: 'Organize with nested pages and folders. Drag and drop to restructure your knowledge base.',
    gradientClass: 'bg-gradient-to-br from-emerald-500 to-teal-500',
    iconColor: '#10b981',
    glowColor: 'rgba(16, 185, 129, 0.4)',
  },
  {
    icon: Smartphone,
    title: 'Mobile First',
    description: 'Native iOS & Android apps plus PWA. Touch-optimized design that works anywhere.',
    gradientClass: 'bg-gradient-to-br from-violet-500 to-blue-500',
    iconColor: '#8b5cf6',
    glowColor: 'rgba(139, 92, 246, 0.4)',
  },
];

function AnimatedFeatureCard({ feature, index }: { feature: Feature; index: number }) {
  const cardRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(cardRef, { once: true, margin: '-80px' });

  const x = useMotionValue(0);
  const y = useMotionValue(0);

  // Spring config for smooth tilt
  const springConfig = { stiffness: 300, damping: 30 };
  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [15, -15]), springConfig);
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-15, 15]), springConfig);

  // Glare effect position
  const glareX = useTransform(x, [-0.5, 0.5], ['200%', '-200%']);
  const glareY = useTransform(y, [-0.5, 0.5], ['200%', '-200%']);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    x.set((e.clientX - centerX) / rect.width);
    y.set((e.clientY - centerY) / rect.height);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={cardRef}
      initial={{ opacity: 0, y: 50 }}
      animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 50 }}
      transition={{ duration: 0.7, delay: index * 0.1, ease: [0.25, 0.1, 0.25, 1] }}
      style={{
        rotateX,
        rotateY,
        transformPerspective: 1000,
      }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="transform-gpu"
    >
      <Card className="group relative h-full cursor-pointer transition-all duration-500 rounded-2xl overflow-hidden border border-white/[0.1] backdrop-blur-xl bg-white/[0.02] hover:bg-white/[0.05] hover:border-white/[0.2]">
        {/* Animated gradient border */}
        <motion.div
          className="absolute -inset-[1px] rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
          style={{
            background: `linear-gradient(135deg, ${feature.iconColor}CC, transparent 40%, transparent 60%, ${feature.iconColor}66)`,
            backgroundSize: '200% 200%',
          }}
          animate={{
            backgroundPosition: ['0% 0%', '100% 100%', '0% 0%'],
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: 'linear',
          }}
        />

        {/* Glare effect */}
        <motion.div
          className="absolute inset-0 rounded-2xl pointer-events-none opacity-0 group-hover:opacity-30 transition-opacity duration-300"
          style={{
            background: 'radial-gradient(circle at center, rgba(255,255,255,0.3) 0%, transparent 60%)',
            left: glareX,
            top: glareY,
            width: 100,
            height: 100,
            transform: 'translate(-50%, -50%)',
          }}
        />

        {/* Ambient glow */}
        <motion.div
          className="absolute -inset-2 rounded-3xl opacity-0 group-hover:opacity-100 blur-2xl transition-opacity duration-700 pointer-events-none"
          style={{
            background: feature.glowColor,
          }}
        />

        <CardContent className="relative p-8">
          {/* Icon container with hover animation */}
          <motion.div
            className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-7 shadow-lg ${feature.gradientClass}`}
            whileHover={{ scale: 1.1, rotate: 5, y: -2 }}
            transition={{ type: 'spring', stiffness: 400, damping: 17 }}
          >
            <feature.icon className="w-8 h-8 text-white" />
          </motion.div>

          <h3 className="text-xl font-bold mb-4 text-white tracking-tight">
            {feature.title}
          </h3>

          <p className="text-base leading-relaxed text-white/60">
            {feature.description}
          </p>

          {/* Learn more link with animated arrow */}
          <motion.div
            className="flex items-center gap-2 mt-6 text-sm font-semibold opacity-0 group-hover:opacity-100 transition-opacity duration-300"
            style={{ color: feature.iconColor }}
          >
            <span>Learn more</span>
            <motion.span
              animate={{ x: [0, 5, 0] }}
              transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
            >
              →
            </motion.span>
          </motion.div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

function StaticFeatureCard({ feature }: { feature: Feature }) {
  return (
    <Card className="group relative h-full cursor-pointer transition-all duration-500 rounded-2xl overflow-hidden border border-white/[0.1] backdrop-blur-xl bg-white/[0.02]">
      <CardContent className="relative p-8">
        <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-7 shadow-lg ${feature.gradientClass}`}>
          <feature.icon className="w-8 h-8 text-white" />
        </div>

        <h3 className="text-xl font-bold mb-4 text-white tracking-tight">
          {feature.title}
        </h3>

        <p className="text-base leading-relaxed text-white/60">
          {feature.description}
        </p>
      </CardContent>
    </Card>
  );
}

export function FeaturesSectionV2() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const isClient = useIsClient();
  const isInView = useInView(sectionRef, { once: true, margin: '-100px' });

  return (
    <section
      id="features"
      ref={sectionRef}
      className="relative py-32 md:py-40 overflow-hidden bg-transparent"
    >
      {/* Subtle grid pattern */}
      <div
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage: 'linear-gradient(rgba(255,255,255,0.015) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.015) 1px, transparent 1px)',
          backgroundSize: '60px 60px',
        }}
      />

      {/* Top gradient orb */}
      <motion.div
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] pointer-events-none"
        initial={{ opacity: 0 }}
        animate={isInView ? { opacity: 0.5 } : { opacity: 0 }}
        transition={{ duration: 1 }}
        style={{
          background: 'radial-gradient(ellipse, rgba(168, 85, 247, 0.15) 0%, transparent 70%)',
        }}
      />

      {/* Bottom gradient orb */}
      <motion.div
        className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] pointer-events-none"
        initial={{ opacity: 0 }}
        animate={isInView ? { opacity: 0.5 } : { opacity: 0 }}
        transition={{ duration: 1, delay: 0.2 }}
        style={{
          background: 'radial-gradient(ellipse, rgba(236, 72, 153, 0.1) 0%, transparent 70%)',
        }}
      />

      <div className="relative max-w-7xl mx-auto px-5 sm:px-6">
        {/* Section Header */}
        <motion.div
          className="text-center mb-20"
          initial={{ opacity: 0, y: 40 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
          transition={{ duration: 0.7 }}
        >
          <motion.div 
            className="inline-flex items-center gap-2 mb-8 px-5 py-3 rounded-full border border-white/15 bg-white/[0.06] backdrop-blur-sm"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={isInView ? { scale: 1, opacity: 1 } : { scale: 0.9, opacity: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <Sparkles className="w-4 h-4 text-purple-400" />
            <span className="text-sm font-semibold text-white/70">Features</span>
          </motion.div>

          <h2 className="text-4xl sm:text-5xl md:text-6xl font-black text-white mb-7 tracking-tight">
            Everything You Need to{' '}
            <span className="gradient-text-shimmer">Think Better</span>
          </h2>

          <p className="text-lg sm:text-xl text-white/50 max-w-2xl mx-auto leading-relaxed">
            From quick notes to complex knowledge bases, Knowledge Hub adapts to how you think — not the other way around.
          </p>
        </motion.div>

        {/* Features Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-7 md:gap-8">
          {features.map((feature, index) => {
            if (isClient) {
              return <AnimatedFeatureCard key={feature.title} feature={feature} index={index} />;
            }
            return <StaticFeatureCard key={feature.title} feature={feature} />;
          })}
        </div>
      </div>
    </section>
  );
}

export default FeaturesSectionV2;
