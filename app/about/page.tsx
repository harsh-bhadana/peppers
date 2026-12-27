"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import AboutMotto from "../components/AboutMotto";
import AboutMilestones from "../components/AboutMilestones";
import AboutTeam from "../components/AboutTeam";

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-black pt-40 pb-24 px-6 md:px-12 overflow-x-hidden">
      <div className="max-w-7xl mx-auto">
        {/* Header Section (Menu Style) */}
        <header className="mb-24 text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="inline-block"
          >
            <motion.h2
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05, duration: 0.35 }}
              className="text-xs font-black uppercase tracking-[0.5em] text-primary-red mb-4"
            >
              Our Essence
            </motion.h2>
            <motion.h1
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="text-6xl md:text-9xl font-black uppercase tracking-tighter text-white"
            >
              About <span className="text-primary-red">Us</span>
            </motion.h1>
          </motion.div>
        </header>

        {/* Content segments */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.12, duration: 0.4, ease: "easeOut" }}
        >
          {/* Motto Section */}
          <AboutMotto />

          {/* Milestones Section */}
          <AboutMilestones />

          {/* Team Section */}
          <AboutTeam />

          {/* Customer CTAs */}
          <div className="mt-24 flex flex-wrap items-center justify-center gap-4 border-t border-white/10 pt-14">
            <Link
              href="/menu"
              className="px-8 py-4 rounded-xl bg-primary-red text-white text-xs font-black uppercase tracking-[0.25em] hover:bg-white hover:text-black transition-colors duration-300"
            >
              Explore Menu
            </Link>
            <Link
              href="/stores"
              className="px-8 py-4 rounded-xl border border-white/20 text-white text-xs font-black uppercase tracking-[0.25em] hover:border-white hover:bg-white/10 transition-colors duration-300"
            >
              Find a Branch
            </Link>
          </div>
        </motion.div>
      </div>
    </main>
  );
}
