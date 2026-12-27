"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Search,
  X,
  MapPin,
  Navigation,
  Building2,
  RotateCcw,
  ExternalLink,
  ArrowRight,
} from "lucide-react";
import StoreMap from "../components/StoreMap";
import GoogleStoresMap from "../components/GoogleStoresMap";
import StoreStats from "../components/StoreStats";
import {
  branches,
  BRANCH_STATES,
  TOTAL_BRANCHES,
  TOTAL_STATES,
  getBranchDirectionsUrl,
  getBranchMapQuery,
  type Branch,
  type BranchState,
} from "../data/branches";

const DEFAULT_BRANCH = branches.find((b) => b.isHQ) ?? branches[0];

export default function StoresPage() {
  const [activeState, setActiveState] = useState<"All" | BranchState>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedBranch, setSelectedBranch] = useState<Branch>(DEFAULT_BRANCH);

  const stateCounts = useMemo(() => {
    const counts: Record<string, number> = { All: TOTAL_BRANCHES };
    for (const branch of branches) {
      counts[branch.state] = (counts[branch.state] ?? 0) + 1;
    }
    return counts;
  }, []);

  const filteredBranches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return branches.filter((branch) => {
      if (activeState !== "All" && branch.state !== activeState) return false;
      if (q) {
        return (
          branch.name.toLowerCase().includes(q) ||
          branch.state.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [activeState, searchQuery]);

  const groupedBranches = useMemo(() => {
    const map = new Map<BranchState, Branch[]>();
    for (const branch of filteredBranches) {
      const list = map.get(branch.state) ?? [];
      list.push(branch);
      map.set(branch.state, list);
    }
    return Array.from(map.entries());
  }, [filteredBranches]);

  const resetFilters = () => {
    setActiveState("All");
    setSearchQuery("");
  };

  return (
    <main className="relative min-h-screen bg-transparent pt-32 sm:pt-36 pb-28 px-4 sm:px-6 md:px-10 text-white overflow-x-clip">
      {/* Ambient Background */}
      <StoreMap />

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Header */}
        <header className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-white/10 pb-8">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          >
            <p className="text-xs font-black uppercase tracking-[0.45em] text-primary-red mb-3">
              Across {TOTAL_STATES} States
            </p>
            <h1 className="text-5xl sm:text-7xl font-black uppercase tracking-tighter text-white">
              Our <span className="text-primary-red">Branches</span>
            </h1>
            <p className="mt-3 text-sm sm:text-base text-white/55 max-w-xl">
              Find your nearest Pepper&apos;s Pizza outlet across Uttar Pradesh, Delhi, Haryana, and Uttarakhand. Click any branch to preview it on the map.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15, duration: 0.7 }}
            className="inline-flex items-center gap-4 self-start md:self-auto rounded-2xl border border-white/10 bg-zinc-950/80 backdrop-blur-xl px-5 py-4"
          >
            <div>
              <div className="text-3xl font-black text-white leading-none">
                {TOTAL_BRANCHES}
              </div>
              <div className="mt-1 text-[10px] font-bold uppercase tracking-[0.2em] text-white/40">
                Branches
              </div>
            </div>
            <div className="h-9 w-px bg-white/10" />
            <div>
              <div className="text-3xl font-black text-primary-red leading-none">
                {TOTAL_STATES}
              </div>
              <div className="mt-1 text-[10px] font-bold uppercase tracking-[0.2em] text-white/40">
                States
              </div>
            </div>
            <div className="h-9 w-px bg-white/10" />
            <div>
              <div className="text-sm font-black text-white leading-none">2024</div>
              <div className="mt-1 text-[10px] font-bold uppercase tracking-[0.2em] text-white/40">
                Est.
              </div>
            </div>
          </motion.div>
        </header>

        {/* Metrics Strip */}
        <section className="mb-10">
          <StoreStats />
        </section>

        {/* Search + Sticky State Filter Bar */}
        <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search
              size={16}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-white/40"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search city, area, or state (e.g. Meerut, Noida, Faridabad)..."
              aria-label="Search branches"
              className="w-full rounded-2xl border border-white/10 bg-zinc-950/90 py-3 pl-11 pr-10 text-sm font-medium text-white placeholder:text-white/30 outline-none transition-colors focus:border-primary-red/60"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear branch search"
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-white/40 hover:bg-white/10 hover:text-white transition-colors"
              >
                <X size={14} />
              </button>
            )}
          </div>

          <span className="text-xs font-semibold text-white/45">
            Showing {filteredBranches.length} of {TOTAL_BRANCHES} branches
          </span>
        </div>

        <div className="sticky top-[74px] z-30 -mx-4 sm:mx-0 mb-8 bg-black/80 px-4 sm:px-3 py-3 backdrop-blur-xl sm:rounded-2xl border-y sm:border border-white/10">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            {BRANCH_STATES.map((stateName) => {
              const isActive = activeState === stateName;
              return (
                <button
                  key={stateName}
                  type="button"
                  onClick={() => setActiveState(stateName)}
                  className={`flex-shrink-0 inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-black uppercase tracking-wider transition-all ${
                    isActive
                      ? "bg-primary-red border-primary-red text-white shadow-[0_0_16px_rgba(255,59,48,0.35)]"
                      : "bg-white/[0.03] border-white/10 text-white/60 hover:border-white/30 hover:text-white"
                  }`}
                >
                  <span>{stateName}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                      isActive ? "bg-black/25 text-white" : "bg-white/10 text-white/45"
                    }`}
                  >
                    {stateCounts[stateName] ?? 0}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Main Split Layout: Directory + Sticky Map */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Branch Directory */}
          <div className="lg:col-span-7 space-y-10">
            {filteredBranches.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-3xl border border-white/10 bg-zinc-950/70 py-16 px-6 text-center">
                <MapPin size={36} className="text-white/20 mb-4" />
                <h2 className="text-xl font-black uppercase tracking-tight text-white">
                  No branches match &ldquo;{searchQuery}&rdquo;
                </h2>
                <p className="mt-2 text-sm text-white/45">
                  Try searching by area or switch back to all states.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary-red px-5 py-3 text-xs font-black uppercase tracking-wider text-white hover:bg-white hover:text-black transition-colors"
                >
                  <RotateCcw size={14} />
                  Reset Filters
                </button>
              </div>
            ) : (
              groupedBranches.map(([stateName, stateBranches]) => (
                <section key={stateName}>
                  <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-3">
                    <div className="flex items-center gap-2.5">
                      <span className="h-2.5 w-2.5 rounded-full bg-primary-red" />
                      <h2 className="text-xl sm:text-2xl font-black uppercase tracking-tight text-white">
                        {stateName}
                      </h2>
                    </div>
                    <span className="text-xs font-bold uppercase tracking-widest text-white/40">
                      {stateBranches.length}{" "}
                      {stateBranches.length === 1 ? "outlet" : "outlets"}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {stateBranches.map((branch) => {
                      const isSelected = selectedBranch.id === branch.id;
                      return (
                        <div
                          key={branch.id}
                          onClick={() => setSelectedBranch(branch)}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              setSelectedBranch(branch);
                            }
                          }}
                          className={`group flex items-center justify-between gap-3 rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                            isSelected
                              ? "border-primary-red bg-primary-red/15 shadow-[0_0_24px_rgba(255,59,48,0.18)]"
                              : "border-white/10 bg-zinc-950/75 hover:border-white/30 hover:bg-zinc-900/75"
                          }`}
                        >
                          <div className="flex min-w-0 items-start gap-3">
                            <div
                              className={`mt-0.5 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-xl border transition-colors ${
                                isSelected
                                  ? "border-primary-red/50 bg-primary-red text-white"
                                  : "border-white/10 bg-white/5 text-primary-red group-hover:border-primary-red/40"
                              }`}
                            >
                              {branch.isHQ ? <Building2 size={15} /> : <MapPin size={15} />}
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-sm font-bold text-white leading-snug">
                                  {branch.name}
                                </span>
                                {branch.isHQ && (
                                  <span className="rounded-full bg-amber-500/20 border border-amber-500/40 px-2 py-0.5 text-[9px] font-black uppercase tracking-wider text-amber-300">
                                    HQ
                                  </span>
                                )}
                              </div>
                              <p className="mt-0.5 text-[11px] font-medium text-white/40">
                                {branch.state}
                              </p>
                            </div>
                          </div>

                          <a
                            href={getBranchDirectionsUrl(branch)}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            aria-label={`Get directions to Pepper's Pizza ${branch.name}`}
                            className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-white/55 transition-colors hover:border-primary-red hover:bg-primary-red hover:text-white"
                          >
                            <Navigation size={13} />
                          </a>
                        </div>
                      );
                    })}
                  </div>
                </section>
              ))
            )}
          </div>

          {/* Right: Sticky Live Map & Selected Branch Card */}
          <aside className="lg:col-span-5 lg:sticky lg:top-36 space-y-4">
            <div className="rounded-3xl border border-white/10 bg-zinc-950/85 p-5 sm:p-6 backdrop-blur-xl space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-[10px] font-black uppercase tracking-[0.25em] text-primary-red">
                    Selected Branch
                  </p>
                  <h2 className="mt-1 text-2xl font-black tracking-tight text-white flex items-center gap-2 flex-wrap">
                    {selectedBranch.name}
                    {selectedBranch.isHQ && (
                      <span className="rounded-full bg-amber-500/20 border border-amber-500/40 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-amber-300">
                        Main HQ
                      </span>
                    )}
                  </h2>
                  <p className="text-xs font-medium text-white/50 mt-0.5">
                    {selectedBranch.state}, India
                  </p>
                </div>
              </div>

              <GoogleStoresMap
                query={getBranchMapQuery(selectedBranch)}
                zoom={14}
                title={`Map of Pepper's Pizza ${selectedBranch.name}, ${selectedBranch.state}`}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <a
                  href={getBranchDirectionsUrl(selectedBranch)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-xs font-black uppercase tracking-wider text-white transition-colors hover:border-white hover:bg-white/10"
                >
                  <ExternalLink size={14} />
                  Get Directions
                </a>
                <Link
                  href="/menu"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary-red px-4 py-3 text-xs font-black uppercase tracking-wider text-white transition-colors hover:bg-white hover:text-black"
                >
                  Order Online
                  <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
