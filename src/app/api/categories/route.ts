import { db } from "@/db";
import { categories, products } from "@/db/schema";
import { ensureSeeded } from "@/lib/seed";
import { isAdminAuthenticated } from "@/lib/auth";
import { asc } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await ensureSeeded();
  } catch {}
  try {
    const cats = await db.select().from(categories).orderBy(asc(categories.sortOrder));
    const prods = await db.select({ categorySlug: products.categorySlug }).from(products);
    const counts = new Map<string, number>();
    for (const p of prods) {
      counts.set(p.categorySlug, (counts.get(p.categorySlug) ?? 0) + 1);
    }
    return Response.json({
      categories: cats.map((c) => ({ ...c, count: counts.get(c.slug) ?? 0 })),
      total: prods.length,
    });
  } catch (e) {
    console.error(e);
    return Response.json({ categories: [], total: 0 }, { status: 500 });
  }
}

export async function POST(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }
  try {
    const body = await req.json();
    const slug = String(body.slug || body.name || "")
      .toLowerCase()
      .trim()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    if (!slug || !body.name) {
      return Response.json({ error: "Nombre requerido" }, { status: 400 });
    }
    await db.insert(categories).values({
      slug,
      name: String(body.name),
      icon: String(body.icon || "📦"),
      sortOrder: Number(body.sortOrder ?? 0),
    });
    return Response.json({ ok: true, slug }, { status: 201 });
  } catch (e) {
    console.error(e);
    return Response.json({ error: "Error creando categoría (¿slug duplicado?)" }, { status: 500 });
  }
}
