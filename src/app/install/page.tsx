'use client';

import { HeroSection } from '@/components/landing/HeroSection';
import { FeaturesSection } from '@/components/landing/FeaturesSection';
import { HowItWorksSection } from '@/components/landing/HowItWorksSection';
import { StatsSection } from '@/components/landing/StatsSection';
import { CTASection } from '@/components/landing/CTASection';
import { FooterSection } from '@/components/landing/FooterSection';
import { CustomCursor } from '@/components/landing/CustomCursor';
import { ScrollProgress } from '@/components/landing/ScrollProgress';

export default function InstallPage() {
  return (
    <main className="relative bg-black min-h-screen flex flex-col">
      {/* Custom Cursor - Only on client and non-touch devices */}
      <CustomCursor />

      {/* Scroll Progress Bar */}
      <ScrollProgress />

      {/* Landing Sections - Each section handles its own spacing */}
      <div className="flex-1 flex flex-col">
        <HeroSection />
        <FeaturesSection />
        <HowItWorksSection />
        <StatsSection />
        <CTASection />
      </div>

      {/* Footer - pushed to bottom with mt-auto */}
      <FooterSection />
    </main>
  );
}
