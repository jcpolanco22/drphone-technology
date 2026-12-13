import { db } from "@/db";
import { categories, products, productColors, settings } from "@/db/schema";
import { SEED_CATEGORIES, SEED_PRODUCTS } from "./seed-data";
import { count } from "drizzle-orm";

export async function ensureSeeded(): Promise<{ seeded: boolean }> {
  try {
    const [{ value: catCount }] = await db
      .select({ value: count() })
      .from(categories);
    const [{ value: prodCount }] = await db
      .select({ value: count() })
      .from(products);

    // settings row
    const existingSettings = await db.select().from(settings).limit(1);
    if (existingSettings.length === 0) {
      await db.insert(settings).values({ id: 1 });
    }

    if (catCount === 0) {
      await db.insert(categories).values(SEED_CATEGORIES);
    }

    if (prodCount === 0) {
      for (const p of SEED_PRODUCTS) {
        const [created] = await db
          .insert(products)
          .values({
            name: p.name,
            brand: p.brand,
            categorySlug: p.categorySlug,
            price: p.price,
            originalPrice: p.originalPrice,
            badge: p.badge,
            rating: p.rating,
            reviews: p.reviews,
            storageOptions: p.storageOptions,
            images: p.images,
            description: p.description,
            featured: p.featured,
            stock: p.stock,
          })
          .returning({ id: products.id });
        if (p.colors.length > 0) {
          await db.insert(productColors).values(
            p.colors.map((c, idx) => ({
              productId: created.id,
              name: c.name,
              hex: c.hex,
              images: c.images,
              stock: c.stock ?? 10,
              sortOrder: idx,
            }))
          );
        }
      }
      return { seeded: true };
    }

    return { seeded: catCount === 0 };
  } catch (e) {
    console.error("Seed error:", e);
    return { seeded: false };
  }
}
