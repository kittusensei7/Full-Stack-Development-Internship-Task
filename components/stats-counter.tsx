"use client";

import React, { useEffect, useState } from "react";
import { motion, useMotionValue, useTransform, animate } from "framer-motion";

interface StatItemProps {
  value: number;
  suffix?: string;
  label: string;
  delay?: number;
}

function StatCounterItem({ value, suffix = "", label, delay = 0 }: StatItemProps) {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    const controls = animate(0, value, {
      duration: 2,
      delay: delay,
      ease: "easeOut",
      onUpdate: (latest) => {
        setDisplayValue(Math.floor(latest));
      },
    });

    return () => controls.stop();
  }, [value, delay]);

  return (
    <div className="flex flex-col items-center justify-center p-6 glass-effect rounded-2xl border border-primary/10 shadow-sm text-center">
      <dt className="text-4xl sm:text-5xl font-heading font-extrabold text-gradient mb-2">
        {displayValue.toLocaleString()}
        {suffix}
      </dt>
      <dd className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
        {label}
      </dd>
    </div>
  );
}

export function StatsCounter() {
  const stats = [
    { value: 5000, suffix: "+", label: "Active Members" },
    { value: 150, suffix: "+", label: "Industry Mentors" },
    { value: 92, suffix: "%", label: "Placement Success" },
    { value: 25, suffix: "+", label: "Partner Companies" },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 max-w-5xl mx-auto w-full">
      {stats.map((stat, idx) => (
        <StatCounterItem
          key={idx}
          value={stat.value}
          suffix={stat.suffix}
          label={stat.label}
          delay={idx * 0.1}
        />
      ))}
    </div>
  );
}
export default StatsCounter;
