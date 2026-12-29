"use client";

import Link from "next/link";
import { AlertTriangle, RotateCcw, Home } from "lucide-react";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-6 py-20 bg-[#FAF6F0]">
      <div className="max-w-md w-full bg-white rounded-3xl p-8 shadow-sm border border-[#E8DFD5] text-center">
        <div className="w-14 h-14 mx-auto mb-5 rounded-2xl bg-[#FFF0EC] text-[#FF4D2D] flex items-center justify-center">
          <AlertTriangle className="w-7 h-7" />
        </div>
        <h1 className="text-2xl font-bold text-[#1F1A17] mb-2">
          Something went wrong
        </h1>
        <p className="text-sm text-[#6B5E54] mb-6 leading-relaxed">
          We ran into an unexpected hiccup while loading this page. Try again or
          head back to the homepage.
        </p>
        {error.digest && (
          <p className="text-[11px] font-mono text-[#9A8C82] mb-6">
            Reference ID: {error.digest}
          </p>
        )}
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#FF4D2D] text-white text-sm font-semibold hover:bg-[#E03D1F] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Try Again
          </button>
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#F3ECE4] text-[#1F1A17] text-sm font-semibold hover:bg-[#E8DFD5] transition-colors"
          >
            <Home className="w-4 h-4" />
            Go Home
          </Link>
        </div>
      </div>
    </div>
  );
}
