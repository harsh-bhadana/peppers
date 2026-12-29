"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen flex items-center justify-center px-6 bg-[#FAF6F0] text-[#1F1A17] font-sans">
        <div className="max-w-md w-full bg-white rounded-3xl p-8 shadow-sm border border-[#E8DFD5] text-center">
          <h1 className="text-2xl font-bold mb-2">Unexpected Error</h1>
          <p className="text-sm text-[#6B5E54] mb-6">
            The application encountered a critical error. Please reload to
            continue.
          </p>
          {error.digest && (
            <p className="text-[11px] font-mono text-[#9A8C82] mb-6">
              Reference ID: {error.digest}
            </p>
          )}
          <button
            type="button"
            onClick={reset}
            className="px-6 py-2.5 rounded-full bg-[#FF4D2D] text-white text-sm font-semibold hover:bg-[#E03D1F] transition-colors cursor-pointer"
          >
            Reload App
          </button>
        </div>
      </body>
    </html>
  );
}
