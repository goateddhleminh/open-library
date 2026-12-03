import type { Transition } from 'framer-motion';

/**
 * Apple-style critically damped spring (bounce: 0) for UI state transitions,
 * tab indicators, drawers, and layout shifts. Interruptible and velocity-aware.
 */
export const APPLE_SPRING: Transition = {
  type: 'spring',
  bounce: 0,
  duration: 0.38,
};

/**
 * Momentum spring reserved for physical pointer-driven interactions.
 */
export const APPLE_SPRING_MOMENTUM: Transition = {
  type: 'spring',
  bounce: 0.18,
  duration: 0.42,
};

/**
 * Instant pointer-down tactile feedback scale.
 */
export const PRESS_SCALE = 0.97;
