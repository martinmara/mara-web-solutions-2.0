"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { ReactNode, useRef } from "react";

export function Reveal({ children, delay = 0, className = "" }: { children: ReactNode; delay?: number; className?: string }) {
  const reduce = useReducedMotion();
  return <motion.div className={className} initial={reduce ? false : { opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.16 }} transition={{ duration: reduce ? 0 : 0.55, delay: reduce ? 0 : delay, ease: [0.22, 1, 0.36, 1] }}>{children}</motion.div>;
}

export function PageTransition({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion();
  return <motion.div initial={reduce ? false : { opacity: 0, y: 7 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduce ? 0 : 0.22, ease: "easeOut" }}>{children}</motion.div>;
}

export function ParallaxVisual({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [reduce ? 0 : 28, reduce ? 0 : -28]);
  return <motion.div ref={ref} style={{ y }}>{children}</motion.div>;
}

export function StaggerItem({ children, index, className = "" }: { children: ReactNode; index: number; className?: string }) {
  return <Reveal className={className} delay={Math.min(index * 0.055, 0.3)}>{children}</Reveal>;
}