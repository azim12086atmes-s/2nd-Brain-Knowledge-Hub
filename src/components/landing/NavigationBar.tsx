'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence, useScroll, useMotionValueEvent } from 'framer-motion';
import { Sparkles, Menu, X } from 'lucide-react';
import { MagneticWrapper } from './MagneticButton';

const navLinks = [
  { label: 'Features', href: '#features' },
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'Testimonials', href: '#testimonials' },
];

interface NavLinkProps {
  href: string;
  label: string;
  onClick: (e: React.MouseEvent<HTMLAnchorElement>) => void;
}

function MagneticNavLink({ href, label, onClick }: NavLinkProps) {
  return (
    <MagneticWrapper magneticStrength={0.2} scaleOnHover={1.05}>
      <a
        href={href}
        onClick={onClick}
        className="relative px-4 py-2 text-sm font-medium text-white/70 hover:text-white transition-colors duration-300 group"
      >
        {label}
        <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-0 h-0.5 bg-gradient-to-r from-purple-500 to-pink-500 group-hover:w-full transition-all duration-300" />
      </a>
    </MagneticWrapper>
  );
}

function AnimatedNavigationBar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isHidden, setIsHidden] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { scrollY } = useScroll();
  const lastScrollY = useState(0)[0];
  const lastScrollYRef = useState({ current: 0 })[0];

  useMotionValueEvent(scrollY, 'change', (latest) => {
    const previous = lastScrollYRef.current;
    lastScrollYRef.current = latest;

    // Add background when scrolled
    setIsScrolled(latest > 50);

    // Hide on scroll down, show on scroll up
    if (latest > previous && latest > 200) {
      setIsHidden(true);
    } else {
      setIsHidden(false);
    }
  });

  const scrollToSection = useCallback((e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    const element = document.querySelector(href);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
    setIsMobileMenuOpen(false);
  }, []);

  return (
    <>
      <motion.nav
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          isScrolled
            ? 'bg-black/80 backdrop-blur-xl border-b border-white/[0.08]'
            : 'bg-transparent'
        }`}
        initial={{ y: -100 }}
        animate={{ y: isHidden ? -100 : 0 }}
        transition={{ duration: 0.3, ease: 'easeInOut' }}
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-6">
          <div className="flex items-center justify-between h-16 md:h-20">
            {/* Logo */}
            <MagneticWrapper magneticStrength={0.15} scaleOnHover={1.02}>
              <a
                href="/"
                className="flex items-center gap-3 group"
              >
                <div className="w-10 h-10 rounded-xl flex items-center justify-center shadow-lg bg-gradient-to-br from-purple-500 to-pink-500 group-hover:shadow-[0_0_30px_rgba(168,85,247,0.5)] transition-shadow duration-300">
                  <span className="text-white font-bold text-lg">K</span>
                </div>
                <span className="text-white font-bold text-lg hidden sm:block">
                  Knowledge Hub
                </span>
              </a>
            </MagneticWrapper>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center gap-1">
              {navLinks.map((link) => (
                <MagneticNavLink
                  key={link.href}
                  href={link.href}
                  label={link.label}
                  onClick={(e) => scrollToSection(e, link.href)}
                />
              ))}
            </div>

            {/* CTA Button */}
            <div className="hidden md:flex items-center gap-4">
              <MagneticWrapper magneticStrength={0.2} scaleOnHover={1.05}>
                <a
                  href="/app"
                  className="relative group inline-flex items-center gap-2 px-5 py-2.5 rounded-full font-semibold text-sm transition-all duration-300 bg-gradient-to-r from-purple-500 to-pink-500 text-white hover:shadow-[0_0_30px_rgba(168,85,247,0.4)]"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Launch App</span>
                </a>
              </MagneticWrapper>
            </div>

            {/* Mobile Menu Toggle */}
            <button
              className="md:hidden p-2 text-white/70 hover:text-white transition-colors"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </motion.nav>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            className="fixed inset-0 z-40 md:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {/* Backdrop */}
            <div
              className="absolute inset-0 bg-black/90 backdrop-blur-xl"
              onClick={() => setIsMobileMenuOpen(false)}
            />

            {/* Menu Content */}
            <motion.div
              className="relative h-full flex flex-col items-center justify-center gap-8 pt-20"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ delay: 0.1 }}
            >
              {navLinks.map((link, index) => (
                <motion.a
                  key={link.href}
                  href={link.href}
                  onClick={(e) => scrollToSection(e, link.href)}
                  className="text-2xl font-semibold text-white/80 hover:text-white transition-colors"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 + index * 0.1 }}
                >
                  {link.label}
                </motion.a>
              ))}

              <motion.a
                href="/app"
                className="mt-4 inline-flex items-center gap-2 px-8 py-4 rounded-full font-bold text-lg bg-gradient-to-r from-purple-500 to-pink-500 text-white"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
              >
                <Sparkles className="w-5 h-5" />
                <span>Launch App</span>
              </motion.a>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export function NavigationBar() {
  return <AnimatedNavigationBar />;
}

export default NavigationBar;
