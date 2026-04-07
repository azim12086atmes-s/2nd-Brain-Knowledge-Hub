'use client';

import { motion, Variants } from 'framer-motion';
import { useIsClient } from '@/hooks/useIsClient';
import { Shield, CloudOff, Smartphone, LucideIcon } from 'lucide-react';

interface TrustItem {
  icon: LucideIcon;
  label: string;
}

const trustItems: TrustItem[] = [
  { icon: Shield, label: 'Privacy First' },
  { icon: CloudOff, label: 'Works Offline' },
  { icon: Smartphone, label: 'All Devices' },
];

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.8,
    },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 20, scale: 0.9 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      type: 'spring',
      damping: 15,
      stiffness: 150,
    },
  },
};

interface TrustBadgeProps {
  icon: LucideIcon;
  label: string;
}

function TrustBadge({ icon: Icon, label }: TrustBadgeProps) {
  return (
    <motion.div
      className="flex items-center gap-2.5 px-5 py-2.5 rounded-full 
                 bg-white/[0.03] border border-white/[0.06] backdrop-blur-sm
                 cursor-pointer select-none"
      variants={itemVariants}
      whileHover={{
        backgroundColor: 'rgba(255,255,255,0.08)',
        borderColor: 'rgba(255,255,255,0.15)',
        scale: 1.05,
        transition: { duration: 0.2 },
      }}
      whileTap={{ scale: 0.98 }}
    >
      <motion.div
        initial={{ rotate: 0 }}
        whileHover={{ rotate: [0, -10, 10, 0] }}
        transition={{ duration: 0.4 }}
      >
        <Icon className="w-4 h-4 text-white/60" />
      </motion.div>
      <span className="text-sm text-white/70 font-medium">{label}</span>
    </motion.div>
  );
}

interface TrustBadgesProps {
  className?: string;
}

export function TrustBadges({ className = '' }: TrustBadgesProps) {
  const isClient = useIsClient();

  if (!isClient) {
    return (
      <div className={`flex flex-wrap justify-center gap-3 ${className}`}>
        {trustItems.map((item) => (
          <div
            key={item.label}
            className="flex items-center gap-2.5 px-5 py-2.5 rounded-full 
                       bg-white/[0.03] border border-white/[0.06]"
          >
            <item.icon className="w-4 h-4 text-white/60" />
            <span className="text-sm text-white/70 font-medium">{item.label}</span>
          </div>
        ))}
      </div>
    );
  }

  return (
    <motion.div
      className={`flex flex-wrap justify-center gap-3 ${className}`}
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {trustItems.map((item) => (
        <TrustBadge key={item.label} icon={item.icon} label={item.label} />
      ))}
    </motion.div>
  );
}

export default TrustBadges;
