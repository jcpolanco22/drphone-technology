"use client";

import { useStore } from "@/lib/store-context";
import { whatsappLink } from "@/lib/format";

export default function Hero() {
  const { settings, setActiveCategory } = useStore();

  if (!settings.showSections.hero) return null;

  const goCatalog = () => {
    setActiveCategory("all");
    document.getElementById("catalogo")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section className="relative bg-gray-900 text-white py-16 lg:py-24 overflow-hidden">
      {/* Fondo futurista con equipos tecnológicos */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/hero-tech-bg.jpg"
        alt=""
        aria-hidden
        className="absolute inset-0 w-full h-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-gray-900/95 via-blue-950/85 to-gray-900/80" />
      <div className="absolute inset-0 bg-gradient-to-t from-gray-900/70 via-transparent to-gray-900/40" />
      <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_20%_50%,rgba(59,130,246,0.35),transparent_50%)]" />
      <div className="absolute top-0 right-0 w-full h-full bg-[radial-gradient(circle_at_80%_20%,rgba(6,182,212,0.35),transparent_50%)]" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
        <span className="inline-block text-xs sm:text-sm font-semibold bg-white/10 border border-white/30 rounded-full px-4 py-1.5 mb-6 backdrop-blur-sm">
          {settings.heroBadge}
        </span>
        <h1 className="text-4xl lg:text-5xl font-bold mb-4 leading-tight drop-shadow-lg">{settings.heroTitle}</h1>
        <p className="text-blue-100 mb-8 max-w-2xl mx-auto drop-shadow">{settings.heroSubtitle}</p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center max-w-md mx-auto">
          <button
            onClick={goCatalog}
            className="bg-white text-blue-600 px-8 py-3 rounded-full font-semibold hover:bg-gray-100 transition-colors shadow-xl"
          >
            {settings.heroCta1}
          </button>
          <a
            href={whatsappLink(settings.whatsapp, "Hola, necesito información sobre sus productos")}
            target="_blank"
            rel="noreferrer"
            className="border-2 border-white/30 hover:border-white hover:bg-white/10 px-6 py-3 rounded-full font-semibold transition-all text-center backdrop-blur-sm"
          >
            {settings.heroCta2}
          </a>
        </div>

        {settings.showSections.trustBadges && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-12 max-w-3xl mx-auto">
            {settings.trustBadges.map((b, i) => (
              <div key={i} className="rounded-2xl shadow-2xl shadow-blue-500/20 border border-white/10 bg-white/5 backdrop-blur-sm p-4">
                <div className="text-2xl mb-1">{b.icon}</div>
                <div className="font-bold text-white text-sm">{b.title}</div>
                <div className="text-blue-100 text-xs">{b.subtitle}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
