'use client';

import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { ArrowRight, Zap, Globe, Lock } from 'lucide-react';
import { useIsClient } from '@/hooks/useIsClient';
import { MagneticButton } from '@/components/landing/MagneticButton';


export function CTASection() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const isClient = useIsClient();
  const isInView = useInView(sectionRef, { once: true, margin: '-100px' });

  // Static content for SSR
  const content = (
    <>
      <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-extrabold text-white mb-6 sm:mb-8 tracking-tight leading-tight">
        Ready to{' '}
        <span className="bg-gradient-to-r from-purple-400 via-pink-400 to-cyan-400 bg-clip-text text-transparent">
          Transform
        </span>
        {' '}Your Thinking?
      </h2>

      <p className="text-base sm:text-lg md:text-xl text-white/40 max-w-xl mx-auto mb-10 sm:mb-14 leading-relaxed">
        Join thousands who've already discovered a better way to capture, connect, and grow their knowledge.
      </p>

      {/* CTA Button - Static for SSR */}
      <a
        href="/app"
        className="group relative inline-flex items-center gap-2 sm:gap-3 px-8 py-4 sm:px-10 sm:py-5 md:px-12 md:py-6 rounded-full font-bold text-base sm:text-lg md:text-xl shadow-2xl transition-all duration-300 bg-gradient-to-br from-purple-500 via-pink-500 to-rose-500 text-white hover:shadow-[0_0_50px_rgba(168,85,247,0.4)]"
      >
        <Zap className="w-5 h-5 sm:w-6 sm:h-6" />
        <span>Launch App Now</span>
        <ArrowRight className="w-5 h-5 sm:w-6 sm:h-6 group-hover:translate-x-1 transition-transform" />
      </a>

      {/* Platform badges */}
      <div className="flex items-center justify-center flex-wrap gap-4 sm:gap-6 md:gap-8 mt-10 sm:mt-12 text-xs sm:text-sm font-medium text-white/30">
        <span className="flex items-center gap-1.5">
          <Globe className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          Web
        </span>
        <span className="flex items-center gap-1.5">
          <Lock className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          Offline First
        </span>
        <span className="flex items-center gap-1.5">
          <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4" viewBox="0 0 24 24" fill="currentColor">
            <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/>
          </svg>
          iOS/Android
        </span>
      </div>
    </>
  );

  return (
    <section
      ref={sectionRef}
      className="relative py-20 sm:py-28 md:py-40 overflow-hidden bg-transparent"
    >
      {/* Top divider */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.08] to-transparent" />

      <div className="relative max-w-4xl mx-auto px-5 sm:px-6 text-center">
        {isClient ? (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 50 }}
            transition={{ duration: 0.8, ease: [0.25, 0.1, 0.25, 1] }}
          >
            <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-extrabold text-white mb-6 sm:mb-8 tracking-tight leading-tight">
              Ready to{' '}
              <span className="bg-gradient-to-r from-purple-400 via-pink-400 to-cyan-400 bg-clip-text text-transparent">
                Transform
              </span>
              {' '}Your Thinking?
            </h2>

            <p className="text-base sm:text-lg md:text-xl text-white/40 max-w-xl mx-auto mb-10 sm:mb-14 leading-relaxed">
              Join thousands who've already discovered a better way to capture, connect, and grow their knowledge.
            </p>

            {/* CTA Button */}
            <MagneticButton
              className="group relative inline-flex items-center gap-2 sm:gap-3 px-8 py-4 sm:px-10 sm:py-5 md:px-12 md:py-6 rounded-full font-bold text-base sm:text-lg md:text-xl shadow-2xl transition-all duration-300 bg-gradient-to-br from-purple-500 via-pink-500 to-rose-500 text-white hover:shadow-[0_0_50px_rgba(168,85,247,0.4)]"
              href="/app"
            >
              <Zap className="w-5 h-5 sm:w-6 sm:h-6" />
              <span>Launch App Now</span>
              <ArrowRight className="w-5 h-5 sm:w-6 sm:h-6 group-hover:translate-x-1 transition-transform" />
            </MagneticButton>

            {/* Platform badges */}
            <div className="flex items-center justify-center flex-wrap gap-4 sm:gap-6 md:gap-8 mt-10 sm:mt-12 text-xs sm:text-sm font-medium text-white/30">
              <span className="flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                Web
              </span>
              <span className="flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                Offline First
              </span>
              <span className="flex items-center gap-1.5">
                <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/>
                </svg>
                iOS/Android
              </span>
            </div>
          </motion.div>
        ) : (
          content
        )}
      </div>

      {/* Bottom fade for footer transition */}
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#030014] to-transparent pointer-events-none" />
    </section>
  );
}

export default CTASection;
