import { db } from "@/db";
import { categories, products, productColors, settings } from "@/db/schema";
import { ensureSeeded } from "@/lib/seed";
import { asc, desc } from "drizzle-orm";
import { StoreProvider } from "@/lib/store-context";
import Storefront from "@/components/storefront/Storefront";
import type { CategoryItem, ProductWithColors, StoreSettings } from "@/lib/types";

export const dynamic = "force-dynamic";

async function getData() {
  try {
    await ensureSeeded();
  } catch {}

  const [catRows, prodRows, colorRows, setRows] = await Promise.all([
    db.select().from(categories).orderBy(asc(categories.sortOrder)),
    db.select().from(products).orderBy(desc(products.id)),
    db.select().from(productColors),
    db.select().from(settings).limit(1),
  ]);

  const counts = new Map<string, number>();
  for (const p of prodRows) counts.set(p.categorySlug, (counts.get(p.categorySlug) ?? 0) + 1);

  const cats: CategoryItem[] = catRows.map((c) => ({
    slug: c.slug,
    name: c.name,
    icon: c.icon,
    sortOrder: c.sortOrder,
    count: counts.get(c.slug) ?? 0,
  }));

  const byProduct = new Map<number, typeof colorRows>();
  for (const c of colorRows) {
    const arr = byProduct.get(c.productId) ?? [];
    arr.push(c);
    byProduct.set(c.productId, arr);
  }

  const prods: ProductWithColors[] = prodRows.map((p) => ({
    id: p.id,
    name: p.name,
    brand: p.brand,
    categorySlug: p.categorySlug,
    price: p.price,
    originalPrice: p.originalPrice,
    badge: p.badge,
    rating: p.rating,
    reviews: p.reviews,
    storageOptions: p.storageOptions ?? [],
    images: p.images ?? [],
    description: p.description ?? "",
    featured: p.featured,
    stock: p.stock,
    createdAt: p.createdAt?.toISOString?.() ?? new Date().toISOString(),
    updatedAt: p.updatedAt?.toISOString?.() ?? new Date().toISOString(),
    colors: (byProduct.get(p.id) ?? [])
      .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
      .map((c) => ({
        id: c.id,
        productId: c.productId,
        name: c.name,
        hex: c.hex,
        images: c.images ?? [],
        stock: c.stock,
      })),
  }));

  const s = setRows[0];
  const { adminPassword: _omit, ...pub } = s ?? ({} as Record<string, unknown>);
  void _omit;
  const storeSettings = pub as unknown as StoreSettings;

  return { cats, prods, storeSettings, total: prodRows.length };
}

export default async function HomePage() {
  const { cats, prods, storeSettings, total } = await getData();
  return (
    <StoreProvider
      initialProducts={prods}
      initialCategories={cats}
      initialTotal={total}
      initialSettings={storeSettings}
    >
      <Storefront />
    </StoreProvider>
  );
}
