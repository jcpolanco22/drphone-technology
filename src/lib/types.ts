export interface ProductColorInput {
  id?: number;
  name: string;
  hex: string;
  images: string[];
  stock?: number;
}

export interface ProductWithColors {
  id: number;
  name: string;
  brand: string;
  categorySlug: string;
  price: number;
  originalPrice: number | null;
  badge: string | null;
  rating: number;
  reviews: number;
  storageOptions: string[];
  images: string[];
  description: string;
  featured: boolean;
  stock: number;
  createdAt: string;
  updatedAt: string;
  colors: {
    id: number;
    productId: number;
    name: string;
    hex: string;
    images: string[];
    stock: number;
  }[];
}

export interface CategoryItem {
  slug: string;
  name: string;
  icon: string;
  sortOrder: number;
  count?: number;
}

export interface StoreSettings {
  id: number;
  storeName: string;
  tagline: string;
  currency: string;
  phone: string;
  email: string;
  address: string;
  whatsapp: string;
  heroBadge: string;
  heroTitle: string;
  heroSubtitle: string;
  heroCta1: string;
  heroCta2: string;
  heroImage: string;
  announcement: string;
  trustBadges: { icon: string; title: string; subtitle: string }[];
  whyTitle: string;
  whySubtitle: string;
  stats: { icon: string; value: string; label: string }[];
  paypalEmail: string;
  bankAccounts: { bank: string; type: string; number: string; holder: string }[];
  paymentMethods: { paypal: boolean; card: boolean; whatsapp: boolean; transfer: boolean };
  primaryColor: string;
  showSections: {
    hero: boolean;
    trustBadges: boolean;
    categories: boolean;
    featured: boolean;
    why: boolean;
    newsletter: boolean;
  };
}

export interface CartItem {
  key: string;
  productId: number;
  name: string;
  brand: string;
  price: number;
  image: string;
  color?: string;
  colorHex?: string;
  storage?: string;
  qty: number;
}

export interface OrderInput {
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  address?: string;
  items: {
    productId: number;
    name: string;
    brand?: string;
    color?: string;
    colorHex?: string;
    storage?: string;
    qty: number;
    price: number;
    image?: string;
  }[];
  subtotal: number;
  shipping: number;
  total: number;
  paymentMethod: string;
  notes?: string;
  receiptUrl?: string;
}

export const BADGE_LABELS: Record<string, { label: string; emoji: string; color: string }> = {
  bestseller: { label: "Más Vendido", emoji: "🔥", color: "bg-orange-500" },
  premium: { label: "Premium", emoji: "⭐", color: "bg-purple-600" },
  new: { label: "Nuevo", emoji: "🆕", color: "bg-green-500" },
  pro: { label: "Pro", emoji: "💎", color: "bg-slate-900" },
  offer: { label: "Oferta", emoji: "🏷️", color: "bg-red-500" },
};
