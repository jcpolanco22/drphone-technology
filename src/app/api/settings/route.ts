import { db } from "@/db";
import { settings } from "@/db/schema";
import { ensureSeeded } from "@/lib/seed";
import { isAdminAuthenticated } from "@/lib/auth";
import { eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

function publicSettings(s: typeof settings.$inferSelect) {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { adminPassword, ...rest } = s;
  return rest;
}

export async function GET() {
  try {
    await ensureSeeded();
  } catch {}
  try {
    const rows = await db.select().from(settings).limit(1);
    if (rows.length === 0) {
      await db.insert(settings).values({ id: 1 });
      const fresh = await db.select().from(settings).limit(1);
      return Response.json({ settings: publicSettings(fresh[0]) });
    }
    return Response.json({ settings: publicSettings(rows[0]) });
  } catch (e) {
    console.error(e);
    return Response.json({ error: "Error" }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }
  try {
    const body = await req.json();
    const allowed: Record<string, unknown> = {};
    const fields = [
      "storeName", "tagline", "currency", "phone", "email", "address", "whatsapp",
      "heroBadge", "heroTitle", "heroSubtitle", "heroCta1", "heroCta2", "heroImage",
      "announcement", "trustBadges", "whyTitle", "whySubtitle", "stats",
      "paypalEmail", "bankAccounts", "paymentMethods", "adminPassword", "primaryColor", "showSections",
    ];
    for (const f of fields) {
      if (body[f] !== undefined) allowed[f] = body[f];
    }
    allowed["updatedAt"] = new Date();
    await db.update(settings).set(allowed).where(eq(settings.id, 1));
    const rows = await db.select().from(settings).limit(1);
    return Response.json({ settings: publicSettings(rows[0]) });
  } catch (e) {
    console.error(e);
    return Response.json({ error: "Error guardando" }, { status: 500 });
  }
}
