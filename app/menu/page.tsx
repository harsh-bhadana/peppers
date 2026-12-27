"use client";

import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, X, Flame, Star, RotateCcw } from "lucide-react";
import MenuItemCard from "../components/MenuItemCard";
import { menuItems, MENU_CATEGORIES, type MenuItem } from "../data/menu";

type QuickFilter = "all" | "bestseller" | "spicy";

const SUBCATEGORY_ORDER = [
  "Simply Veg",
  "Veg Delight",
  "Veg Treat",
  "Veg Special",
  "Veg Feast",
  "Single Topping",
  "Double Topping",
];

function slugify(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

export default function MenuPage() {
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [quickFilter, setQuickFilter] = useState<QuickFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: menuItems.length };
    for (const item of menuItems) {
      counts[item.category] = (counts[item.category] ?? 0) + 1;
    }
    return counts;
  }, []);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return menuItems.filter((item) => {
      if (activeCategory !== "All" && item.category !== activeCategory) {
        return false;
      }
      if (quickFilter === "bestseller" && !item.bestseller) {
        return false;
      }
      if (quickFilter === "spicy" && !item.spicy) {
        return false;
      }
      if (q) {
        const haystack = [
          item.name,
          item.description,
          item.category,
          item.subcategory ?? "",
          ...(item.includes ?? []),
        ]
          .join(" ")
          .toLowerCase();
        return haystack.includes(q);
      }
      return true;
    });
  }, [activeCategory, quickFilter, searchQuery]);

  // Group filtered items by category and subcategory
  const groupedItems = useMemo(() => {
    return filteredItems.reduce((acc, item) => {
      const cat = item.category;
      const sub = item.subcategory || "Main";
      if (!acc[cat]) acc[cat] = {};
      if (!acc[cat][sub]) acc[cat][sub] = [];
      acc[cat][sub].push(item);
      return acc;
    }, {} as Record<string, Record<string, MenuItem[]>>);
  }, [filteredItems]);

  const activeCategories =
    activeCategory === "All"
      ? MENU_CATEGORIES.filter((c) => c !== "All")
      : [activeCategory];

  const pizzaSubcategories = useMemo(() => {
    const group = groupedItems["Pizza"];
    if (!group) return [];
    return Object.keys(group).sort((a, b) => {
      const ia = SUBCATEGORY_ORDER.indexOf(a);
      const ib = SUBCATEGORY_ORDER.indexOf(b);
      if (ia === -1 && ib === -1) return a.localeCompare(b);
      if (ia === -1) return 1;
      if (ib === -1) return -1;
      return ia - ib;
    });
  }, [groupedItems]);

  const hasActiveFilters =
    activeCategory !== "All" || quickFilter !== "all" || searchQuery.trim() !== "";

  const resetFilters = () => {
    setActiveCategory("All");
    setQuickFilter("all");
    setSearchQuery("");
  };

  return (
    <main className="min-h-screen bg-black pt-32 sm:pt-36 pb-28 px-4 sm:px-6 md:px-10">
      <div className="container mx-auto max-w-6xl">
        {/* Compact Header Section */}
        <header className="mb-10 text-center">
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-xs font-black uppercase tracking-[0.45em] text-primary-red mb-3"
          >
            Fueling The Alliance
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="text-5xl sm:text-7xl font-black uppercase tracking-tighter text-white"
          >
            The <span className="text-primary-red">Menu</span>
          </motion.h1>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs font-semibold text-white/50">
            <span className="inline-flex items-center gap-1.5 text-green-400">
              <span className="inline-flex h-3.5 w-3.5 items-center justify-center rounded-[3px] border border-green-500/80 bg-green-500/10">
                <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
              </span>
              100% Vegetarian
            </span>
            <span className="hidden sm:inline text-white/20">•</span>
            <span>Pick S / M / L directly on pizza cards</span>
            <span className="hidden sm:inline text-white/20">•</span>
            <span>5% GST Extra</span>
          </div>
        </header>

        {/* Search & Quick Filters */}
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
              placeholder="Search pizzas, paneer, spicy, combos..."
              aria-label="Search menu items"
              className="w-full rounded-2xl border border-white/10 bg-zinc-950/90 py-3 pl-11 pr-10 text-sm font-medium text-white placeholder:text-white/30 outline-none transition-colors focus:border-primary-red/60"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-white/40 hover:bg-white/10 hover:text-white transition-colors"
              >
                <X size={14} />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setQuickFilter("all")}
              className={`rounded-full border px-3.5 py-2 text-xs font-bold transition-colors ${
                quickFilter === "all"
                  ? "border-white/40 bg-white text-black"
                  : "border-white/10 bg-zinc-950/80 text-white/60 hover:border-white/30 hover:text-white"
              }`}
            >
              All Items
            </button>
            <button
              type="button"
              onClick={() =>
                setQuickFilter((f) => (f === "bestseller" ? "all" : "bestseller"))
              }
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-bold transition-colors ${
                quickFilter === "bestseller"
                  ? "border-amber-400/60 bg-amber-500/20 text-amber-300"
                  : "border-white/10 bg-zinc-950/80 text-white/60 hover:border-amber-400/40 hover:text-amber-200"
              }`}
            >
              <Star size={12} className={quickFilter === "bestseller" ? "fill-amber-300" : ""} />
              Bestsellers
            </button>
            <button
              type="button"
              onClick={() =>
                setQuickFilter((f) => (f === "spicy" ? "all" : "spicy"))
              }
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-bold transition-colors ${
                quickFilter === "spicy"
                  ? "border-primary-red bg-primary-red/20 text-primary-red"
                  : "border-white/10 bg-zinc-950/80 text-white/60 hover:border-primary-red/40 hover:text-primary-red"
              }`}
            >
              <Flame size={12} />
              Spicy
            </button>

            <span className="ml-1 text-xs font-semibold text-white/35">
              {filteredItems.length} {filteredItems.length === 1 ? "item" : "items"}
            </span>
          </div>
        </div>

        {/* Compact Sticky Category Bar */}
        <div className="sticky top-[74px] z-40 -mx-4 sm:mx-0 mb-10 bg-black/80 px-4 sm:px-3 py-3 backdrop-blur-xl sm:rounded-2xl border-y sm:border border-white/10">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            {MENU_CATEGORIES.map((category) => {
              const isActive = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setActiveCategory(category)}
                  className={`flex-shrink-0 inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-black uppercase tracking-wider transition-all ${
                    isActive
                      ? "bg-primary-red border-primary-red text-white shadow-[0_0_16px_rgba(255,59,48,0.35)]"
                      : "bg-white/[0.03] border-white/10 text-white/55 hover:border-white/30 hover:text-white"
                  }`}
                >
                  <span>{category}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                      isActive ? "bg-black/25 text-white" : "bg-white/10 text-white/45"
                    }`}
                  >
                    {categoryCounts[category] ?? 0}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Subcategory quick jump pills for Pizza */}
        {pizzaSubcategories.length > 1 && (activeCategory === "Pizza" || activeCategory === "All") && (
          <div className="mb-10 flex flex-wrap items-center gap-2">
            <span className="text-[10px] font-black uppercase tracking-[0.25em] text-white/30 mr-1">
              Jump to:
            </span>
            {pizzaSubcategories.map((sub) => (
              <a
                key={sub}
                href={`#pizza-${slugify(sub)}`}
                className="rounded-lg border border-white/10 bg-zinc-950/70 px-3 py-1.5 text-[11px] font-semibold text-white/60 transition-colors hover:border-primary-red/50 hover:text-white"
              >
                {sub}
              </a>
            ))}
          </div>
        )}

        {/* Menu Content */}
        {filteredItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-white/10 bg-zinc-950/60 py-20 px-6 text-center">
            <Search size={36} className="text-white/20 mb-4" />
            <h2 className="text-xl font-black uppercase tracking-tight text-white">
              No matching dishes found
            </h2>
            <p className="mt-2 max-w-sm text-sm text-white/45">
              Try clearing your search or switching back to all items.
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary-red px-5 py-3 text-xs font-black uppercase tracking-wider text-white transition-colors hover:bg-white hover:text-black"
              >
                <RotateCcw size={14} />
                Reset Filters
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-16">
            {activeCategories.map((categoryName) => {
              const categoryGroup = groupedItems[categoryName];
              if (!categoryGroup) return null;

              const subcategories =
                categoryName === "Pizza"
                  ? pizzaSubcategories
                  : Object.keys(categoryGroup);

              const totalInCat = Object.values(categoryGroup).reduce(
                (sum, list) => sum + list.length,
                0
              );

              return (
                <section key={categoryName} className="relative">
                  {/* Category Heading */}
                  <div className="mb-8 flex items-end justify-between border-b border-white/10 pb-4">
                    <div>
                      <h2 className="text-3xl sm:text-4xl font-black uppercase tracking-tight text-white">
                        {categoryName}
                      </h2>
                    </div>
                    <span className="text-xs font-bold uppercase tracking-widest text-white/35">
                      {totalInCat} {totalInCat === 1 ? "option" : "options"}
                    </span>
                  </div>

                  {/* Subcategory Sections */}
                  <div className="space-y-12">
                    {subcategories.map((subName) => {
                      const items = categoryGroup[subName];
                      if (!items || items.length === 0) return null;
                      const anchorId =
                        categoryName === "Pizza"
                          ? `pizza-${slugify(subName)}`
                          : undefined;

                      return (
                        <div key={subName} id={anchorId} className="scroll-mt-40">
                          {subName !== "Main" && (
                            <div className="mb-5 flex items-center gap-3">
                              <span className="h-2 w-2 rounded-full bg-primary-red" />
                              <h3 className="text-sm font-black uppercase tracking-[0.25em] text-white/75">
                                {subName}
                              </h3>
                              <span className="text-xs font-medium text-white/30">
                                ({items.length})
                              </span>
                            </div>
                          )}

                          <div className="grid grid-cols-1 gap-4 sm:gap-5 lg:grid-cols-2">
                            <AnimatePresence mode="popLayout">
                              {items.map((item) => (
                                <MenuItemCard key={item.id} item={item} />
                              ))}
                            </AnimatePresence>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>
        )}

        {/* Footer Note */}
        <footer className="mt-20 border-t border-white/10 pt-8 text-center">
          <p className="text-xs font-medium text-white/35 max-w-xl mx-auto leading-relaxed">
            All dishes are 100% vegetarian and freshly prepared to order. Prices shown are exclusive of 5% GST. Demo storefront pricing is currently active.
          </p>
        </footer>
      </div>
    </main>
  );
}
