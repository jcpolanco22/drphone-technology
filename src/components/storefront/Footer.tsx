"use client";

import { useStore } from "@/lib/store-context";

export default function Footer() {
  const { settings, categories, setActiveCategory } = useStore();

  const go = (slug: string) => {
    setActiveCategory(slug);
    document.getElementById("catalogo")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <footer id="contacto" className="bg-gray-900 text-white py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center space-x-3 mb-4">
              <span className="w-10 h-10 bg-gradient-to-r from-blue-600 to-cyan-500 rounded-lg flex items-center justify-center text-xl">
                📱
              </span>
              <span className="font-bold text-white text-lg">{settings.storeName}</span>
            </div>
            <p className="text-gray-400 text-sm">Tu tienda de tecnología de confianza. Los mejores dispositivos al mejor precio.</p>
            <p className="text-gray-500 text-xs mt-3">{settings.tagline}</p>
          </div>
          <div>
            <h4 className="font-semibold mb-4">Categorías</h4>
            <ul className="space-y-2 text-gray-400 text-sm">
              {categories.slice(0, 6).map((c) => (
                <li key={c.slug}>
                  <button onClick={() => go(c.slug)} className="hover:text-white transition-colors">
                    {c.icon} {c.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-4">Soporte</h4>
            <ul className="space-y-2 text-gray-400 text-sm">
              <li><a href={`mailto:${settings.email}`} className="hover:text-white transition-colors">Contacto</a></li>
              <li><span className="hover:text-white transition-colors cursor-pointer">Envíos</span></li>
              <li><span className="hover:text-white transition-colors cursor-pointer">Devoluciones</span></li>
              <li><span className="hover:text-white transition-colors cursor-pointer">Garantía</span></li>
              <li><a href="/admin" className="hover:text-white transition-colors">⚙️ Panel Admin</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-4">Contacto</h4>
            <ul className="space-y-2 text-gray-400 text-sm">
              <li>📧 {settings.email}</li>
              <li>📞 {settings.phone}</li>
              <li>📍 {settings.address}</li>
              <li className="pt-2">
                <a
                  href={`https://wa.me/${settings.whatsapp.replace(/[^0-9]/g, "")}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-block bg-[#25D366] text-white text-xs font-bold px-4 py-2 rounded-full hover:opacity-90"
                >
                  💬 WhatsApp directo
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-gray-800 mt-12 pt-8 text-center text-gray-400 text-sm">
          © {new Date().getFullYear()} {settings.storeName}. Todos los derechos reservados. · Hecho con ❤️ en República Dominicana
        </div>
      </div>
    </footer>
  );
}
