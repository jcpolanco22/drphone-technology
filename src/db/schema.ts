import {
  pgTable,
  serial,
  text,
  integer,
  real,
  boolean,
  timestamp,
  jsonb,
} from "drizzle-orm/pg-core";

export const categories = pgTable("categories", {
  slug: text("slug").primaryKey(),
  name: text("name").notNull(),
  icon: text("icon").notNull().default("📱"),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const products = pgTable("products", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  brand: text("brand").notNull(),
  categorySlug: text("category_slug").notNull().default("smartphones"),
  price: integer("price").notNull(),
  originalPrice: integer("original_price"),
  badge: text("badge"),
  rating: real("rating").notNull().default(4.5),
  reviews: integer("reviews").notNull().default(0),
  storageOptions: jsonb("storage_options").$type<string[]>().notNull().default([]),
  images: jsonb("images").$type<string[]>().notNull().default([]),
  description: text("description").notNull().default(""),
  featured: boolean("featured").notNull().default(false),
  stock: integer("stock").notNull().default(10),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const productColors = pgTable("product_colors", {
  id: serial("id").primaryKey(),
  productId: integer("product_id")
    .notNull()
    .references(() => products.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  hex: text("hex").notNull().default("#1f2937"),
  images: jsonb("images").$type<string[]>().notNull().default([]),
  stock: integer("stock").notNull().default(10),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const settings = pgTable("settings", {
  id: integer("id").primaryKey().default(1),
  storeName: text("store_name").notNull().default("Drphone technology"),
  tagline: text("tagline")
    .notNull()
    .default("TIENDA & SERVICIO TÉCNICO EN REPÚBLICA DOMINICANA"),
  currency: text("currency").notNull().default("RD$"),
  phone: text("phone").notNull().default("809-422-6985"),
  email: text("email").notNull().default("doctorphonemobile@gmail.com"),
  address: text("address")
    .notNull()
    .default("Ave. Simon Orozco, Edf 5, Local 1A, Santo Domingo Este"),
  whatsapp: text("whatsapp").notNull().default("18094226985"),
  heroBadge: text("hero_badge")
    .notNull()
    .default("Precios Actualizados República Dominicana • Envíos a todo el país"),
  heroTitle: text("hero_title")
    .notNull()
    .default("Tecnología de Última Generación"),
  heroSubtitle: text("hero_subtitle")
    .notNull()
    .default(
      "Descubre el nuevo iPhone 17 Pro Max y los mejores dispositivos tecnológicos. Envío gratis en compras mayores a RD$500."
    ),
  heroCta1: text("hero_cta1").notNull().default("Ver Catálogo"),
  heroCta2: text("hero_cta2").notNull().default("Pedir por WhatsApp"),
  heroImage: text("hero_image").default(""),
  announcement: text("announcement").default(""),
  trustBadges: jsonb("trust_badges")
    .$type<{ icon: string; title: string; subtitle: string }[]>()
    .notNull()
    .default([
      { icon: "🚚", title: "Envío Gratis", subtitle: "+ RD$500" },
      { icon: "🛡️", title: "Garantía", subtitle: "1 año" },
      { icon: "↩️", title: "Devoluciones", subtitle: "30 días" },
      { icon: "💬", title: "Soporte", subtitle: "24/7" },
    ]),
  whyTitle: text("why_title")
    .notNull()
    .default("¿Por qué comprar en DrPhone Technology?"),
  whySubtitle: text("why_subtitle")
    .notNull()
    .default(
      "Equipos 100% originales, sellados con garantía local y los mejores precios en pesos dominicanos."
    ),
  stats: jsonb("stats")
    .$type<{ icon: string; value: string; label: string }[]>()
    .notNull()
    .default([
      { icon: "📱", value: "100%", label: "Equipos Originales" },
      { icon: "🚚", value: "Express", label: "Delivery en RD" },
      { icon: "🛡️", value: "30 Días", label: "Garantía Local" },
      { icon: "⭐", value: "4.9/5", label: "Calificación de Clientes" },
    ]),
  paypalEmail: text("paypal_email")
    .notNull()
    .default("doctorphonemobile@gmail.com"),
  bankAccounts: jsonb("bank_accounts")
    .$type<{ bank: string; type: string; number: string; holder: string }[]>()
    .notNull()
    .default([
      {
        bank: "Banreservas",
        type: "Cuenta de ahorro",
        number: "9602402619",
        holder: "DrPhone Technology",
      },
      {
        bank: "Banco BHD",
        type: "Cuenta de ahorro",
        number: "04863550055",
        holder: "DrPhone Technology",
      },
    ]),
  paymentMethods: jsonb("payment_methods")
    .$type<{ paypal: boolean; card: boolean; whatsapp: boolean; transfer: boolean }>()
    .notNull()
    .default({ paypal: true, card: true, whatsapp: true, transfer: true }),
  adminPassword: text("admin_password").notNull().default("admin123"),
  primaryColor: text("primary_color").notNull().default("#2563eb"),
  showSections: jsonb("show_sections")
    .$type<{
      hero: boolean;
      trustBadges: boolean;
      categories: boolean;
      featured: boolean;
      why: boolean;
      newsletter: boolean;
    }>()
    .notNull()
    .default({
      hero: true,
      trustBadges: true,
      categories: true,
      featured: true,
      why: true,
      newsletter: true,
    }),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const orders = pgTable("orders", {
  id: serial("id").primaryKey(),
  customerName: text("customer_name").notNull(),
  customerPhone: text("customer_phone").notNull(),
  customerEmail: text("customer_email").default(""),
  address: text("address").default(""),
  items: jsonb("items")
    .$type<
      {
        productId: number;
        name: string;
        brand?: string;
        color?: string;
        colorHex?: string;
        storage?: string;
        qty: number;
        price: number;
        image?: string;
      }[]
    >()
    .notNull()
    .default([]),
  subtotal: integer("subtotal").notNull().default(0),
  shipping: integer("shipping").notNull().default(0),
  total: integer("total").notNull().default(0),
  paymentMethod: text("payment_method").notNull().default("whatsapp"),
  status: text("status").notNull().default("pendiente"),
  notes: text("notes").default(""),
  receiptUrl: text("receipt_url").default(""),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const adminSessions = pgTable("admin_sessions", {
  token: text("token").primaryKey(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const newsletter = pgTable("newsletter", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type Category = typeof categories.$inferSelect;
export type Product = typeof products.$inferSelect;
export type ProductColor = typeof productColors.$inferSelect;
export type Setting = typeof settings.$inferSelect;
export type Order = typeof orders.$inferSelect;
