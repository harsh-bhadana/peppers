import Link from "next/link";

export default function NotFound() {
  return (
    <main className="min-h-screen bg-black flex flex-col items-center justify-center px-6 text-center">
      <p className="text-xs font-black uppercase tracking-[0.5em] text-primary-red mb-4">
        Lost In The Kingdom
      </p>
      <h1 className="text-8xl md:text-[10rem] font-black tracking-tighter text-white leading-none">
        4<span className="text-primary-red">0</span>4
      </h1>
      <p className="mt-4 text-sm font-bold uppercase tracking-widest text-white/50 max-w-md">
        The page you are looking for doesn&apos;t exist or has been moved.
      </p>
      <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
        <Link
          href="/"
          className="px-8 py-4 rounded-xl bg-primary-red text-white text-xs font-black uppercase tracking-[0.25em] hover:bg-white hover:text-black transition-colors duration-300"
        >
          Back Home
        </Link>
        <Link
          href="/menu"
          className="px-8 py-4 rounded-xl border border-white/20 text-white text-xs font-black uppercase tracking-[0.25em] hover:border-white hover:bg-white/10 transition-colors duration-300"
        >
          Browse Menu
        </Link>
      </div>
    </main>
  );
}
