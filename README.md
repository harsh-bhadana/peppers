# Pepper's Pizza — A Brothers Alliance

A modern, animated web storefront and ordering experience for **Pepper's Pizza**, built with **Next.js 16**, **React 19**, **Tailwind CSS v4**, and **Framer Motion**.

## Features

- **Home (`/`)**: Full-bleed video hero with direct CTAs to browse the menu or find a store, visual identity gallery, dual-row food marquee, and customer reviews.
- **Interactive Menu (`/menu`)**: Sticky category filters (*Pizza, Burgers, Pasta, Sides, Combos, Drinks*), size selection, and a customization modal with crust, cheese, spice, veg toppings, and quantity controls.
- **Cart & Delivery Controls**: Slide-out cart sidebar persisted in `localStorage` with cross-tab sync, Delivery/Pickup toggle, Delhi NCR & major-city pincode serviceability check, and upfront GST/delivery fee breakdown.
- **3-Step Checkout (`/checkout`)**: Customer details, delivery address or pickup outpost selection, and payment options (*Cash on Delivery / Pay at Outpost*, simulated *UPI QR* with countdown & expiry handling, and interactive 3D-flip *Credit/Debit Card* form with Amex/Visa/Mastercard detection and validation).
- **Live Order Tracker (`/order-tracker`)**: Stage-by-stage progress simulation persisted across refreshes, rider assignment card, receipt summary, demo-mode indicator when no real order exists, and post-delivery rating modal.
- **Stores (`/stores`), About (`/about`), & Contact (`/contact`)**: Expansion map & stats, brand milestones & interactive team showcase, office map, and a validated contact form.

> **Note:** Checkout, payments (UPI & card), contact form submissions, and order tracking are currently **client-side demos** using `localStorage`.

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **UI & Styling**: React 19, Tailwind CSS v4, `lucide-react`, `next/font` (`Oswald` & `Inter`)
- **Animation**: Framer Motion
- **Language**: TypeScript (strict mode)

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the local development server |
| `npm run build` | Create a production build |
| `npm run start` | Run the production server |
| `npm run lint` | Run ESLint checks |
| `npx tsc --noEmit` | Run TypeScript type checking |
