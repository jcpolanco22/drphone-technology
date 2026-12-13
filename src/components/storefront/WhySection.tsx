"use client";

import { useStore } from "@/lib/store-context";

export default function WhySection() {
  const { settings } = useStore();
  if (!settings.showSections.why) return null;

  return (
    <section className="py-12 bg-white border-t border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h2 className="text-2xl font-bold text-gray-900">{settings.whyTitle}</h2>
        <p className="text-gray-500 mt-2 max-w-2xl mx-auto">{settings.whySubtitle}</p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-8">
          {settings.stats.map((s, i) => (
            <div key={i} className="flex flex-col items-center space-y-2 bg-gray-50 rounded-2xl p-6 border border-gray-100">
              <div className="text-3xl">{s.icon}</div>
              <div className="text-xl font-bold text-blue-600">{s.value}</div>
              <div className="text-xs text-gray-500 font-medium">{s.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
