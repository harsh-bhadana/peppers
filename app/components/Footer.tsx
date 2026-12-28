"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { Instagram, Facebook } from "lucide-react";
import SocialIconWithPreview from "./SocialIconWithPreview";
import AnimatedAppIcon from "./AnimatedAppIcon";

const XIcon = ({ size = 20 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z" />
  </svg>
);

const EXPERIENCE_LINKS = [
  { label: "Home", href: "/" },
  { label: "Menu", href: "/menu" },
  { label: "Stores", href: "/stores" },
  { label: "Track Order", href: "/order-tracker" },
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/contact" },
] as const;

const LEGAL_LINKS = [
  { label: "Privacy Policy", href: "#" },
  { label: "Terms of Service", href: "#" },
  { label: "Cookie Policy", href: "#" },
] as const;

export default function Footer() {
  const [hoveredAppStore, setHoveredAppStore] = useState<string | null>(null);

  return (
    <footer className="w-full bg-black text-white/60 border-t border-white/10">
      <div className="container mx-auto px-5 sm:px-6 pt-10 pb-8 md:pt-14 md:pb-10">
        {/* Main Layout: stacked compactly on mobile, 4-column grid on desktop */}
        <div className="flex flex-col gap-8 md:grid md:grid-cols-12 md:gap-10">
          {/* Brand + Tagline + Socials (compact header on mobile) */}
          <div className="flex flex-col gap-4 md:col-span-4">
            <Link href="/" className="inline-flex w-fit items-center">
              <Image
                src="/assets/shared/logo.png"
                alt="Pepper's Pizza Logo"
                width={400}
                height={150}
                className="h-14 sm:h-16 w-auto"
              />
            </Link>
            <p className="text-sm leading-relaxed text-white/55 max-w-xs">
              Crafting 100% vegetarian pizza experiences with a brothers&apos; alliance.
              Quality ingredients, bold flavors, freshly baked.
            </p>
            <div className="flex items-center gap-3 pt-1">
              <SocialIconWithPreview
                icon={<Instagram size={18} />}
                href="#"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] transition-all duration-300"
                brandColor="text-[#E4405F] border-[#E4405F]/50"
                glowColor="rgba(228, 64, 95, 0.4)"
              />
              <SocialIconWithPreview
                icon={<XIcon size={16} />}
                href="#"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] transition-all duration-300"
                brandColor="text-white border-white/50"
                glowColor="rgba(255, 255, 255, 0.4)"
              />
              <SocialIconWithPreview
                icon={<Facebook size={18} />}
                href="#"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] transition-all duration-300"
                brandColor="text-[#1877F2] border-[#1877F2]/50"
                glowColor="rgba(24, 119, 242, 0.4)"
              />
            </div>
          </div>

          {/* 2-Column Link Grid on Mobile, 2 Separate Columns on Desktop */}
          <div className="grid grid-cols-2 gap-6 border-t border-white/10 pt-7 md:col-span-5 md:border-t-0 md:pt-0">
            {/* Experience Links */}
            <div className="flex flex-col gap-3">
              <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-white">
                Explore
              </h4>
              <ul className="flex flex-col gap-1 text-sm">
                {EXPERIENCE_LINKS.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="inline-block py-1.5 text-white/60 transition-colors hover:text-primary-red active:text-primary-red"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Legal Links */}
            <div className="flex flex-col gap-3">
              <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-white">
                Legal
              </h4>
              <ul className="flex flex-col gap-1 text-sm">
                {LEGAL_LINKS.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="inline-block py-1.5 text-white/60 transition-colors hover:text-primary-red active:text-primary-red"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* App Store Badges: 2-Column Row on Mobile, Stacked on Desktop */}
          <div className="flex flex-col gap-3 border-t border-white/10 pt-7 md:col-span-3 md:border-t-0 md:pt-0">
            <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-white">
              Get the App
            </h4>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-1">
              <Link
                href="#"
                className="flex items-center justify-center md:justify-start gap-2.5 px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 hover:border-primary-red/50 transition-all group overflow-hidden relative active:scale-95"
                onMouseEnter={() => setHoveredAppStore("apple")}
                onMouseLeave={() => setHoveredAppStore(null)}
              >
                <AnimatedAppIcon type="apple" isHovered={hoveredAppStore === "apple"} />
                <div className="flex flex-col relative z-10 leading-tight">
                  <span className="text-[9px] font-medium text-white/45 group-hover:text-primary-red/80 transition-colors">
                    Download on
                  </span>
                  <span className="text-xs font-black text-white group-hover:text-primary-red transition-colors">
                    App Store
                  </span>
                </div>
              </Link>
              <Link
                href="#"
                className="flex items-center justify-center md:justify-start gap-2.5 px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 hover:border-primary-red/50 transition-all group overflow-hidden relative active:scale-95"
                onMouseEnter={() => setHoveredAppStore("android")}
                onMouseLeave={() => setHoveredAppStore(null)}
              >
                <AnimatedAppIcon type="android" isHovered={hoveredAppStore === "android"} />
                <div className="flex flex-col relative z-10 leading-tight">
                  <span className="text-[9px] font-medium text-white/45 group-hover:text-primary-red/80 transition-colors">
                    Get it on
                  </span>
                  <span className="text-xs font-black text-white group-hover:text-primary-red transition-colors">
                    Google Play
                  </span>
                </div>
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom Copyright Strip */}
        <div className="mt-8 flex flex-col items-center justify-between gap-2 border-t border-white/10 pt-6 text-center text-[11px] text-white/45 md:mt-10 md:flex-row md:text-left">
          <p>© 2026 Pepper&apos;s Pizza — A Brothers Alliance. All Rights Reserved.</p>
          <p className="text-white/35">
            100% Vegetarian • Freshly Baked in North India
          </p>
        </div>
      </div>
    </footer>
  );
}
