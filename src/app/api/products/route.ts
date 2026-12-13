import { db } from "@/db";
import { products, productColors } from "@/db/schema";
import { ensureSeeded } from "@/lib/seed";
import { isAdminAuthenticated } from "@/lib/auth";
import { desc, eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    await ensureSeeded();
  } catch {}
  try {
    const url = new URL(req.url);
    const category = url.searchParams.get("category");
    const search = url.searchParams.get("search")?.toLowerCase() ?? "";
    const featured = url.searchParams.get("featured");

    let rows = await db
      .select()
      .from(products)
      .orderBy(desc(products.id));

    if (category && category !== "all") {
      rows = rows.filter((p) => p.categorySlug === category);
    }
    if (featured === "1" || featured === "true") {
      rows = rows.filter((p) => p.featured);
    }
    if (search) {
      rows = rows.filter(
        (p) =>
          p.name.toLowerCase().includes(search) ||
          p.brand.toLowerCase().includes(search) ||
          p.description.toLowerCase().includes(search)
      );
    }

    const colors = await db.select().from(productColors);
    const byProduct = new Map<number, typeof colors>();
    for (const c of colors) {
      const arr = byProduct.get(c.productId) ?? [];
      arr.push(c);
      byProduct.set(c.productId, arr);
    }

    const data = rows.map((p) => ({
      ...p,
      createdAt: p.createdAt?.toISOString?.() ?? new Date().toISOString(),
      updatedAt: p.updatedAt?.toISOString?.() ?? new Date().toISOString(),
      colors: (byProduct.get(p.id) ?? []).sort(
        (a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0)
      ),
    }));

    return Response.json({ products: data });
  } catch (e) {
    console.error(e);
    return Response.json({ products: [] }, { status: 500 });
  }
}

export async function POST(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }
  try {
    const body = await req.json();
    const {
      name,
      brand,
      categorySlug,
      price,
      originalPrice,
      badge,
      rating,
      reviews,
      storageOptions,
      images,
      description,
      featured,
      stock,
      colors,
    } = body;

    if (!name || !brand || price === undefined) {
      return Response.json(
        { error: "Nombre, marca y precio son obligatorios" },
        { status: 400 }
      );
    }

    const [created] = await db
      .insert(products)
      .values({
        name: String(name),
        brand: String(brand),
        categorySlug: String(categorySlug || "smartphones"),
        price: Number(price) || 0,
        originalPrice: originalPrice ? Number(originalPrice) : null,
        badge: badge || null,
        rating: rating !== undefined ? Number(rating) : 4.5,
        reviews: reviews !== undefined ? Number(reviews) : 0,
        storageOptions: Array.isArray(storageOptions) ? storageOptions : [],
        images: Array.isArray(images) ? images : [],
        description: String(description || ""),
        featured: Boolean(featured),
        stock: stock !== undefined ? Number(stock) : 10,
        updatedAt: new Date(),
      })
      .returning();

    if (Array.isArray(colors) && colors.length > 0) {
      await db.insert(productColors).values(
        colors.map((c: { name: string; hex: string; images: string[]; stock?: number }, idx: number) => ({
          productId: created.id,
          name: String(c.name || `Color ${idx + 1}`),
          hex: String(c.hex || "#1f2937"),
          images: Array.isArray(c.images) ? c.images : [],
          stock: c.stock !== undefined ? Number(c.stock) : 10,
          sortOrder: idx,
        }))
      );
    }

    const createdColors = await db
      .select()
      .from(productColors)
      .where(eq(productColors.productId, created.id));

    return Response.json({ product: { ...created, colors: createdColors } }, { status: 201 });
  } catch (e) {
    console.error(e);
    return Response.json({ error: "Error creando producto" }, { status: 500 });
  }
}
