"use client";

import { useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  SlidersHorizontal,
  Flame,
  Star,
  Plus,
  Minus,
  Coffee,
  UtensilsCrossed,
  Croissant,
  Droplets,
  Sparkles,
  Users,
} from "lucide-react";
import CustomizationModal from "./CustomizationModal";
import { useCart } from "../context/CartContext";
import type { MenuItem } from "../data/menu";

function VegBadge() {
  return (
    <span
      className="inline-flex h-4 w-4 items-center justify-center rounded-[4px] border border-green-500/80 bg-green-500/10 flex-shrink-0"
      title="100% Vegetarian"
      aria-label="Vegetarian"
    >
      <span className="h-2 w-2 rounded-full bg-green-500" />
    </span>
  );
}

function ItemFallbackTile({ iconKind, category }: { iconKind?: MenuItem["iconKind"]; category: string }) {
  const Icon =
    iconKind === "coffee"
      ? Coffee
      : iconKind === "pasta"
      ? UtensilsCrossed
      : iconKind === "garlic-bread" || iconKind === "parcel"
      ? Croissant
      : iconKind === "dip"
      ? Droplets
      : Flame;

  const accentClass =
    iconKind === "coffee"
      ? "from-amber-500/15 via-zinc-900 to-zinc-950 text-amber-300/80"
      : iconKind === "dip"
      ? "from-yellow-500/15 via-zinc-900 to-zinc-950 text-yellow-300/80"
      : iconKind === "pasta"
      ? "from-orange-500/15 via-zinc-900 to-zinc-950 text-orange-300/80"
      : "from-primary-red/15 via-zinc-900 to-zinc-950 text-primary-red/80";

  return (
    <div
      className={`flex h-full w-full flex-col items-center justify-center gap-1.5 bg-gradient-to-br ${accentClass}`}
    >
      <Icon size={28} strokeWidth={1.75} />
      <span className="text-[9px] font-black uppercase tracking-[0.2em] text-white/40">
        {category}
      </span>
    </div>
  );
}

const SIZE_OPTIONS = [
  { id: "small", shortLabel: "S", label: "Small" },
  { id: "medium", shortLabel: "M", label: "Medium" },
  { id: "large", shortLabel: "L", label: "Large" },
] as const;

export default function MenuItemCard({ item }: { item: MenuItem }) {
  const [showModal, setShowModal] = useState(false);
  const { items: cartItems, addToCart, updateQuantity } = useCart();

  const availableSizes = SIZE_OPTIONS.filter(
    (s) => typeof item.prices[s.id] === "number"
  );
  const hasMultipleSizes = availableSizes.length > 1;

  const [selectedSize, setSelectedSize] = useState<string>(
    availableSizes[0]?.id ?? "default"
  );

  const activePrice =
    hasMultipleSizes && selectedSize !== "default"
      ? (item.prices[selectedSize as "small" | "medium" | "large"] ?? item.prices.default ?? 0)
      : (item.prices.default ?? item.prices.small ?? 0);

  // Quick-add fingerprint for simple non-customizable items
  const quickAddId = `${item.id}-default||||`;
  const quickCartEntry = !item.isCustomizable
    ? cartItems.find((entry) => entry.id === quickAddId)
    : undefined;

  const handleQuickAdd = () => {
    addToCart(
      {
        id: quickAddId,
        menuItemId: item.id,
        name: item.name,
        price: activePrice,
        image: item.image,
        customizations: [],
      },
      1,
      false
    );
  };

  return (
    <>
      <motion.article
        layout
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97 }}
        transition={{ duration: 0.25 }}
        className="group relative flex h-full justify-between gap-4 sm:gap-5 rounded-2xl border border-white/10 bg-zinc-950/80 p-4 sm:p-5 backdrop-blur-md transition-all duration-300 hover:border-primary-red/40 hover:bg-zinc-900/70 hover:shadow-[0_12px_36px_rgba(0,0,0,0.45)]"
      >
        {/* Left: Rich Details */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Meta Badges Row */}
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <VegBadge />

            {item.bestseller && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 border border-amber-500/30 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-300">
                <Star size={10} className="fill-amber-300" />
                Bestseller
              </span>
            )}

            {item.spicy && (
              <span className="inline-flex items-center gap-1 rounded-full bg-primary-red/15 border border-primary-red/30 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary-red">
                <Flame size={10} />
                Spicy
              </span>
            )}

            {item.savings && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                <Sparkles size={10} />
                {item.savings}
              </span>
            )}

            {item.serves && (
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-white/45">
                <Users size={11} />
                {item.serves}
              </span>
            )}
          </div>

          {/* Title */}
          <h3
            onClick={() => (item.isCustomizable ? setShowModal(true) : undefined)}
            className={`text-lg sm:text-xl font-black tracking-tight text-white leading-snug transition-colors ${
              item.isCustomizable ? "cursor-pointer group-hover:text-primary-red" : ""
            }`}
          >
            {item.name}
          </h3>

          {/* Single-price display */}
          {!hasMultipleSizes && (
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-lg font-black text-white">₹{activePrice}</span>
              {item.subcategory && (
                <span className="text-[11px] font-medium text-white/40">
                  • {item.subcategory}
                </span>
              )}
            </div>
          )}

          {/* Description */}
          <p className="mt-2 text-[13px] leading-relaxed text-zinc-400">
            {item.description}
          </p>

          {/* Combo Includes Chips */}
          {item.includes && item.includes.length > 0 && (
            <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Combo includes">
              {item.includes.map((entry) => (
                <li
                  key={entry}
                  className="rounded-lg border border-white/10 bg-white/[0.04] px-2 py-1 text-[11px] font-medium text-zinc-300"
                >
                  {entry}
                </li>
              ))}
            </ul>
          )}

          {/* Size Selector with Upfront Prices */}
          {hasMultipleSizes && (
            <div className="mt-auto pt-4">
              <div
                className="flex flex-wrap gap-1.5"
                role="radiogroup"
                aria-label={`Select size for ${item.name}`}
              >
                {availableSizes.map((size) => {
                  const price = item.prices[size.id]!;
                  const isSelected = selectedSize === size.id;
                  return (
                    <button
                      key={size.id}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => setSelectedSize(size.id)}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-bold transition-all ${
                        isSelected
                          ? "border-primary-red bg-primary-red/20 text-white shadow-[0_0_12px_rgba(255,59,48,0.2)]"
                          : "border-white/10 bg-white/[0.03] text-white/60 hover:border-white/25 hover:text-white"
                      }`}
                    >
                      <span className={isSelected ? "text-primary-red" : "text-white/40"}>
                        {size.shortLabel}
                      </span>
                      <span>₹{price}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Customizable hint */}
          {item.isCustomizable && (
            <p className="mt-2.5 text-[10px] font-bold uppercase tracking-wider text-white/30">
              Customisable • Crust, Cheese, Spice &amp; Toppings
            </p>
          )}
        </div>

        {/* Right: Image / Fallback Tile + Action Button */}
        <div className="relative flex w-28 sm:w-36 flex-shrink-0 flex-col items-center">
          <div
            onClick={() => setShowModal(true)}
            className="relative aspect-square w-full cursor-pointer overflow-hidden rounded-2xl border border-white/10 bg-zinc-900"
          >
            {item.image ? (
              <Image
                src={item.image}
                alt={item.name}
                fill
                sizes="(max-width: 640px) 112px, 144px"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
            ) : (
              <ItemFallbackTile iconKind={item.iconKind} category={item.category} />
            )}
          </div>

          {/* Action button overlapping image bottom edge */}
          <div className="-mt-4 z-10 w-[92%]">
            {item.isCustomizable ? (
              <button
                type="button"
                onClick={() => setShowModal(true)}
                className="w-full flex items-center justify-center gap-1.5 rounded-xl bg-white py-2 px-2 text-[11px] font-black uppercase tracking-wider text-black shadow-lg transition-all hover:bg-primary-red hover:text-white"
              >
                <SlidersHorizontal size={12} />
                Customise
              </button>
            ) : quickCartEntry ? (
              <div className="flex w-full items-center justify-between rounded-xl bg-primary-red px-2 py-1.5 text-white shadow-lg">
                <button
                  type="button"
                  onClick={() => updateQuantity(quickAddId, quickCartEntry.quantity - 1)}
                  aria-label={`Remove one ${item.name}`}
                  className="rounded-md p-1 hover:bg-black/20 transition-colors"
                >
                  <Minus size={13} />
                </button>
                <span className="text-xs font-black">{quickCartEntry.quantity}</span>
                <button
                  type="button"
                  onClick={() => updateQuantity(quickAddId, quickCartEntry.quantity + 1)}
                  aria-label={`Add one more ${item.name}`}
                  className="rounded-md p-1 hover:bg-black/20 transition-colors"
                >
                  <Plus size={13} />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleQuickAdd}
                className="w-full flex items-center justify-center gap-1 rounded-xl bg-white py-2 px-2 text-[11px] font-black uppercase tracking-wider text-black shadow-lg transition-all hover:bg-primary-red hover:text-white"
              >
                <Plus size={13} />
                Add
              </button>
            )}
          </div>

          {/* Optional subtle details link for quick-add items */}
          {!item.isCustomizable && (
            <button
              type="button"
              onClick={() => setShowModal(true)}
              className="mt-2 text-[10px] font-semibold text-white/35 hover:text-white/70 transition-colors"
            >
              Details
            </button>
          )}
        </div>
      </motion.article>

      {/* Customization / Details Modal */}
      {showModal && (
        <CustomizationModal
          item={item}
          initialSize={hasMultipleSizes ? selectedSize : undefined}
          onClose={() => setShowModal(false)}
        />
      )}
    </>
  );
}
