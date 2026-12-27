"use client";

import dynamic from "next/dynamic";
import { Loader2 } from "lucide-react";
import type { BranchesLeafletMapProps } from "./BranchesLeafletMap";

const BranchesLeafletMap = dynamic(() => import("./BranchesLeafletMap"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[380px] sm:h-[440px] lg:h-[480px] w-full flex-col items-center justify-center gap-3 rounded-2xl border border-white/10 bg-zinc-950 text-white/50">
      <Loader2 size={24} className="animate-spin text-primary-red" />
      <span className="text-xs font-bold uppercase tracking-widest">
        Loading interactive map...
      </span>
    </div>
  ),
});

export default function GoogleStoresMap(props: BranchesLeafletMapProps) {
  return <BranchesLeafletMap {...props} />;
}
