'use client';

import { useRef } from 'react';
import { motion, useInView, useScroll, useTransform } from 'framer-motion';
import { useIsClient } from '@/hooks/useIsClient';

function ParallaxShowcase() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });

  const y1 = useTransform(scrollYProgress, [0, 1], [80, -80]);
  const y2 = useTransform(scrollYProgress, [0, 1], [0, -150]);
  const rotate1 = useTransform(scrollYProgress, [0, 1], [4, -4]);
  const rotate2 = useTransform(scrollYProgress, [0, 1], [-4, 4]);

  return (
    <div ref={containerRef} className="relative h-[450px] sm:h-[500px] md:h-[600px]">
      {/* Main mockup */}
      <motion.div
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[92%] max-w-4xl"
        style={{ y: y2 }}
      >
        <div className="relative rounded-2xl overflow-hidden border border-white/[0.1] backdrop-blur-3xl bg-white/[0.02] shadow-2xl">
          {/* Browser chrome */}
          <div className="flex items-center gap-2 px-4 py-3 border-b border-white/[0.08] bg-white/[0.02]">
            <div className="flex gap-1.5">
              <div className="w-3 h-3 rounded-full bg-red-500/70" />
              <div className="w-3 h-3 rounded-full bg-yellow-500/70" />
              <div className="w-3 h-3 rounded-full bg-green-500/70" />
            </div>
            <div className="flex-1 flex justify-center">
              <div className="px-4 py-1.5 rounded-lg bg-white/[0.02] text-xs text-white/30 flex items-center gap-2">
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
                knowledge-hub.app
              </div>
            </div>
          </div>

          {/* App content mockup */}
          <div className="flex h-[280px] sm:h-[320px] md:h-[400px]">
            {/* Sidebar */}
            <div className="w-14 md:w-52 border-r border-white/[0.08] bg-white/[0.01] p-3 hidden md:block">
              <div className="flex items-center gap-2 mb-5">
                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500" />
                <span className="text-sm font-semibold text-white hidden md:block">My Workspace</span>
              </div>
              <div className="space-y-1">
                {['Quick Notes', 'Projects', 'Research', 'Ideas', 'Archive'].map((item, i) => (
                  <div
                    key={item}
                    className={`flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs ${
                      i === 0 ? 'bg-white/10 text-white' : 'text-white/40 hover:text-white/60'
                    }`}
                  >
                    <div className={`w-1.5 h-1.5 rounded-full ${['bg-purple-400', 'bg-pink-400', 'bg-cyan-400', 'bg-amber-400', 'bg-green-400'][i]}`} />
                    <span className="hidden md:block">{item}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Main content */}
            <div className="flex-1 p-4 md:p-6">
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-pulse" />
                  <span className="text-white font-medium">Untitled</span>
                </div>
                <div className="flex gap-2">
                  <div className="w-7 h-7 rounded-lg bg-white/[0.04]" />
                  <div className="w-7 h-7 rounded-lg bg-white/[0.04]" />
                </div>
              </div>

              <div className="space-y-3">
                <div className="h-7 w-3/4 rounded-lg bg-gradient-to-r from-white/15 to-white/[0.02]" />
                <div className="h-3.5 w-full rounded bg-white/[0.08]" />
                <div className="h-3.5 w-5/6 rounded bg-white/[0.08]" />
                <div className="h-3.5 w-4/6 rounded bg-white/[0.08]" />
                <div className="mt-5 flex gap-2.5">
                  <div className="px-3 py-1 rounded-full bg-purple-500/20 border border-purple-500/20 text-xs text-purple-300">
                    #important
                  </div>
                  <div className="px-3 py-1 rounded-full bg-cyan-500/20 border border-cyan-500/20 text-xs text-cyan-300">
                    #research
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Floating cards */}
      <motion.div
        className="absolute left-[5%] md:left-[10%] top-[15%] w-44 md:w-60"
        style={{ y: y1, rotate: rotate1 }}
      >
        <div className="rounded-xl p-4 border border-white/[0.1] backdrop-blur-xl bg-white/[0.02] shadow-[0_0_30px_rgba(236,72,153,0.15)]">
          <div className="flex items-center gap-2 mb-2.5">
            <div className="w-5 h-5 rounded-full bg-gradient-to-r from-purple-500 to-pink-500" />
            <span className="text-xs text-white/50">Knowledge Graph</span>
          </div>
          <div className="h-20 rounded-lg bg-gradient-to-br from-purple-500/10 to-pink-500/10 border border-white/[0.04] flex items-center justify-center">
            <svg className="w-10 h-10 text-white/20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <circle cx="12" cy="12" r="3" strokeWidth="2" />
              <circle cx="4" cy="6" r="2" strokeWidth="2" />
              <circle cx="20" cy="6" r="2" strokeWidth="2" />
              <circle cx="4" cy="18" r="2" strokeWidth="2" />
              <circle cx="20" cy="18" r="2" strokeWidth="2" />
              <path d="M6 6l4 4M14 10l4-4M6 18l4-4M14 14l4 4" strokeWidth="2" />
            </svg>
          </div>
        </div>
      </motion.div>

      <motion.div
        className="absolute right-[5%] md:right-[10%] top-[20%] w-40 md:w-52"
        style={{ y: y1, rotate: rotate2 }}
      >
        <div className="rounded-xl p-4 border border-white/[0.1] backdrop-blur-xl bg-white/[0.02] shadow-[0_0_30px_rgba(6,182,212,0.15)]">
          <div className="flex items-center gap-2 mb-2.5">
            <div className="w-5 h-5 rounded-full bg-gradient-to-r from-cyan-500 to-blue-500" />
            <span className="text-xs text-white/50">Quick Capture</span>
          </div>
          <div className="space-y-1.5">
            <div className="h-2.5 w-full rounded bg-white/[0.08]" />
            <div className="h-2.5 w-3/4 rounded bg-white/[0.08]" />
            <div className="h-2.5 w-5/6 rounded bg-white/[0.08]" />
          </div>
        </div>
      </motion.div>

      <motion.div
        className="absolute left-[10%] bottom-[15%] w-36 md:w-48"
        style={{ y: useTransform(scrollYProgress, [0, 1], [-40, 40]), rotate: useTransform(scrollYProgress, [0, 1], [-3, 3]) }}
      >
        <div className="rounded-lg p-3 border border-white/[0.1] backdrop-blur-xl bg-gradient-to-br from-amber-500/10 to-orange-500/10 shadow-[0_0_30px_rgba(245,158,11,0.15)]">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full bg-amber-500/40 flex items-center justify-center">
              <span className="text-[8px]">✓</span>
            </div>
            <span className="text-xs text-white/50">Auto-saved</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

// Static showcase for SSR
function StaticShowcase() {
  return (
    <div className="relative h-[450px] sm:h-[500px] md:h-[600px]">
      {/* Main mockup */}
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[92%] max-w-4xl">
        <div className="relative rounded-2xl overflow-hidden border border-white/[0.1] backdrop-blur-3xl bg-white/[0.02] shadow-2xl">
          {/* Browser chrome */}
          <div className="flex items-center gap-2 px-4 py-3 border-b border-white/[0.08] bg-white/[0.02]">
            <div className="flex gap-1.5">
              <div className="w-3 h-3 rounded-full bg-red-500/70" />
              <div className="w-3 h-3 rounded-full bg-yellow-500/70" />
              <div className="w-3 h-3 rounded-full bg-green-500/70" />
            </div>
            <div className="flex-1 flex justify-center">
              <div className="px-4 py-1.5 rounded-lg bg-white/[0.02] text-xs text-white/30 flex items-center gap-2">
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
                knowledge-hub.app
              </div>
            </div>
          </div>

          {/* App content mockup */}
          <div className="flex h-[280px] sm:h-[320px] md:h-[400px]">
            {/* Sidebar */}
            <div className="w-14 md:w-52 border-r border-white/[0.08] bg-white/[0.01] p-3 hidden md:block">
              <div className="flex items-center gap-2 mb-5">
                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500" />
                <span className="text-sm font-semibold text-white hidden md:block">My Workspace</span>
              </div>
              <div className="space-y-1">
                {['Quick Notes', 'Projects', 'Research', 'Ideas', 'Archive'].map((item, i) => (
                  <div
                    key={item}
                    className={`flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs ${
                      i === 0 ? 'bg-white/10 text-white' : 'text-white/40 hover:text-white/60'
                    }`}
                  >
                    <div className={`w-1.5 h-1.5 rounded-full ${['bg-purple-400', 'bg-pink-400', 'bg-cyan-400', 'bg-amber-400', 'bg-green-400'][i]}`} />
                    <span className="hidden md:block">{item}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Main content */}
            <div className="flex-1 p-4 md:p-6">
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-purple-400" />
                  <span className="text-white font-medium">Untitled</span>
                </div>
                <div className="flex gap-2">
                  <div className="w-7 h-7 rounded-lg bg-white/[0.04]" />
                  <div className="w-7 h-7 rounded-lg bg-white/[0.04]" />
                </div>
              </div>

              <div className="space-y-3">
                <div className="h-7 w-3/4 rounded-lg bg-gradient-to-r from-white/15 to-white/[0.02]" />
                <div className="h-3.5 w-full rounded bg-white/[0.08]" />
                <div className="h-3.5 w-5/6 rounded bg-white/[0.08]" />
                <div className="h-3.5 w-4/6 rounded bg-white/[0.08]" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ShowcaseSection() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const isClient = useIsClient();
  const isInView = useInView(sectionRef, { once: true, margin: '-100px' });

  // Static header content for SSR
  const headerContent = (
    <div className="text-center mb-10 sm:mb-12">
      <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold text-white mb-4 tracking-tight leading-tight">
        A Workspace That{' '}
        <span className="bg-gradient-to-r from-purple-400 via-pink-400 to-cyan-400 bg-clip-text text-transparent">
          Adapts to You
        </span>
      </h2>
      <p className="text-sm sm:text-base md:text-lg text-white/40 max-w-xl mx-auto">
        Beautiful, intuitive, and powerful. See how Knowledge Hub transforms your ideas into connected knowledge.
      </p>
    </div>
  );

  return (
    <section
      ref={sectionRef}
      className="relative py-16 sm:py-20 md:py-32 overflow-hidden bg-transparent"
    >
      {/* The background is 100% transparent to allow the global VolcanoLamp background to bleed through smoothly */}

      <div className="relative max-w-7xl mx-auto px-5 sm:px-6">
        {isClient ? (
          <motion.div
            className="text-center mb-10 sm:mb-12"
            initial={{ opacity: 0, y: 40 }}
            animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
            transition={{ duration: 0.8 }}
          >
            <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold text-white mb-4 tracking-tight leading-tight">
              A Workspace That{' '}
              <span className="bg-gradient-to-r from-purple-400 via-pink-400 to-cyan-400 bg-clip-text text-transparent">
                Adapts to You
              </span>
            </h2>
            <p className="text-sm sm:text-base md:text-lg text-white/40 max-w-xl mx-auto">
              Beautiful, intuitive, and powerful. See how Knowledge Hub transforms your ideas into connected knowledge.
            </p>
          </motion.div>
        ) : (
          headerContent
        )}

        {isClient ? <ParallaxShowcase /> : <StaticShowcase />}
      </div>
    </section>
  );
}

export default ShowcaseSection;
