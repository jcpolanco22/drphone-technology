"use client";

import Link from "next/link";
import { useState } from "react";

export default function AdminLogin({ onLogin }: { onLogin: () => void }) {
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const j = await res.json();
      if (!res.ok) {
        setError(j.error || "Error");
      } else {
        onLogin();
      }
    } catch {
      setError("Error de conexión");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-zoom-in">
        <div className="bg-gradient-to-r from-blue-600 to-cyan-500 p-8 text-center">
          <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center text-3xl mx-auto mb-3">⚙️</div>
          <h1 className="text-2xl font-bold text-white">Panel Administrador</h1>
          <p className="text-blue-100 text-sm mt-1">Drphone technology · Acceso restringido</p>
        </div>
        <form onSubmit={submit} className="p-8 space-y-4">
          <div>
            <label className="text-sm font-semibold text-gray-700">Contraseña de administrador</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="mt-1 w-full border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
              autoFocus
            />
          </div>
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl px-4 py-3">⚠️ {error}</div>
          )}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-3 rounded-xl font-semibold hover:bg-blue-700 disabled:opacity-60"
          >
            {loading ? "Verificando..." : "🔓 Iniciar sesión"}
          </button>
          <p className="text-xs text-gray-400 text-center">
            Contraseña inicial: <code className="bg-gray-100 px-1.5 py-0.5 rounded">admin123</code> · Cámbiala en Ajustes
          </p>
          <Link href="/" className="block text-center text-sm text-blue-600 hover:underline">← Volver a la tienda</Link>
        </form>
      </div>
    </div>
  );
}
