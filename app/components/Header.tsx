"use client";

import Link from "next/link";
import Image from "next/image";
import { Instagram, Facebook, Menu, X, ShoppingCart } from "lucide-react";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { motion, AnimatePresence, useScroll, useMotionValueEvent } from "framer-motion";
import SocialIconWithPreview from "./SocialIconWithPreview";
import { useCart } from "../context/CartContext";
import Portal from "./Portal";

const XIcon = ({ size = 20 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
    <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z"/>
  </svg>
);

export default function Header() {
  const pathname = usePathname();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [hoveredLink, setHoveredLink] = useState<string | null>(null);

  const { itemCount, setIsCartOpen } = useCart();
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, "change", (latest) => {
    if (latest > 50) {
      setIsScrolled(true);
    } else {
      setIsScrolled(false);
    }
  });

  const navLinks = [
    { name: "Home", href: "/" },
    { name: "Menu", href: "/menu" },
    { name: "Stores", href: "/stores" },
    { name: "About", href: "/about" },
    { name: "Contact", href: "/contact" },
  ];

  const headerVariants = {
    top: {
      backgroundColor: "rgba(0, 0, 0, 0.35)",
      borderColor: "rgba(255, 255, 255, 0.06)",
    },
    scrolled: {
      backgroundColor: "rgba(0, 0, 0, 0.85)",
      borderColor: "rgba(255, 255, 255, 0.12)",
    },
  };

  const menuVariants = {
    closed: {
      opacity: 0,
      scale: 1.1,
      rotateX: -10,
      y: 20
    },
    open: {
      opacity: 1,
      scale: 1,
      rotateX: 0,
      y: 0,
      transition: {
        duration: 0.5,
        staggerChildren: 0.1,
        ease: [0.16, 1, 0.3, 1] as const
      }
    }
  };

  const linkVariants = {
    closed: { y: 20, opacity: 0 },
    open: {
      y: 0,
      opacity: 1
    }
  };

  return (
    <motion.header
      initial={false}
      animate={isScrolled ? "scrolled" : "top"}
      variants={headerVariants}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className="fixed top-0 z-50 h-20 w-full backdrop-blur-xl border-b flex items-center"
    >
      <div className="container mx-auto flex items-center justify-between px-6">
        {/* Logo */}
        <div className="flex-1">
          <Link href="/" className="group inline-flex items-center gap-2">
            <Image
              src="/assets/shared/logo.png"
              alt="Peppers Logo"
              width={500}
              height={180}
              className="h-14 sm:h-16 w-auto transition-transform duration-300 group-hover:drop-shadow-[0_0_15px_rgba(255,255,255,0.3)] group-active:scale-95"
              priority
            />
          </Link>
        </div>

        {/* Navigation - Desktop */}
        <nav
          aria-label="Primary navigation"
          className="hidden flex-1 justify-center md:flex relative"
        >
          <ul className="flex items-center gap-1 rounded-full border border-white/10 bg-black/50 p-1 backdrop-blur-xl text-[11px] font-black tracking-[0.16em] uppercase relative">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              const isHovered = hoveredLink === link.href;

              return (
                <li
                  key={link.href}
                  className="relative"
                  onMouseEnter={() => setHoveredLink(link.href)}
                  onMouseLeave={() => setHoveredLink(null)}
                >
                  <Link
                    href={link.href}
                    aria-current={isActive ? "page" : undefined}
                    className={`relative z-10 flex items-center justify-center rounded-full px-4 py-2 transition-all duration-200 active:scale-95 whitespace-nowrap ${
                      isActive
                        ? "text-white"
                        : isHovered
                        ? "text-white"
                        : "text-white/60"
                    }`}
                  >
                    {link.name}
                  </Link>

                  {/* Smooth Gliding Active Indicator */}
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-pill"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                      className="absolute inset-0 z-0 rounded-full bg-primary-red shadow-[0_0_18px_rgba(255,59,48,0.45)]"
                    />
                  )}

                  {/* Separate Hover Highlight (doesn't interrupt active pill glide) */}
                  <AnimatePresence>
                    {isHovered && !isActive && (
                      <motion.span
                        initial={{ opacity: 0, scale: 0.94 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.94 }}
                        transition={{ duration: 0.16 }}
                        className="absolute inset-0 z-0 rounded-full bg-white/10"
                      />
                    )}
                  </AnimatePresence>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Actions & Social Media - Desktop */}
        <div className="hidden md:flex flex-1 justify-end items-center gap-6">
          <Link href="/menu" className="relative group overflow-hidden px-6 py-2 border border-primary-red/50 hover:border-primary-red text-primary-red transition-all duration-300">
            <span className="relative z-10 text-[10px] font-black tracking-widest uppercase">Order Now</span>
            <div className="absolute inset-0 bg-primary-red/20 translate-y-[100%] group-hover:translate-y-0 transition-transform duration-300 ease-out" />
          </Link>

          {/* Cart Icon with Pulse */}
          <button 
            type="button"
            onClick={() => setIsCartOpen(true)}
            aria-label={`Open cart (${itemCount} items)`}
            className="relative group p-2 text-white/60 hover:text-primary-red transition-colors"
          >
            <ShoppingCart size={18} />
            {itemCount > 0 && (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute -top-1 -right-1 w-4 h-4 bg-primary-red text-white text-[8px] font-black flex items-center justify-center rounded-full shadow-[0_0_10px_#ff3b30]"
              >
                {itemCount}
              </motion.span>
            )}
          </button>

          <div className="w-px h-6 bg-white/10 mx-2" />

          <div className="flex items-center gap-4">
            <SocialIconWithPreview 
              icon={<Instagram size={18} />} 
              href="#" 
              brandColor="hover:text-[#E4405F]"
              glowColor="rgba(228, 64, 95, 0.6)"
            />
            <SocialIconWithPreview 
              icon={<XIcon size={16} />} 
              href="#" 
              brandColor="hover:text-white"
              glowColor="rgba(255, 255, 255, 0.6)"
            />
          </div>
        </div>

        {/* Mobile Toggle */}
        <div className="flex md:hidden items-center z-[60] gap-4">
          <button 
            type="button"
            onClick={() => setIsCartOpen(true)}
            aria-label={`Open cart (${itemCount} items)`}
            className="relative p-2 text-white/60"
          >
            <ShoppingCart size={24} />
            {itemCount > 0 && (
              <span className="absolute top-0 right-0 w-4 h-4 bg-primary-red text-white text-[8px] font-black flex items-center justify-center rounded-full">
                {itemCount}
              </span>
            )}
          </button>
          <button 
            type="button"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label={isMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            className="p-2 text-white"
          >
            {isMenuOpen ? <X size={28} /> : <Menu size={28} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Overlay (Portaled out of header backdrop-filter block) */}
      <Portal>
        <AnimatePresence>
          {isMenuOpen && (
            <motion.div
              initial="closed"
              animate="open"
              exit="closed"
              variants={menuVariants}
              className="fixed inset-0 z-[120] bg-black/95 backdrop-blur-3xl md:hidden overflow-y-auto"
            >
              <button
                type="button"
                onClick={() => setIsMenuOpen(false)}
                aria-label="Close navigation menu"
                className="fixed top-6 right-6 z-[130] p-2.5 rounded-full border border-white/15 bg-white/5 text-white hover:bg-primary-red hover:border-primary-red transition-colors"
              >
                <X size={24} />
              </button>

              <div className="flex flex-col min-h-full justify-center px-10 py-24">
                <nav aria-label="Mobile full navigation">
                  <ul className="flex flex-col gap-6">
                    {navLinks.map((link) => {
                      const isActive = pathname === link.href;
                      return (
                        <motion.li
                          key={link.href}
                          variants={linkVariants}
                        >
                          <Link
                            href={link.href}
                            onClick={() => setIsMenuOpen(false)}
                            className={`text-5xl font-black uppercase tracking-tighter transition-all ${
                              isActive ? "text-primary-red" : "text-white hover:text-primary-red"
                            }`}
                          >
                            {link.name}
                          </Link>
                        </motion.li>
                      );
                    })}
                  </ul>
                </nav>

                <motion.div
                  variants={linkVariants}
                  className="mt-14"
                >
                  <Link
                    href="/menu"
                    onClick={() => setIsMenuOpen(false)}
                    className="block w-full text-center py-4 bg-primary-red text-white text-sm font-black tracking-widest uppercase hover:bg-white hover:text-black transition-colors duration-300 rounded-xl"
                  >
                    Start Your Order
                  </Link>
                </motion.div>

                <motion.div
                  variants={linkVariants}
                  className="mt-12 flex gap-10 items-center justify-center"
                >
                  <a href="#" aria-label="Instagram" className="text-white/40 hover:text-[#E4405F] transition-colors"><Instagram size={28} /></a>
                  <a href="#" aria-label="X" className="text-white/40 hover:text-white transition-colors"><XIcon size={24} /></a>
                  <a href="#" aria-label="Facebook" className="text-white/40 hover:text-[#1877F2] transition-colors"><Facebook size={28} /></a>
                </motion.div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </Portal>
    </motion.header>
  );
}
