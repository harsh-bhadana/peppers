"use client";

import { motion } from "framer-motion";

export default function Loading() {
  return (
    <div className="min-h-screen bg-black pt-32 px-6 md:px-10" aria-busy="true" aria-label="Loading page">
      {/* Top hairline progress bar */}
      <motion.div
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: 0.9, repeat: Infinity, ease: "easeInOut" }}
        style={{ transformOrigin: "left" }}
        className="fixed top-0 inset-x-0 z-[90] h-[2px] bg-gradient-to-r from-primary-red via-red-400 to-primary-red"
      />

      {/* Lightweight dark skeleton matching app chrome */}
      <div className="mx-auto max-w-6xl space-y-8 animate-pulse">
        <div className="space-y-3 text-center flex flex-col items-center">
          <div className="h-3 w-32 rounded-full bg-white/10" />
          <div className="h-12 w-64 sm:w-96 rounded-2xl bg-white/10" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-6">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-36 rounded-2xl border border-white/5 bg-zinc-950/80"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
