import { db } from "@/db";
import { adminSessions } from "@/db/schema";
import { ADMIN_COOKIE, getAdminToken } from "@/lib/auth";
import { eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function POST() {
  try {
    const token = await getAdminToken();
    if (token) {
      await db.delete(adminSessions).where(eq(adminSessions.token, token));
    }
  } catch {}
  const res = Response.json({ ok: true });
  res.headers.append("Set-Cookie", `${ADMIN_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`);
  return res;
}
