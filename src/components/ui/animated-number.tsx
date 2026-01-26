
"use client";

import { useEffect, useRef } from "react";
import { animate } from "framer-motion";

type AnimatedNumberProps = {
  value: number;
  className?: string;
};

export default function AnimatedNumber({ value, className }: AnimatedNumberProps) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const controls = animate(0, value, {
      duration: 1,
      onUpdate(value) {
        node.textContent = Math.round(value).toLocaleString();
      }
    });

    return () => controls.stop();
  }, [value]);

  return <span ref={ref} className={className}>0</span>;
}
