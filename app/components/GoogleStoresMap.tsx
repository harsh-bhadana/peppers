"use client";

interface GoogleStoresMapProps {
  query?: string;
  zoom?: number;
  title?: string;
}

export default function GoogleStoresMap({
  query = "Peppers Pizza, Delhi NCR, India",
  zoom = 10,
  title = "Peppers Pizza store locations map",
}: GoogleStoresMapProps) {
  const src = `https://maps.google.com/maps?width=100%25&height=600&hl=en&q=${encodeURIComponent(
    query
  )}&t=&z=${zoom}&ie=UTF8&iwloc=B&output=embed`;

  return (
    <section className="relative w-full overflow-hidden rounded-2xl border border-white/10 bg-zinc-950 shadow-2xl">
      <div className="h-[340px] sm:h-[400px] lg:h-[420px] w-full relative group overflow-hidden">
        <iframe
          key={src}
          title={title}
          width="100%"
          height="100%"
          frameBorder="0"
          scrolling="no"
          marginHeight={0}
          marginWidth={0}
          src={src}
          loading="lazy"
          className="border-0 w-full h-full grayscale-[0.4] transition-all duration-500 ease-in-out group-hover:grayscale-0"
        ></iframe>

        {/* Subtle overlay */}
        <div className="absolute inset-0 pointer-events-none bg-black/10 group-hover:bg-transparent transition-colors duration-500" />
      </div>
    </section>
  );
}
