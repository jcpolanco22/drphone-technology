"use client";

import { useStore } from "@/lib/store-context";

export default function Header() {
  const { settings, cart, setCartOpen, search, setSearch, setActiveCategory, wishlist } = useStore();
  const count = cart.reduce((a, i) => a + i.qty, 0);

  return (
    <header className="sticky top-0 z-40 bg-white shadow-sm">
      {settings.announcement ? (
        <div className="bg-gradient-to-r from-blue-700 via-blue-600 to-cyan-600 text-white text-center text-xs sm:text-sm py-2 px-4 font-medium">
          {settings.announcement}
        </div>
      ) : null}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <a href="#" className="flex items-center space-x-3" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); }}>
            <span className="w-10 h-10 bg-gradient-to-r from-blue-600 to-cyan-500 rounded-lg flex items-center justify-center text-xl">
              📱
            </span>
            <span className="leading-tight">
              <span className="block font-extrabold text-gray-900 text-base sm:text-lg">{settings.storeName}</span>
              <span className="hidden sm:block text-[11px] text-blue-600 font-semibold tracking-wide uppercase">
                Tecnología de confianza
              </span>
            </span>
          </a>

          <div className="hidden md:flex flex-1 max-w-md mx-8">
            <div className="relative w-full">
              <svg className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar productos..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
              />
            </div>
          </div>

          <div className="hidden md:flex items-center space-x-6">
            <a href="#catalogo" className="text-gray-600 hover:text-blue-600 transition-colors text-sm font-medium">Catálogo</a>
            <a href="#categorias" className="text-gray-600 hover:text-blue-600 transition-colors text-sm font-medium">Categorías</a>
            <a href="#contacto" className="text-gray-600 hover:text-blue-600 transition-colors text-sm font-medium">Contacto</a>
          </div>

          <div className="flex items-center space-x-3">
            <span className="relative text-gray-600 hover:text-blue-600 transition-colors cursor-pointer" title="Favoritos">
              <svg className="w-6 h-6" fill={wishlist.length ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
              {wishlist.length > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </span>
            <button onClick={() => setCartOpen(true)} className="relative text-gray-600 hover:text-blue-600 transition-colors" title="Carrito">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              {count > 0 && (
                <span className="absolute -top-2 -right-2 bg-blue-600 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
                  {count}
                </span>
              )}
            </button>
            <a
              href="/admin"
              className="hidden sm:inline-flex text-xs font-semibold text-gray-500 hover:text-blue-600 border border-gray-200 hover:border-blue-400 rounded-full px-3 py-1.5 transition-colors"
              title="Acceso administrador"
            >
              ⚙️ Admin
            </a>
          </div>
        </div>
      </div>
      <div className="md:hidden bg-white border-t px-4 py-3">
        <div className="relative w-full">
          <svg className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar productos..."
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
          />
        </div>
        <div className="flex gap-2 mt-2 overflow-x-auto nice-scroll">
          {(["all", "smartphones", "audio", "wearables"] as const).map((c) => (
            <button
              key={c}
              onClick={() => { setActiveCategory(c); document.getElementById("catalogo")?.scrollIntoView({ behavior: "smooth" }); }}
              className="whitespace-nowrap text-xs font-medium px-3 py-1.5 rounded-full border border-gray-200 text-gray-600"
            >
              {c === "all" ? "Todos" : c}
            </button>
          ))}
        </div>
      </div>
    </header>
  );
}
