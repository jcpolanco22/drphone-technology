import { db } from "@/db";
import { categories, products, productColors, settings } from "@/db/schema";
import { SEED_CATEGORIES, SEED_PRODUCTS } from "./seed-data";
import { count, sql } from "drizzle-orm";

let schemaReady = false;

async function ensureSchema(): Promise<void> {
  if (schemaReady) return;
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS categories (
      slug text PRIMARY KEY,
      name text NOT NULL,
      icon text NOT NULL DEFAULT '📱',
      sort_order integer NOT NULL DEFAULT 0
    );
  `);
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS products (
      id serial PRIMARY KEY,
      name text NOT NULL,
      brand text NOT NULL,
      category_slug text NOT NULL DEFAULT 'smartphones',
      price integer NOT NULL,
      original_price integer,
      badge text,
      rating real NOT NULL DEFAULT 4.5,
      reviews integer NOT NULL DEFAULT 0,
      storage_options jsonb NOT NULL DEFAULT '[]'::jsonb,
      images jsonb NOT NULL DEFAULT '[]'::jsonb,
      description text NOT NULL DEFAULT '',
      featured boolean NOT NULL DEFAULT false,
      stock integer NOT NULL DEFAULT 10,
      created_at timestamp NOT NULL DEFAULT now(),
      updated_at timestamp NOT NULL DEFAULT now()
    );
  `);
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS product_colors (
      id serial PRIMARY KEY,
      product_id integer NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      name text NOT NULL,
      hex text NOT NULL DEFAULT '#1f2937',
      images jsonb NOT NULL DEFAULT '[]'::jsonb,
      stock integer NOT NULL DEFAULT 10,
      sort_order integer NOT NULL DEFAULT 0
    );
  `);
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS settings (
      id integer PRIMARY KEY DEFAULT 1,
      store_name text NOT NULL DEFAULT 'Drphone technology',
      tagline text NOT NULL DEFAULT 'TIENDA & SERVICIO TÉCNICO EN REPÚBLICA DOMINICANA',
      currency text NOT NULL DEFAULT 'RD$',
      phone text NOT NULL DEFAULT '809-422-6985',
      email text NOT NULL DEFAULT 'doctorphonemobile@gmail.com',
      address text NOT NULL DEFAULT 'Ave. Simon Orozco, Edf 5, Local 1A, Santo Domingo Este',
      whatsapp text NOT NULL DEFAULT '18094226985',
      hero_badge text NOT NULL DEFAULT 'Precios Actualizados República Dominicana • Envíos a todo el país',
      hero_title text NOT NULL DEFAULT 'Tecnología de Última Generación',
      hero_subtitle text NOT NULL DEFAULT 'Descubre el nuevo iPhone 17 Pro Max y los mejores dispositivos tecnológicos. Envío gratis en compras mayores a RD$500.',
      hero_cta1 text NOT NULL DEFAULT 'Ver Catálogo',
      hero_cta2 text NOT NULL DEFAULT 'Pedir por WhatsApp',
      hero_image text DEFAULT '',
      announcement text DEFAULT '',
      trust_badges jsonb NOT NULL DEFAULT '[{"icon":"🚚","title":"Envío Gratis","subtitle":"+ RD$500"},{"icon":"🛡️","title":"Garantía","subtitle":"1 año"},{"icon":"↩️","title":"Devoluciones","subtitle":"30 días"},{"icon":"💬","title":"Soporte","subtitle":"24/7"}]'::jsonb,
      why_title text NOT NULL DEFAULT '¿Por qué comprar en DrPhone Technology?',
      why_subtitle text NOT NULL DEFAULT 'Equipos 100% originales, sellados con garantía local y los mejores precios en pesos dominicanos.',
      stats jsonb NOT NULL DEFAULT '[{"icon":"📱","value":"100%","label":"Equipos Originales"},{"icon":"🚚","value":"Express","label":"Delivery en RD"},{"icon":"🛡️","value":"30 Días","label":"Garantía Local"},{"icon":"⭐","value":"4.9/5","label":"Calificación de Clientes"}]'::jsonb,
      paypal_email text NOT NULL DEFAULT 'doctorphonemobile@gmail.com',
      bank_accounts jsonb NOT NULL DEFAULT '[{"bank":"Banreservas","type":"Cuenta de ahorro","number":"9602402619","holder":"DrPhone Technology"},{"bank":"Banco BHD","type":"Cuenta de ahorro","number":"04863550055","holder":"DrPhone Technology"}]'::jsonb,
      payment_methods jsonb NOT NULL DEFAULT '{"paypal":true,"card":true,"whatsapp":true,"transfer":true}'::jsonb,
      admin_password text NOT NULL DEFAULT 'admin123',
      primary_color text NOT NULL DEFAULT '#2563eb',
      show_sections jsonb NOT NULL DEFAULT '{"hero":true,"trustBadges":true,"categories":true,"featured":true,"why":true,"newsletter":true}'::jsonb,
      updated_at timestamp NOT NULL DEFAULT now()
    );
  `);
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS orders (
      id serial PRIMARY KEY,
      customer_name text NOT NULL,
      customer_phone text NOT NULL,
      customer_email text DEFAULT '',
      address text DEFAULT '',
      items jsonb NOT NULL DEFAULT '[]'::jsonb,
      subtotal integer NOT NULL DEFAULT 0,
      shipping integer NOT NULL DEFAULT 0,
      total integer NOT NULL DEFAULT 0,
      payment_method text NOT NULL DEFAULT 'whatsapp',
      status text NOT NULL DEFAULT 'pendiente',
      notes text DEFAULT '',
      receipt_url text DEFAULT '',
      created_at timestamp NOT NULL DEFAULT now()
    );
  `);
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS admin_sessions (
      token text PRIMARY KEY,
      expires_at timestamp NOT NULL,
      created_at timestamp NOT NULL DEFAULT now()
    );
  `);
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS newsletter (
      id serial PRIMARY KEY,
      email text NOT NULL UNIQUE,
      created_at timestamp NOT NULL DEFAULT now()
    );
  `);
  schemaReady = true;
}

export async function ensureSeeded(): Promise<{ seeded: boolean }> {
  try {
    await ensureSchema();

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
