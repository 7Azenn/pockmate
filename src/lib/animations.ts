import { Variants } from 'framer-motion';

/**
 * Professional, subtle easing curves
 */
export const gentleEase = [0.25, 1, 0.5, 1] as const;
export const progressEase = [0.16, 1, 0.3, 1] as const;

/**
 * Standard subtle fade up for cards and section blocks
 */
export const fadeInUp: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.38,
      ease: gentleEase,
    },
  },
};

/**
 * Fast subtle fade for smaller nested elements
 */
export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      duration: 0.3,
      ease: 'easeOut',
    },
  },
};

/**
 * Container variant that subtly staggers children on load
 */
export const staggerContainer = (staggerDelay = 0.06, delayChildren = 0.02): Variants => ({
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: staggerDelay,
      delayChildren,
    },
  },
});

/**
 * Subtle hover scale & lift for interactive cards
 */
export const subtleCardHover = {
  y: -3,
  transition: { duration: 0.2, ease: 'easeOut' },
};

/**
 * Animated Progress Bar component props helper
 */
export const getProgressTransition = (delay = 0.15) => ({
  duration: 0.85,
  ease: progressEase,
  delay,
});
