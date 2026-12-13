import { db } from "@/db";
import { settings, adminSessions } from "@/db/schema";
import { ensureSeeded } from "@/lib/seed";
import { newToken, ADMIN_COOKIE } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    await ensureSeeded();
  } catch {}
  try {
    const body = await req.json();
    const password = String(body.password || "");
    const rows = await db.select().from(settings).limit(1);
    const expected = rows[0]?.adminPassword || process.env.ADMIN_PASSWORD || "admin123";
    if (!password || password !== expected) {
      return Response.json({ error: "Contraseña incorrecta" }, { status: 401 });
    }
    const token = newToken();
    const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24 * 7); // 7 días
    await db.insert(adminSessions).values({ token, expiresAt });
    const res = Response.json({ ok: true });
    res.headers.append(
      "Set-Cookie",
      `${ADMIN_COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${60 * 60 * 24 * 7}`
    );
    return res;
  } catch (e) {
    console.error(e);
    return Response.json({ error: "Error" }, { status: 500 });
  }
}
