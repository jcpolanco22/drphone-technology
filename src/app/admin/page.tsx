"use client";

import { useEffect, useState } from "react";
import AdminLogin from "@/components/admin/AdminLogin";
import AdminPanel from "@/components/admin/AdminPanel";

export default function AdminPage() {
  const [auth, setAuth] = useState<boolean | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/admin/me", { cache: "no-store" });
        const j = await res.json();
        if (active) setAuth(Boolean(j.authenticated));
      } catch {
        if (active) setAuth(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  if (auth === null) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-white font-semibold animate-pulse">Verificando acceso...</div>
      </div>
    );
  }

  if (!auth) {
    return <AdminLogin onLogin={() => setAuth(true)} />;
  }

  return <AdminPanel onLogout={() => setAuth(false)} />;
}
