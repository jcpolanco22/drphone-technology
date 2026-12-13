"use client";

import { useStore } from "@/lib/store-context";
import { whatsappLink } from "@/lib/format";

export default function WhatsAppButton() {
  const { settings } = useStore();
  return (
    <a
      href={whatsappLink(settings.whatsapp, "Hola, necesito información sobre sus productos")}
      target="_blank"
      rel="noreferrer"
      className="fixed bottom-6 right-6 z-50 flex items-center justify-center w-16 h-16 bg-[#25D366] text-white rounded-full shadow-2xl hover:scale-110 transition-transform duration-300 group"
      title="Chat on WhatsApp"
    >
      <span className="text-3xl">💬</span>
      <span className="absolute right-20 bg-gray-800 text-white text-sm px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 whitespace-nowrap pointer-events-none">
        ¡Chatea con nosotros!
      </span>
    </a>
  );
}
