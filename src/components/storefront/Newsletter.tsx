"use client";

import { useState } from "react";
import { useStore } from "@/lib/store-context";

export default function Newsletter() {
  const { settings, showToast } = useStore();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  if (!settings.showSections.newsletter) return null;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes("@")) {
      showToast("⚠️ Ingresa un correo válido");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (res.ok) {
        showToast("✅ ¡Suscripción exitosa!");
        setEmail("");
      } else {
        showToast("⚠️ No se pudo suscribir");
      }
    } catch {
      showToast("⚠️ Error de conexión");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="py-16 bg-gradient-to-r from-blue-600 to-cyan-500">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h2 className="text-3xl font-bold text-white mb-4">¡Suscríbete a nuestro Newsletter!</h2>
        <p className="text-blue-100 mb-8 max-w-2xl mx-auto">
          Recibe las últimas noticias, ofertas exclusivas y lanzamientos de nuevos productos directamente en tu correo.
        </p>
        <form onSubmit={submit} className="flex flex-col sm:flex-row gap-4 justify-center max-w-md mx-auto">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="tu@correo.com"
            className="flex-1 px-6 py-3 rounded-full focus:outline-none focus:ring-2 focus:ring-white text-gray-900"
          />
          <button
            type="submit"
            disabled={loading}
            className="bg-gray-900 text-white px-8 py-3 rounded-full font-semibold hover:bg-gray-800 transition-colors disabled:opacity-60"
          >
            {loading ? "..." : "Suscribirse"}
          </button>
        </form>
      </div>
    </section>
  );
}
