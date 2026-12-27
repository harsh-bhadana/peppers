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
  ArrowRight,
  LocateFixed,
  Loader2,
  Sparkles,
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
  getDistanceKm,
  formatDistance,
  type Branch,
  type BranchState,
} from "../data/branches";

const QUICK_AREAS = ["Ghaziabad", "Noida", "Meerut", "Delhi", "Faridabad", "Dehradun"];

type Coords = { lat: number; lng: number };

export default function StoresPage() {
  const [activeState, setActiveState] = useState<"All" | BranchState>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [userCoords, setUserCoords] = useState<Coords | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [focusBranch, setFocusBranch] = useState<Branch | null>(null);

  const stateCounts = useMemo(() => {
    const counts: Record<string, number> = { All: TOTAL_BRANCHES };
    for (const branch of branches) {
      counts[branch.state] = (counts[branch.state] ?? 0) + 1;
    }
    return counts;
  }, []);

  const nearestBranches = useMemo(() => {
    if (!userCoords) return [];
    return branches
      .map((branch) => ({
        branch,
        distanceKm: getDistanceKm(
          userCoords.lat,
          userCoords.lng,
          branch.lat,
          branch.lng
        ),
      }))
      .sort((a, b) => a.distanceKm - b.distanceKm)
      .slice(0, 4);
  }, [userCoords]);

  const distanceMap = useMemo(() => {
    const map = new Map<string, number>();
    if (!userCoords) return map;
    for (const branch of branches) {
      map.set(
        branch.id,
        getDistanceKm(userCoords.lat, userCoords.lng, branch.lat, branch.lng)
      );
    }
    return map;
  }, [userCoords]);

  const filteredBranches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = branches.filter((branch) => {
      if (activeState !== "All" && branch.state !== activeState) return false;
      if (q) {
        return (
          branch.name.toLowerCase().includes(q) ||
          branch.state.toLowerCase().includes(q)
        );
      }
      return true;
    });

    if (userCoords) {
      return [...list].sort(
        (a, b) =>
          (distanceMap.get(a.id) ?? Infinity) -
          (distanceMap.get(b.id) ?? Infinity)
      );
    }
    return list;
  }, [activeState, searchQuery, userCoords, distanceMap]);

  const groupedBranches = useMemo(() => {
    const map = new Map<BranchState, Branch[]>();
    for (const branch of filteredBranches) {
      const list = map.get(branch.state) ?? [];
      list.push(branch);
      map.set(branch.state, list);
    }
    return Array.from(map.entries());
  }, [filteredBranches]);

  const handleUseLocation = () => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setLocationError("Geolocation is not supported by your browser.");
      return;
    }

    setIsLocating(true);
    setLocationError(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserCoords({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
        setIsLocating(false);
      },
      (err) => {
        setIsLocating(false);
        if (err.code === err.PERMISSION_DENIED) {
          setLocationError(
            "Location access was denied. Use the quick area buttons or search below."
          );
        } else {
          setLocationError(
            "Couldn't detect your location right now. Try searching your area below."
          );
        }
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
    );
  };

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
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          >
            <p className="text-xs font-black uppercase tracking-[0.45em] text-primary-red mb-3">
              Across {TOTAL_STATES} States
            </p>
            <h1 className="text-5xl sm:text-7xl font-black uppercase tracking-tighter text-white">
              Our <span className="text-primary-red">Branches</span>
            </h1>
            <p className="mt-3 text-sm sm:text-base text-white/55 max-w-xl">
              Explore all {TOTAL_BRANCHES} Pepper&apos;s Pizza outlets across Uttar Pradesh, Delhi, Haryana, and Uttarakhand on the map, or share your location for the nearest suggestions.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08, duration: 0.4 }}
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
        <section className="mb-8">
          <StoreStats />
        </section>

        {/* All Branches Live Map */}
        <section className="mb-10 rounded-3xl border border-white/10 bg-zinc-950/85 p-5 sm:p-6 backdrop-blur-xl space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.25em] text-primary-red">
                {focusBranch ? "Focused Branch" : "Live Network Map"}
              </p>
              <div className="mt-1 flex flex-wrap items-center gap-2.5">
                <h2 className="text-2xl font-black tracking-tight text-white">
                  {focusBranch
                    ? `${focusBranch.name}, ${focusBranch.state}`
                    : `All ${TOTAL_BRANCHES} Pepper's Pizza Outlets`}
                </h2>
                {focusBranch && (
                  <button
                    type="button"
                    onClick={() => setFocusBranch(null)}
                    className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[10px] font-black uppercase tracking-wider text-white/80 hover:border-primary-red hover:bg-primary-red hover:text-white transition-colors"
                  >
                    <RotateCcw size={11} />
                    Show All
                  </button>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleUseLocation}
                disabled={isLocating}
                className="inline-flex items-center gap-2 rounded-xl bg-primary-red px-4 py-2.5 text-xs font-black uppercase tracking-wider text-white transition-colors hover:bg-white hover:text-black disabled:opacity-60 active:scale-95"
              >
                {isLocating ? (
                  <>
                    <Loader2 size={14} className="animate-spin" />
                    Locating...
                  </>
                ) : (
                  <>
                    <LocateFixed size={14} />
                    {userCoords ? "Refresh Location" : "Find Nearest to Me"}
                  </>
                )}
              </button>
              <Link
                href="/menu"
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-black uppercase tracking-wider text-white transition-colors hover:border-white hover:bg-white/10 active:scale-95"
              >
                Order Online
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>

          <GoogleStoresMap
            query={focusBranch ? getBranchMapQuery(focusBranch) : "Peppers Pizza,Delhi,India"}
            zoom={focusBranch ? 14 : 10}
            title={
              focusBranch
                ? `Google Maps location for Pepper's Pizza ${focusBranch.name}`
                : "Pepper's Pizza branches on Google Maps"
            }
          />
        </section>

        {/* Suggested Nearest Branches */}
        <section className="mb-10 rounded-3xl border border-white/10 bg-zinc-950/80 p-5 sm:p-6 backdrop-blur-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
            <div className="flex items-center gap-2.5">
              <Sparkles size={16} className="text-primary-red" />
              <h2 className="text-lg sm:text-xl font-black uppercase tracking-tight text-white">
                Nearest To You
              </h2>
            </div>
            {userCoords && (
              <span className="text-xs font-semibold text-emerald-400">
                Sorted by approximate distance from your location
              </span>
            )}
          </div>

          {locationError && (
            <p className="mb-4 rounded-xl border border-yellow-500/20 bg-yellow-500/10 px-4 py-2.5 text-xs font-semibold text-yellow-200">
              {locationError}
            </p>
          )}

          {nearestBranches.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {nearestBranches.map(({ branch, distanceKm }, index) => (
                <div
                  key={branch.id}
                  className={`flex flex-col justify-between gap-4 rounded-2xl border p-4 transition-all ${
                    index === 0
                      ? "border-primary-red bg-primary-red/15 shadow-[0_0_24px_rgba(255,59,48,0.18)]"
                      : "border-white/10 bg-white/[0.03] hover:border-white/25"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-black uppercase tracking-wider ${
                          index === 0
                            ? "bg-primary-red text-white"
                            : "bg-white/10 text-white/60"
                        }`}
                      >
                        {index === 0 ? "Closest" : `#${index + 1}`}
                      </span>
                      <span className="text-xs font-black text-emerald-400">
                        ~{formatDistance(distanceKm)}
                      </span>
                    </div>
                    <h3 className="text-base font-black text-white leading-snug">
                      {branch.name}
                      {branch.isHQ && (
                        <span className="ml-2 rounded-full bg-amber-500/20 border border-amber-500/40 px-2 py-0.5 text-[9px] font-black uppercase tracking-wider text-amber-300 align-middle">
                          HQ
                        </span>
                      )}
                    </h3>
                    <p className="mt-0.5 text-xs font-medium text-white/45">
                      {branch.state}
                    </p>
                  </div>

                  <a
                    href={getBranchDirectionsUrl(branch)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-[11px] font-black uppercase tracking-wider text-white transition-colors hover:border-primary-red hover:bg-primary-red"
                  >
                    <Navigation size={12} />
                    Directions
                  </a>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <p className="text-sm text-white/50 max-w-xl">
                Allow location access to automatically see the closest Pepper&apos;s Pizza outlets with distance estimates — or jump straight to a popular city below.
              </p>
              <div className="flex flex-wrap gap-2">
                {QUICK_AREAS.map((area) => (
                  <button
                    key={area}
                    type="button"
                    onClick={() => {
                      setActiveState("All");
                      setSearchQuery(area);
                    }}
                    className="rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-bold text-white/75 transition-colors hover:border-primary-red/60 hover:bg-primary-red/15 hover:text-white active:scale-95"
                  >
                    {area}
                  </button>
                ))}
              </div>
            </div>
          )}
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
              placeholder="Search city, area, or state..."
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
                  className={`flex-shrink-0 inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-black uppercase tracking-wider transition-all active:scale-95 ${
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

        {/* Full Branch Directory */}
        <div className="space-y-10">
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

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {stateBranches.map((branch) => {
                    const dist = distanceMap.get(branch.id);
                    return (
                      <div
                        key={branch.id}
                        role="button"
                        tabIndex={0}
                        onClick={() => {
                          setFocusBranch(branch);
                          window.scrollTo({ top: 320, behavior: "smooth" });
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            setFocusBranch(branch);
                            window.scrollTo({ top: 320, behavior: "smooth" });
                          }
                        }}
                        className={`group flex items-center justify-between gap-3 rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                          focusBranch?.id === branch.id
                            ? "border-primary-red bg-primary-red/15 shadow-[0_0_24px_rgba(255,59,48,0.18)]"
                            : "border-white/10 bg-zinc-950/75 hover:border-primary-red/40 hover:bg-zinc-900/75"
                        }`}
                      >
                        <div className="flex min-w-0 items-start gap-3">
                          <div className="mt-0.5 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-primary-red group-hover:border-primary-red/40 transition-colors">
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
                            <p className="mt-0.5 text-[11px] font-medium text-white/40 flex items-center gap-2">
                              <span>{branch.state}</span>
                              {typeof dist === "number" && (
                                <span className="text-emerald-400 font-bold">
                                  • ~{formatDistance(dist)}
                                </span>
                              )}
                            </p>
                          </div>
                        </div>

                        <a
                          href={getBranchDirectionsUrl(branch)}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Get directions to Pepper's Pizza ${branch.name}`}
                          className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-white/55 transition-colors hover:border-primary-red hover:bg-primary-red hover:text-white active:scale-95"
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
      </div>
    </main>
  );
}
