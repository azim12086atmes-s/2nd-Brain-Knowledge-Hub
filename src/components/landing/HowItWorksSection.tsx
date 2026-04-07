'use client';

import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { Layers, Network, MousePointer } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { useIsClient } from '@/hooks/useIsClient';

const steps = [
  {
    icon: MousePointer,
    title: 'Create Your Space',
    description: 'Start with a blank canvas or choose from templates designed for different workflows.',
    gradientClass: 'bg-gradient-to-br from-purple-500 to-pink-500',
    color: '#a855f7',
  },
  {
    icon: Layers,
    title: 'Add Your Content',
    description: 'Write notes, embed media, create databases, and build your personal knowledge base.',
    gradientClass: 'bg-gradient-to-br from-pink-500 to-amber-500',
    color: '#ec4899',
  },
  {
    icon: Network,
    title: 'Connect Ideas',
    description: 'Link related concepts and watch your knowledge graph grow organically.',
    gradientClass: 'bg-gradient-to-br from-amber-500 to-cyan-500',
    color: '#06b6d4',
  },
];

function AnimatedStepCard({ step, index }: { step: typeof steps[0]; index: number }) {
  const cardRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(cardRef, { once: true, margin: '-80px' });

  return (
    <motion.div
      ref={cardRef}
      initial={{ opacity: 0, y: 40 }}
      animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
      transition={{ duration: 0.7, delay: index * 0.15, ease: [0.25, 0.1, 0.25, 1] }}
      className="relative group"
    >
      <div className="relative rounded-2xl p-8 sm:p-10 cursor-pointer transition-all duration-500 hover:scale-[1.02] border border-white/[0.06] bg-white/[0.02] hover:bg-white/[0.04] hover:border-white/[0.12]">
        {/* Glow effect */}
        <div
          className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 blur-2xl transition-opacity duration-500 pointer-events-none"
          style={{
            background: `radial-gradient(circle at center, ${step.color}20, transparent 70%)`,
          }}
        />

        <div className="relative">
          {/* Step number */}
          <div className="absolute -top-2 -left-2 w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold bg-black border border-white/[0.15] text-white/40">
            {index + 1}
          </div>

          <motion.div
            className={`w-14 h-14 rounded-xl flex items-center justify-center mb-6 shadow-lg ${step.gradientClass}`}
            whileHover={{ scale: 1.1, rotate: 5 }}
            transition={{ type: 'spring', stiffness: 400, damping: 17 }}
          >
            <step.icon className="w-7 h-7 text-white" />
          </motion.div>

          <h3 className="text-lg sm:text-xl font-bold mb-3 text-white tracking-tight">
            {step.title}
          </h3>
          <p className="text-sm sm:text-base leading-relaxed text-white/50">
            {step.description}
          </p>
        </div>
      </div>
    </motion.div>
  );
}

function StaticStepCard({ step, index }: { step: typeof steps[0]; index: number }) {
  return (
    <div className="relative group h-full">
      <Card className="relative h-full overflow-hidden p-8 sm:p-10 border-white/[0.1] backdrop-blur-xl bg-white/[0.02]">
        <div className="absolute -top-2 -left-2 w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold bg-black border border-white/[0.15] text-white/40">
          {index + 1}
        </div>

        <div className={`w-14 h-14 rounded-xl flex items-center justify-center mb-6 shadow-lg ${step.gradientClass}`}>
          <step.icon className="w-7 h-7 text-white" />
        </div>

        <h3 className="text-lg sm:text-xl font-bold mb-3 text-white tracking-tight">
          {step.title}
        </h3>
        <p className="text-sm sm:text-base leading-relaxed text-white/50">
          {step.description}
        </p>
      </Card>
    </div>
  );
}

export function HowItWorksSection() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const isClient = useIsClient();
  const isInView = useInView(sectionRef, { once: true, margin: '-100px' });

  // Static header for SSR
  const headerContent = (
    <div className="text-center mb-14 sm:mb-16">
      <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold text-white mb-4 sm:mb-5 tracking-tight leading-tight">
        Simple to{' '}
        <span className="bg-gradient-to-r from-purple-400 via-pink-400 to-cyan-400 bg-clip-text text-transparent">
          Get Started
        </span>
      </h2>
      <p className="text-sm sm:text-base md:text-lg text-white/40 max-w-lg mx-auto leading-relaxed">
        Three steps to transform how you capture and connect knowledge.
      </p>
    </div>
  );

  return (
    <section
      id="how-it-works"
      ref={sectionRef}
      className="relative py-24 sm:py-32 overflow-hidden bg-transparent"
    >
      {/* Top gradient */}
      <div className="absolute top-0 left-0 right-0 h-px pointer-events-none bg-gradient-to-r from-transparent via-white/[0.08] to-transparent" />

      {/* Background orbs */}
      <div
        className="absolute bottom-0 right-0 w-[350px] h-[350px] rounded-full pointer-events-none blur-[80px]"
        style={{
          background: 'radial-gradient(circle, rgba(236, 72, 153, 0.12) 0%, transparent 70%)',
          transform: 'translate(30%, 30%)',
        }}
      />

      <div className="relative max-w-5xl mx-auto px-5 sm:px-6">
        {/* Header */}
        {isClient ? (
          <motion.div
            className="text-center mb-14 sm:mb-16"
            initial={{ opacity: 0, y: 40 }}
            animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
            transition={{ duration: 0.8 }}
          >
            <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold text-white mb-4 sm:mb-5 tracking-tight leading-tight">
              Simple to{' '}
              <span className="bg-gradient-to-r from-purple-400 via-pink-400 to-cyan-400 bg-clip-text text-transparent">
                Get Started
              </span>
            </h2>
            <p className="text-sm sm:text-base md:text-lg text-white/40 max-w-lg mx-auto leading-relaxed">
              Three steps to transform how you capture and connect knowledge.
            </p>
          </motion.div>
        ) : (
          headerContent
        )}

        {/* Steps */}
        <div className="grid md:grid-cols-3 gap-6 md:gap-8">
          {steps.map((step, index) => {
            if (isClient) {
              return <AnimatedStepCard key={step.title} step={step} index={index} />;
            }
            return <StaticStepCard key={step.title} step={step} index={index} />;
          })}
        </div>
      </div>
    </section>
  );
}

export default HowItWorksSection;
