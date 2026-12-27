"use client";

interface GoogleStoresMapProps {
  query?: string;
  zoom?: number;
  title?: string;
}

export default function GoogleStoresMap({
  query = "Peppers Pizza,Delhi,India",
  zoom = 10,
  title = "Peppers Pizza store locations map",
}: GoogleStoresMapProps) {
  const src = `https://maps.google.com/maps?width=100%25&height=600&hl=en&q=${encodeURIComponent(
    query
  )}&t=&z=${zoom}&ie=UTF8&iwloc=B&output=embed`;

  return (
    <section className="relative w-full overflow-hidden rounded-2xl border border-white/10 bg-zinc-950 shadow-2xl">
      <div className="h-[380px] sm:h-[440px] lg:h-[480px] w-full relative overflow-hidden">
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
          className="border-0 w-full h-full"
        ></iframe>
      </div>
    </section>
  );
}
