'use client';

import { useRef, useEffect, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { useIsClient } from '@/hooks/useIsClient';

const stats = [
  { value: 20, suffix: '+', label: 'Block Types', color: '#a855f7' },
  { value: 100, suffix: '%', label: 'Free Forever', color: '#ec4899' },
  { value: '∞', suffix: '', label: 'Pages', color: '#06b6d4' },
  { value: 0, suffix: '', label: 'Cost', color: '#f59e0b', prefix: true },
];

function AnimatedCounter({
  value,
  suffix = '',
  color,
  prefix = false
}: {
  value: number | string;
  suffix?: string;
  color: string;
  prefix?: boolean;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true });
  const [displayValue, setDisplayValue] = useState(value);

  useEffect(() => {
    if (typeof value !== 'number' || !isInView) return;
    if (value === 0) return;

    const duration = 2000;
    let animationId: number;
    const startTime = Date.now();

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easeOut = 1 - Math.pow(1 - progress, 4);
      setDisplayValue(Math.floor(value * easeOut));

      if (progress < 1) {
        animationId = requestAnimationFrame(animate);
      }
    };

    animationId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationId);
  }, [value, isInView]);

  return (
    <span ref={ref} className="tabular-nums" style={{ color }}>
      {prefix && '$'}{displayValue}{suffix}
    </span>
  );
}

function AnimatedStatCard({ stat, index }: { stat: typeof stats[0]; index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 40, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.7, delay: index * 0.12, ease: [0.25, 0.1, 0.25, 1] }}
      whileHover={{ scale: 1.03, y: -4 }}
      className="relative group text-center p-6 sm:p-8 md:p-10 rounded-2xl border border-white/[0.06] bg-white/[0.02]"
    >
      {/* Glow effect on hover */}
      <div
        className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 blur-2xl transition-opacity duration-500 pointer-events-none"
        style={{
          background: `radial-gradient(circle at center, ${stat.color}20, transparent 70%)`,
        }}
      />

      <div className="relative">
        <div className="text-4xl sm:text-5xl md:text-6xl font-extrabold mb-2 tabular-nums tracking-tight">
          <AnimatedCounter
            value={stat.value}
            suffix={stat.suffix}
            color={stat.color}
            prefix={stat.prefix}
          />
        </div>
        <div className="text-xs sm:text-sm font-medium uppercase tracking-[0.12em] text-white/40">
          {stat.label}
        </div>
      </div>
    </motion.div>
  );
}

function StaticStatCard({ stat }: { stat: typeof stats[0] }) {
  return (
    <div className="relative p-6 sm:p-8 rounded-3xl border border-white/[0.1] backdrop-blur-xl bg-white/[0.02] flex flex-col items-center justify-center text-center overflow-hidden group">
      <div className="text-4xl sm:text-5xl md:text-6xl font-extrabold mb-2 tabular-nums tracking-tight" style={{ color: stat.color }}>
        {stat.prefix && '$'}{stat.value}{stat.suffix}
      </div>
      <div className="text-xs sm:text-sm font-medium uppercase tracking-[0.12em] text-white/40">
        {stat.label}
      </div>
    </div>
  );
}

export function StatsSection() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const isClient = useIsClient();

  return (
    <section
      ref={sectionRef}
      className="relative py-20 sm:py-24 overflow-hidden bg-transparent"
    >
      {/* The background is 100% transparent to allow the global VolcanoLamp background to bleed through smoothly */}

      {/* Top divider line */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.08] to-transparent" />

      <div className="relative max-w-5xl mx-auto px-5 sm:px-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 md:gap-7">
          {stats.map((stat, index) => {
            if (isClient) {
              return <AnimatedStatCard key={stat.label} stat={stat} index={index} />;
            }
            return <StaticStatCard key={stat.label} stat={stat} />;
          })}
        </div>
      </div>
    </section>
  );
}

export default StatsSection;
