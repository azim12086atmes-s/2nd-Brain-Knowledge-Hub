'use client';

import { motion } from 'framer-motion';
import { Heart, Github, Twitter } from 'lucide-react';
import { useIsClient } from '@/hooks/useIsClient';

function AnimatedHeart() {
  return (
    <motion.div
      animate={{ scale: [1, 1.3, 1] }}
      transition={{ duration: 1.2, repeat: Infinity }}
    >
      <Heart className="w-4 h-4 fill-current text-pink-400" />
    </motion.div>
  );
}

export function FooterSection() {
  const isClient = useIsClient();
  const year = new Date().getFullYear();

  return (
    <footer
      className="relative py-16 border-t border-white/[0.08] bg-transparent z-10"
    >
      {/* Top gradient */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-purple-500/30 to-transparent" />

      <div className="max-w-6xl mx-auto px-5 sm:px-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-8">
          {/* Logo / Brand */}
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center shadow-lg bg-gradient-to-br from-purple-500 to-pink-500">
              <span className="text-white font-bold text-lg">K</span>
            </div>
            <div>
              <span className="text-white font-bold text-lg">Knowledge Hub</span>
              <p className="text-xs text-white/40 mt-0.5">Your Second Brain</p>
            </div>
          </div>

          {/* Made with love */}
          <div className="flex items-center gap-2 text-sm text-white/40">
            <span>Made with</span>
            {isClient ? <AnimatedHeart /> : <Heart className="w-4 h-4 fill-current text-pink-400" />}
            <span>for thinkers everywhere</span>
          </div>

          {/* Social Links */}
          <div className="flex items-center gap-5">
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-white/40 hover:text-white transition-colors p-2 rounded-lg hover:bg-white/10"
            >
              <Github className="w-5 h-5" />
            </a>
            <a
              href="https://twitter.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-white/40 hover:text-white transition-colors p-2 rounded-lg hover:bg-white/10"
            >
              <Twitter className="w-5 h-5" />
            </a>
          </div>
        </div>

        {/* Copyright */}
        <div className="mt-10 pt-8 text-center text-sm text-white/30 border-t border-white/[0.05]">
          © {year} Knowledge Hub. Open source under MIT License.
        </div>
      </div>
    </footer>
  );
}

export default FooterSection;
