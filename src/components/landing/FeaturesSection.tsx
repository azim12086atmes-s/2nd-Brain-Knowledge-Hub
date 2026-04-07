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
    description: '20+ block types including paragraphs, headings, lists, code blocks, callouts, and embeds.',
    gradientClass: 'bg-gradient-to-br from-pink-500 to-rose-500',
    iconColor: '#ec4899',
    glowColor: 'rgba(236, 72, 153, 0.5)',
  },
  {
    icon: Network,
    title: 'Knowledge Graph',
    description: 'See connections between your ideas with an interactive visual graph that grows with you.',
    gradientClass: 'bg-gradient-to-br from-violet-500 to-purple-500',
    iconColor: '#a855f7',
    glowColor: 'rgba(168, 85, 247, 0.5)',
  },
  {
    icon: Database,
    title: 'Powerful Databases',
    description: 'Create tables, kanban boards, and galleries with custom properties and multiple views.',
    gradientClass: 'bg-gradient-to-br from-cyan-500 to-blue-500',
    iconColor: '#06b6d4',
    glowColor: 'rgba(6, 182, 212, 0.5)',
  },
  {
    icon: Palette,
    title: 'Beautiful Themes',
    description: 'Light mode, dark mode, and custom colors. Make it truly yours with extensive customization.',
    gradientClass: 'bg-gradient-to-br from-amber-500 to-orange-500',
    iconColor: '#f59e0b',
    glowColor: 'rgba(245, 158, 11, 0.5)',
  },
  {
    icon: Layers,
    title: 'Page Hierarchy',
    description: 'Organize with nested pages and folders. Drag and drop to restructure your knowledge base.',
    gradientClass: 'bg-gradient-to-br from-emerald-500 to-teal-500',
    iconColor: '#10b981',
    glowColor: 'rgba(16, 185, 129, 0.5)',
  },
  {
    icon: Smartphone,
    title: 'Mobile First',
    description: 'Native iOS & Android apps plus PWA. Touch-optimized design that works anywhere.',
    gradientClass: 'bg-gradient-to-br from-indigo-500 to-violet-500',
    iconColor: '#6366f1',
    glowColor: 'rgba(99, 102, 241, 0.5)',
  },
];

// Static feature card for SSR
function StaticFeatureCard({ feature }: { feature: Feature }) {
  return (
    <Card className="group relative h-full rounded-2xl overflow-hidden border border-white/[0.06] bg-white/[0.02]">
      <CardContent className="relative p-8">
        <div className={`w-14 h-14 rounded-xl flex items-center justify-center mb-6 shadow-lg ${feature.gradientClass}`}>
          <feature.icon className="w-7 h-7 text-white" />
        </div>
        <h3 className="text-lg sm:text-xl font-bold mb-3 text-white tracking-tight">
          {feature.title}
        </h3>
        <p className="text-sm sm:text-base leading-relaxed text-white/50">
          {feature.description}
        </p>
      </CardContent>
    </Card>
  );
}

// Animated feature card for client
function AnimatedFeatureCard({ feature, index }: { feature: Feature; index: number }) {
  const cardRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(cardRef, { once: true, margin: '-80px' });

  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [10, -10]), { stiffness: 300, damping: 30 });
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-10, 10]), { stiffness: 300, damping: 30 });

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
      <Card className="group relative h-full cursor-pointer transition-all duration-500 rounded-2xl overflow-hidden border border-white/[0.06] bg-white/[0.02] hover:bg-white/[0.05] hover:border-white/[0.12]">
        {/* Glowing border effect on hover */}
        <motion.div
          className="absolute -inset-[1px] rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
          style={{
            background: `linear-gradient(135deg, ${feature.iconColor}90, ${feature.iconColor}40, transparent, ${feature.iconColor}40)`,
            zIndex: -1,
          }}
        />

        {/* Ambient glow */}
        <div
          className="absolute -inset-2 rounded-3xl opacity-0 group-hover:opacity-100 blur-2xl transition-opacity duration-700 pointer-events-none"
          style={{
            background: feature.glowColor,
          }}
        />

        <CardContent className="relative p-8">
          <motion.div
            className={`w-14 h-14 rounded-xl flex items-center justify-center mb-6 shadow-lg ${feature.gradientClass}`}
            whileHover={{ scale: 1.1, rotate: 5 }}
            transition={{ type: 'spring', stiffness: 400, damping: 17 }}
          >
            <feature.icon className="w-7 h-7 text-white" />
          </motion.div>

          <h3 className="text-lg sm:text-xl font-bold mb-3 text-white tracking-tight">
            {feature.title}
          </h3>

          <p className="text-sm sm:text-base leading-relaxed text-white/50">
            {feature.description}
          </p>

          <div
            className="flex items-center gap-2 mt-5 text-sm font-semibold opacity-0 group-hover:opacity-100 transition-opacity duration-300"
            style={{ color: feature.iconColor }}
          >
            <span>Learn more</span>
            <motion.span
              animate={{ x: [0, 4, 0] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            >
              →
            </motion.span>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

export function FeaturesSection() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const isClient = useIsClient();
  const isInView = useInView(sectionRef, { once: true, margin: '-100px' });

  // Static header content for SSR
  const headerContent = (
    <div className="text-center mb-16 sm:mb-20">
      <div className="inline-flex items-center gap-2 mb-6 px-4 py-2 rounded-full border border-white/10 bg-white/[0.04]">
        <Sparkles className="w-4 h-4 text-purple-400" />
        <span className="text-sm font-medium text-white/60">Features</span>
      </div>
      <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold text-white mb-6 tracking-tight leading-tight">
        Everything You Need to{' '}
        <span className="bg-gradient-to-r from-purple-400 via-pink-400 to-cyan-400 bg-clip-text text-transparent">
          Think Better
        </span>
      </h2>
      <p className="text-base sm:text-lg md:text-xl text-white/40 max-w-2xl mx-auto leading-relaxed">
        From quick notes to complex knowledge bases, Knowledge Hub adapts to how you think.
      </p>
    </div>
  );

  return (
    <section
      id="features"
      ref={sectionRef}
      className="relative py-24 sm:py-32 md:py-40 overflow-hidden bg-black"
    >
      {/* Subtle grid pattern */}
      <div
        className="absolute inset-0 opacity-40"
        style={{
          backgroundImage: 'linear-gradient(rgba(255,255,255,0.015) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.015) 1px, transparent 1px)',
          backgroundSize: '80px 80px',
        }}
      />

      {/* Top gradient orb */}
      <div
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse, rgba(168, 85, 247, 0.1) 0%, transparent 70%)',
        }}
      />

      <div className="relative max-w-7xl mx-auto px-5 sm:px-6">
        {/* Section Header */}
        {isClient ? (
          <motion.div
            className="text-center mb-16 sm:mb-20"
            initial={{ opacity: 0, y: 40 }}
            animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
            transition={{ duration: 0.8 }}
          >
            <div className="inline-flex items-center gap-2 mb-6 px-4 py-2 rounded-full border border-white/10 bg-white/[0.04]">
              <Sparkles className="w-4 h-4 text-purple-400" />
              <span className="text-sm font-medium text-white/60">Features</span>
            </div>

            <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold text-white mb-6 tracking-tight leading-tight">
              Everything You Need to{' '}
              <span className="bg-gradient-to-r from-purple-400 via-pink-400 to-cyan-400 bg-clip-text text-transparent">
                Think Better
              </span>
            </h2>

            <p className="text-base sm:text-lg md:text-xl text-white/40 max-w-2xl mx-auto leading-relaxed">
              From quick notes to complex knowledge bases, Knowledge Hub adapts to how you think.
            </p>
          </motion.div>
        ) : (
          headerContent
        )}

        {/* Features Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-7">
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

export default FeaturesSection;
