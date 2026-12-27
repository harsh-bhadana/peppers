import { motion, useMotionValue, useTransform, useInView, animate } from "framer-motion";
import { useEffect, useRef } from "react";

import { TOTAL_BRANCHES, TOTAL_STATES } from "../data/branches";

export function Counter({ value, className }: { value: string; className?: string }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.2 });

  // Extract number and suffix (like +, K, %, .)
  const numericMatch = value.match(/(\d+\.?\d*)/);
  const numericValue = numericMatch ? parseFloat(numericMatch[0]) : 0;
  const suffix = value.replace(/(\d+\.?\d*)/, "");
  const isFloat = value.includes(".");

  const count = useMotionValue(0);
  const displayValue = useTransform(count, (latest) => {
    if (isFloat) {
      return latest.toFixed(1) + suffix;
    }
    return Math.floor(latest).toLocaleString() + suffix;
  });

  useEffect(() => {
    if (isInView) {
      const controls = animate(count, numericValue, {
        duration: 1.6,
        ease: [0.16, 1, 0.3, 1],
      });
      return controls.stop;
    }
  }, [isInView, count, numericValue]);

  return (
    <motion.div ref={ref} className={className}>
      {displayValue}
    </motion.div>
  );
}

const stats = [
  { label: "Active Branches", value: String(TOTAL_BRANCHES), sub: "Verified Outlets" },
  { label: "States Covered", value: String(TOTAL_STATES), sub: "North India" },
  { label: "Super Delivery", value: "30", unit: "MINS", sub: "Average Time" },
  { label: "Highest Rated", value: "4.9", sub: "Pizza Chain 2026" },
];

export default function StoreStats() {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat, i) => (
        <motion.div
          key={stat.label}
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: i * 0.06 }}
          className="relative flex flex-col justify-center p-5 sm:p-6 rounded-2xl border border-white/10 bg-zinc-950/75 backdrop-blur-md transition-all hover:border-primary-red/40 group"
        >
          <div className="text-[10px] font-black uppercase tracking-[0.2em] text-primary-red mb-2">
            {stat.label}
          </div>
          <div className="flex items-baseline gap-1.5">
            <Counter
              value={stat.value}
              className="text-3xl sm:text-4xl font-black text-white tracking-tighter group-hover:text-primary-red transition-colors"
            />
            {stat.unit && (
              <span className="text-[10px] font-black text-white/40">{stat.unit}</span>
            )}
          </div>
          <div className="mt-1.5 text-[11px] font-medium text-white/45">{stat.sub}</div>

          {/* Decorative corner accent */}
          <div className="absolute top-0 right-0 h-4 w-4 border-t border-r border-white/10 rounded-tr-2xl group-hover:border-primary-red/50 transition-colors" />
        </motion.div>
      ))}
    </div>
  );
}
