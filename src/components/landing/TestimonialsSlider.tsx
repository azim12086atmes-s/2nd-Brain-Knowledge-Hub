'use client';

import { useRef, useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Quote, Star } from 'lucide-react';
import { useIsClient } from '@/hooks/useIsClient';

const testimonials = [
  {
    id: 1,
    name: 'Sarah Chen',
    role: 'Product Designer at Figma',
    avatar: 'SC',
    content: 'Knowledge Hub has completely transformed how I organize my design research. The knowledge graph feature is absolutely brilliant for connecting ideas.',
    rating: 5,
    gradient: 'linear-gradient(135deg, #a855f7, #ec4899)',
  },
  {
    id: 2,
    name: 'Alex Rivera',
    role: 'Software Engineer at Vercel',
    avatar: 'AR',
    content: 'Finally, a note-taking app that respects privacy and works offline. The block editor is incredibly powerful yet intuitive.',
    rating: 5,
    gradient: 'linear-gradient(135deg, #06b6d4, #3b82f6)',
  },
  {
    id: 3,
    name: 'Maya Johnson',
    role: 'Author & Researcher',
    avatar: 'MJ',
    content: 'I\'ve tried every note app out there. Knowledge Hub is the only one that truly understands how creatives think and work.',
    rating: 5,
    gradient: 'linear-gradient(135deg, #f59e0b, #ef4444)',
  },
  {
    id: 4,
    name: 'David Park',
    role: 'Startup Founder',
    avatar: 'DP',
    content: 'Our entire team uses Knowledge Hub for documentation and knowledge management. The collaboration features are seamless.',
    rating: 5,
    gradient: 'linear-gradient(135deg, #10b981, #14b8a6)',
  },
  {
    id: 5,
    name: 'Emma Wilson',
    role: 'PhD Student',
    avatar: 'EW',
    content: 'The bidirectional linking and graph view have revolutionized my research process. I can see connections I never noticed before.',
    rating: 5,
    gradient: 'linear-gradient(135deg, #8b5cf6, #a855f7)',
  },
];

function TestimonialCard({ testimonial, isActive }: { testimonial: typeof testimonials[0]; isActive: boolean }) {
  return (
    <motion.div
      className={`absolute inset-0 flex items-center justify-center px-4 ${isActive ? 'z-10' : 'z-0'}`}
      initial={{ opacity: 0, scale: 0.9, x: 100 }}
      animate={{
        opacity: isActive ? 1 : 0,
        scale: isActive ? 1 : 0.9,
        x: isActive ? 0 : 100,
      }}
      exit={{ opacity: 0, scale: 0.9, x: -100 }}
      transition={{ duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
    >
      <div className="relative w-full max-w-2xl">
        {/* Quote icon */}
        <div className="absolute -top-6 -left-2 z-10 opacity-20 pointer-events-none">
          <Quote className="w-16 h-16 text-white" />
        </div>

        <div className="relative rounded-3xl p-8 sm:p-10 backdrop-blur-xl border border-white/[0.08] bg-white/[0.03]">
          {/* Rating */}
          <div className="flex gap-1 mb-6">
            {Array.from({ length: testimonial.rating }).map((_, i) => (
              <Star key={i} className="w-5 h-5 fill-amber-400 text-amber-400" />
            ))}
          </div>

          {/* Content */}
          <p className="text-lg sm:text-xl md:text-2xl text-white/90 leading-relaxed mb-8 font-light">
            "{testimonial.content}"
          </p>

          {/* Author */}
          <div className="flex items-center gap-4">
            <div
              className="w-14 h-14 rounded-full flex items-center justify-center text-white font-bold text-lg shadow-lg"
              style={{ background: testimonial.gradient }}
            >
              {testimonial.avatar}
            </div>
            <div>
              <div className="text-white font-semibold text-lg">{testimonial.name}</div>
              <div className="text-white/50 text-sm">{testimonial.role}</div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function AnimatedTestimonialsSlider() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const slideRef = useRef<HTMLDivElement>(null);

  // Auto-advance
  useEffect(() => {
    if (isPaused) return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % testimonials.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [isPaused]);

  const goToNext = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % testimonials.length);
  }, []);

  const goToPrev = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  }, []);

  return (
    <div
      className="relative w-full"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Main carousel */}
      <div
        ref={slideRef}
        className="relative h-[400px] sm:h-[350px] overflow-hidden"
      >
        <AnimatePresence mode="popLayout">
          {testimonials.map((testimonial, index) => (
            <TestimonialCard
              key={testimonial.id}
              testimonial={testimonial}
              isActive={index === currentIndex}
            />
          ))}
        </AnimatePresence>
      </div>

      {/* Navigation arrows */}
      <button
        onClick={goToPrev}
        className="absolute left-0 top-1/2 -translate-y-1/2 z-20 p-3 rounded-full bg-white/10 hover:bg-white/20 border border-white/10 transition-all duration-300 hover:scale-110 group"
      >
        <ChevronLeft className="w-5 h-5 text-white/70 group-hover:text-white transition-colors" />
      </button>
      <button
        onClick={goToNext}
        className="absolute right-0 top-1/2 -translate-y-1/2 z-20 p-3 rounded-full bg-white/10 hover:bg-white/20 border border-white/10 transition-all duration-300 hover:scale-110 group"
      >
        <ChevronRight className="w-5 h-5 text-white/70 group-hover:text-white transition-colors" />
      </button>

      {/* Dots indicator */}
      <div className="flex justify-center gap-2 mt-8">
        {testimonials.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentIndex(index)}
            className={`transition-all duration-300 rounded-full ${index === currentIndex
                ? 'w-8 h-2 bg-gradient-to-r from-purple-500 to-pink-500'
                : 'w-2 h-2 bg-white/30 hover:bg-white/50'
              }`}
          />
        ))}
      </div>
    </div>
  );
}

function StaticTestimonialsSlider() {
  const testimonial = testimonials[0];

  return (
    <div className="relative w-full max-w-2xl mx-auto">
      <div className="rounded-3xl p-8 sm:p-10 border border-white/[0.08] bg-white/[0.03]">
        <div className="flex gap-1 mb-6">
          {Array.from({ length: testimonial.rating }).map((_, i) => (
            <Star key={i} className="w-5 h-5 fill-amber-400 text-amber-400" />
          ))}
        </div>
        <p className="text-lg sm:text-xl text-white/90 leading-relaxed mb-8">
          "{testimonial.content}"
        </p>
        <div className="flex items-center gap-4">
          <div
            className="w-14 h-14 rounded-full flex items-center justify-center text-white font-bold text-lg"
            style={{ background: testimonial.gradient }}
          >
            {testimonial.avatar}
          </div>
          <div>
            <div className="text-white font-semibold">{testimonial.name}</div>
            <div className="text-white/50 text-sm">{testimonial.role}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function TestimonialsSlider() {
  const isClient = useIsClient();

  if (!isClient) {
    return <StaticTestimonialsSlider />;
  }

  return <AnimatedTestimonialsSlider />;
}

export default TestimonialsSlider;
