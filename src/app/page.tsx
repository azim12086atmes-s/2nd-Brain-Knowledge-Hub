'use client';

import { HeroSectionV2 } from '@/components/landing/HeroSectionV2';
import { ShowcaseSection } from '@/components/landing/ShowcaseSection';
import { FeaturesSectionV2 } from '@/components/landing/FeaturesSectionV2';
import { HowItWorksSection } from '@/components/landing/HowItWorksSection';
import { StatsSection } from '@/components/landing/StatsSection';
import { TestimonialsSection } from '@/components/landing/TestimonialsSection';
import { CTASection } from '@/components/landing/CTASection';
import { FooterSection } from '@/components/landing/FooterSection';
import { NavigationBar } from '@/components/landing/NavigationBar';
import { EnhancedCursor } from '@/components/landing/EnhancedCursor';
import { CometScrollProgress } from '@/components/landing/CometScrollProgress';
import { VolcanoLamp } from '@/components/landing/VolcanoLamp';
import { CosmicBackground } from '@/components/landing/CosmicBackground';
import { ClientOnly } from '@/components/landing/MotionWrapper';

export default function LandingPage() {
  return (
    <main className="relative bg-black min-h-screen flex flex-col">
      {/* Client-Only interactive layers wrapped safely to prevent Turbopack Suspense issues */}
      <ClientOnly>
        {/* Custom Cursor - desktop only, client-side */}
        <EnhancedCursor />

        {/* Comet Scroll Progress Bar - client-side */}
        <CometScrollProgress />

        {/* Absolute Cosmic Background with highest priority background coverage */}
        <CosmicBackground />

        {/* Global Lava Lamp Background spanning full document height */}
        <VolcanoLamp />

        {/* Navigation Bar */}
        <NavigationBar />
      </ClientOnly>
      
      <div className="relative z-10 flex-1">
        {/* Hero - V2 with letter animations and magnetic buttons */}
        <HeroSectionV2 />
        <div className="relative w-full">
          <div className="relative z-10">
            {/* Showcase - App mockup with parallax floating cards */}
            <ShowcaseSection />

            {/* Features - V2 with 3D tilt effects */}
            <FeaturesSectionV2 />

            {/* How It Works - 3 step process with animated cards */}
            <HowItWorksSection />

            {/* Stats - Animated number counters */}
            <StatsSection />

            {/* Testimonials - User reviews slider with auto-advance */}
            <TestimonialsSection />

            {/* CTA - Final call to action with animated orbs */}
            <CTASection />
          </div>
        </div>
      </div>

      {/* Footer - sticky to bottom */}
      <FooterSection />
    </main>
  );
}
