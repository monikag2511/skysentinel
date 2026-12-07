import type { Transition, Variants } from "motion/react";

export const easeOut: [number, number, number, number] = [0.22, 1, 0.36, 1];
export const easeInOut: [number, number, number, number] = [0.65, 0, 0.35, 1];

export const springSoft: Transition = {
  type: "spring",
  stiffness: 260,
  damping: 26,
};

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 8 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.32, ease: easeOut },
  },
};

export const staggerContainer: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.04,
      delayChildren: 0.02,
    },
  },
};

export const popIn: Variants = {
  hidden: { opacity: 0, scale: 0.96 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.22, ease: easeOut },
  },
};

export const slideInRight: Variants = {
  hidden: { x: "100%", opacity: 0.4 },
  visible: {
    x: 0,
    opacity: 1,
    transition: { duration: 0.28, ease: easeOut },
  },
  exit: {
    x: "100%",
    opacity: 0.4,
    transition: { duration: 0.2, ease: easeInOut },
  },
};
