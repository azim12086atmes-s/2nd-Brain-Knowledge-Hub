'use client';

import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { TestimonialsSlider } from './TestimonialsSlider';
import { useIsClient } from '@/hooks/useIsClient';

export function TestimonialsSection() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const isClient = useIsClient();
  const isInView = useInView(sectionRef, { once: true, margin: '-100px' });

  // Static header for SSR
  const headerContent = (
    <div className="text-center mb-12 sm:mb-14">
      <div className="inline-flex items-center gap-2 mb-5 px-4 py-2 rounded-full border border-white/10 bg-white/[0.04]">
        <span className="text-xs sm:text-sm font-medium text-white/50">Loved by thousands</span>
      </div>

      <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold text-white mb-4 sm:mb-5 tracking-tight leading-tight">
        What Our{' '}
        <span className="bg-gradient-to-r from-purple-400 via-pink-400 to-cyan-400 bg-clip-text text-transparent">
          Users Say
        </span>
      </h2>

      <p className="text-sm sm:text-base md:text-lg text-white/40 max-w-lg mx-auto leading-relaxed">
        Join a community of thinkers, creators, and innovators.
      </p>
    </div>
  );

  // Static slider placeholder for SSR
  const staticSlider = (
    <div className="text-center py-10">
      <div className="inline-block p-8 rounded-2xl border border-white/[0.06] bg-white/[0.02]">
        <p className="text-white/50 text-sm">Loading testimonials...</p>
      </div>
    </div>
  );

  return (
    <section
      id="testimonials"
      ref={sectionRef}
      className="relative py-24 sm:py-32 overflow-hidden bg-transparent"
    >
      {/* The background is 100% transparent to allow the global VolcanoLamp background to bleed through smoothly */}

      {/* Top divider */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.08] to-transparent" />

      <div className="relative max-w-5xl mx-auto px-5 sm:px-6">
        {/* Header */}
        {isClient ? (
          <motion.div
            className="text-center mb-12 sm:mb-14"
            initial={{ opacity: 0, y: 40 }}
            animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
            transition={{ duration: 0.8 }}
          >
            <div className="inline-flex items-center gap-2 mb-5 px-4 py-2 rounded-full border border-white/10 bg-white/[0.04]">
              <span className="text-xs sm:text-sm font-medium text-white/50">Loved by thousands</span>
            </div>

            <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold text-white mb-4 sm:mb-5 tracking-tight leading-tight">
              What Our{' '}
              <span className="bg-gradient-to-r from-purple-400 via-pink-400 to-cyan-400 bg-clip-text text-transparent">
                Users Say
              </span>
            </h2>

            <p className="text-sm sm:text-base md:text-lg text-white/40 max-w-lg mx-auto leading-relaxed">
              Join a community of thinkers, creators, and innovators.
            </p>
          </motion.div>
        ) : (
          headerContent
        )}

        {/* Slider */}
        {isClient ? (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            <TestimonialsSlider />
          </motion.div>
        ) : (
          staticSlider
        )}
      </div>
    </section>
  );
}

export default TestimonialsSection;
