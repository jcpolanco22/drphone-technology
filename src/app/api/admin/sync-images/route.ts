import { db } from "@/db";
import { products, productColors } from "@/db/schema";
import { SEED_PRODUCTS } from "@/lib/seed-data";
import { isAdminAuthenticated } from "@/lib/auth";
import { eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

// Sincroniza las imágenes del catálogo con las del seed (por nombre exacto).
// Útil cuando se corrigen fotos de modelos sin perder pedidos ni ajustes.
export async function POST(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }
  try {
    const body = await req.json().catch(() => ({}));
    const only: string[] = Array.isArray(body.only) ? body.only : [];
    const rows = await db.select().from(products);
    const updated: string[] = [];
    const missing: string[] = [];

    for (const seed of SEED_PRODUCTS) {
      if (only.length > 0 && !only.some((n) => seed.name.includes(n))) continue;
      const found = rows.find((p) => p.name === seed.name);
      if (!found) {
        missing.push(seed.name);
        continue;
      }
      await db
        .update(products)
        .set({ images: seed.images, description: seed.description, updatedAt: new Date() })
        .where(eq(products.id, found.id));
      await db.delete(productColors).where(eq(productColors.productId, found.id));
      if (seed.colors.length > 0) {
        await db.insert(productColors).values(
          seed.colors.map((c, idx) => ({
            productId: found.id,
            name: c.name,
            hex: c.hex,
            images: c.images,
            stock: c.stock ?? 10,
            sortOrder: idx,
          }))
        );
      }
      updated.push(seed.name);
    }

    return Response.json({ updated, missing, count: updated.length });
  } catch (e) {
    console.error(e);
    return Response.json({ error: "Error sincronizando imágenes" }, { status: 500 });
  }
}
