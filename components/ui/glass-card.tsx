"use client";

import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  delay?: number;
  hoverEffect?: boolean;
}

export function GlassCard({
  children,
  className,
  delay = 0,
  hoverEffect = true,
  ...props
}: GlassCardProps) {
  const motionProps: any = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.5, delay, ease: "easeOut" },
    className: cn(
      "glass-effect p-6 rounded-2xl",
      hoverEffect && "glass-effect-hover",
      className
    ),
    ...props
  };

  return (
    <motion.div {...motionProps}>
      {children}
    </motion.div>
  );
}
export default GlassCard;
