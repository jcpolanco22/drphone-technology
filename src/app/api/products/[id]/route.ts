import { db } from "@/db";
import { products, productColors } from "@/db/schema";
import { isAdminAuthenticated } from "@/lib/auth";
import { eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  ctx: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await ctx.params;
    const pid = Number(id);
    const rows = await db.select().from(products).where(eq(products.id, pid)).limit(1);
    if (rows.length === 0) {
      return Response.json({ error: "No encontrado" }, { status: 404 });
    }
    const colors = await db
      .select()
      .from(productColors)
      .where(eq(productColors.productId, pid));
    return Response.json({ product: { ...rows[0], colors } });
  } catch (e) {
    console.error(e);
    return Response.json({ error: "Error" }, { status: 500 });
  }
}

export async function PUT(
  req: Request,
  ctx: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }
  try {
    const { id } = await ctx.params;
    const pid = Number(id);
    const body = await req.json();
    const {
      name, brand, categorySlug, price, originalPrice, badge, rating,
      reviews, storageOptions, images, description, featured, stock, colors,
    } = body;

    await db
      .update(products)
      .set({
        ...(name !== undefined ? { name: String(name) } : {}),
        ...(brand !== undefined ? { brand: String(brand) } : {}),
        ...(categorySlug !== undefined ? { categorySlug: String(categorySlug) } : {}),
        ...(price !== undefined ? { price: Number(price) || 0 } : {}),
        ...(originalPrice !== undefined
          ? { originalPrice: originalPrice ? Number(originalPrice) : null }
          : {}),
        ...(badge !== undefined ? { badge: badge || null } : {}),
        ...(rating !== undefined ? { rating: Number(rating) } : {}),
        ...(reviews !== undefined ? { reviews: Number(reviews) } : {}),
        ...(storageOptions !== undefined
          ? { storageOptions: Array.isArray(storageOptions) ? storageOptions : [] }
          : {}),
        ...(images !== undefined ? { images: Array.isArray(images) ? images : [] } : {}),
        ...(description !== undefined ? { description: String(description) } : {}),
        ...(featured !== undefined ? { featured: Boolean(featured) } : {}),
        ...(stock !== undefined ? { stock: Number(stock) } : {}),
        updatedAt: new Date(),
      })
      .where(eq(products.id, pid));

    if (Array.isArray(colors)) {
      await db.delete(productColors).where(eq(productColors.productId, pid));
      if (colors.length > 0) {
        await db.insert(productColors).values(
          colors.map((c: { name: string; hex: string; images: string[]; stock?: number }, idx: number) => ({
            productId: pid,
            name: String(c.name || `Color ${idx + 1}`),
            hex: String(c.hex || "#1f2937"),
            images: Array.isArray(c.images) ? c.images : [],
            stock: c.stock !== undefined ? Number(c.stock) : 10,
            sortOrder: idx,
          }))
        );
      }
    }

    const rows = await db.select().from(products).where(eq(products.id, pid)).limit(1);
    const newColors = await db.select().from(productColors).where(eq(productColors.productId, pid));
    return Response.json({ product: { ...rows[0], colors: newColors } });
  } catch (e) {
    console.error(e);
    return Response.json({ error: "Error actualizando" }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  ctx: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }
  try {
    const { id } = await ctx.params;
    const pid = Number(id);
    await db.delete(productColors).where(eq(productColors.productId, pid));
    await db.delete(products).where(eq(products.id, pid));
    return Response.json({ ok: true });
  } catch (e) {
    console.error(e);
    return Response.json({ error: "Error eliminando" }, { status: 500 });
  }
}
