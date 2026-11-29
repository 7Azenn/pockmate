'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { progressEase } from '@/lib/animations';

interface AnimatedProgressBarProps {
  value: number;
  max?: number;
  className?: string;
  barClassName?: string;
  heightClass?: string;
  bgClass?: string;
  delay?: number;
  duration?: number;
}

export function AnimatedProgressBar({
  value,
  max = 100,
  className = '',
  barClassName = 'bg-vault-green',
  heightClass = 'h-2',
  bgClass = 'bg-vault-cream',
  delay = 0.1,
  duration = 0.85,
}: AnimatedProgressBarProps) {
  const percentage = Math.min(100, Math.max(0, (value / max) * 100));

  return (
    <div className={`w-full ${bgClass} rounded-full ${heightClass} overflow-hidden border border-vault-border/60 ${className}`}>
      <motion.div
        className={`${heightClass} rounded-full ${barClassName}`}
        initial={{ width: 0 }}
        animate={{ width: `${percentage}%` }}
        transition={{
          duration,
          ease: progressEase,
          delay,
        }}
      />
    </div>
  );
}
