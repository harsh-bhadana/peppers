"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { Home, UtensilsCrossed, MapPin, PackageCheck, ShoppingBag } from "lucide-react";
import { useCart } from "../context/CartContext";
import { useDelivery } from "../context/DeliveryContext";

const NAV_ITEMS = [
  { href: "/", label: "Home", Icon: Home },
  { href: "/menu", label: "Menu", Icon: UtensilsCrossed },
  { href: "/stores", label: "Stores", Icon: MapPin },
  { href: "/order-tracker", label: "Track", Icon: PackageCheck },
] as const;

export default function MobileBottomNav() {
  const pathname = usePathname();
  const { itemCount, setIsCartOpen } = useCart();
  const { orderStage } = useDelivery();
  const hasActiveOrder = orderStage !== null && orderStage !== "delivered";

  return (
    <nav
      aria-label="Mobile quick navigation"
      className="vt-bottom-nav fixed bottom-0 inset-x-0 z-50 md:hidden border-t border-white/10 bg-black/85 backdrop-blur-2xl pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid grid-cols-5 items-center h-16 px-2">
        {NAV_ITEMS.map(({ href, label, Icon }) => {
          const isActive = pathname === href;
          const showOrderDot = href === "/order-tracker" && hasActiveOrder;

          return (
            <Link
              key={href}
              href={href}
              className={`relative flex flex-col items-center justify-center gap-1 h-full rounded-xl transition-colors active:scale-95 ${
                isActive ? "text-primary-red" : "text-white/50 hover:text-white/80"
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="bottom-nav-pill"
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  className="absolute inset-x-2 top-1.5 bottom-1.5 rounded-xl bg-primary-red/10 border border-primary-red/20 -z-10"
                />
              )}
              <span className="relative">
                <Icon size={20} strokeWidth={isActive ? 2.4 : 1.9} />
                {showOrderDot && (
                  <span className="absolute -top-0.5 -right-1 h-2 w-2 rounded-full bg-green-400 ring-2 ring-black animate-pulse" />
                )}
              </span>
              <span className="text-[10px] font-bold tracking-wide leading-none">
                {label}
              </span>
            </Link>
          );
        })}

        <button
          type="button"
          onClick={() => setIsCartOpen(true)}
          aria-label={`Open cart (${itemCount} items)`}
          className="relative flex flex-col items-center justify-center gap-1 h-full rounded-xl text-white/60 hover:text-primary-red transition-colors active:scale-95"
        >
          <span className="relative">
            <ShoppingBag size={20} strokeWidth={1.9} />
            {itemCount > 0 && (
              <span className="absolute -top-1.5 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-primary-red text-white text-[9px] font-black flex items-center justify-center shadow-[0_0_8px_#ff3b30]">
                {itemCount}
              </span>
            )}
          </span>
          <span className="text-[10px] font-bold tracking-wide leading-none">
            Cart
          </span>
        </button>
      </div>
    </nav>
  );
}
