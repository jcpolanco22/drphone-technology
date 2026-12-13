import { cookies } from "next/headers";
import { db } from "@/db";
import { adminSessions } from "@/db/schema";
import { eq } from "drizzle-orm";

export const ADMIN_COOKIE = "drphone_admin";

export async function getAdminToken(): Promise<string | null> {
  try {
    const jar = await cookies();
    return jar.get(ADMIN_COOKIE)?.value ?? null;
  } catch {
    return null;
  }
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const token = await getAdminToken();
  if (!token) return false;
  try {
    const rows = await db
      .select()
      .from(adminSessions)
      .where(eq(adminSessions.token, token))
      .limit(1);
    if (rows.length === 0) return false;
    const sess = rows[0];
    if (new Date(sess.expiresAt).getTime() < Date.now()) {
      await db.delete(adminSessions).where(eq(adminSessions.token, token));
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export function newToken(): string {
  return (
    Math.random().toString(36).slice(2) +
    Date.now().toString(36) +
    Math.random().toString(36).slice(2) +
    Math.random().toString(36).slice(2)
  );
}
