// Datos iniciales — réplica mejorada del catálogo original con imágenes reales
// Cada color incluye 2+ imágenes desplegables (frontal / trasera / ángulo)

const IMG = {
  iphoneDuo:
    "https://images.pexels.com/photos/30639091/pexels-photo-30639091.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  iphoneSilverRed:
    "https://images.pexels.com/photos/7068406/pexels-photo-7068406.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  appleFlat:
    "https://images.pexels.com/photos/3945698/pexels-photo-3945698.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  iphoneDark:
    "https://images.pexels.com/photos/37467615/pexels-photo-37467615.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  appleWhite:
    "https://images.pexels.com/photos/3945679/pexels-photo-3945679.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  iphoneBox:
    "https://images.pexels.com/photos/8381365/pexels-photo-8381365.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  iphoneRed:
    "https://images.pexels.com/photos/5099869/pexels-photo-5099869.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  iphoneKnit:
    "https://images.pexels.com/photos/6031544/pexels-photo-6031544.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  // ---- iPhone 15 Pro Max (fotos reales del modelo) ----
  p15a: "https://images.pexels.com/photos/18525573/pexels-photo-18525573.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  p15b: "https://images.pexels.com/photos/18525574/pexels-photo-18525574.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  p15c: "https://images.pexels.com/photos/18403780/pexels-photo-18403780.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  p15d: "https://images.pexels.com/photos/18403793/pexels-photo-18403793.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  p15white:
    "https://images.pexels.com/photos/16004744/pexels-photo-16004744.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  p15desk:
    "https://images.pexels.com/photos/37889435/pexels-photo-37889435.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  p15black:
    "https://images.pexels.com/photos/18403791/pexels-photo-18403791.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  p15dark:
    "https://images.pexels.com/photos/16005007/pexels-photo-16005007.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  // ---- iPhone 16 Pro Max ----
  p16gold:
    "https://images.pexels.com/photos/8024035/pexels-photo-8024035.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  p16clutch:
    "https://images.pexels.com/photos/3171763/pexels-photo-3171763.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  p16silver:
    "https://images.pexels.com/photos/34018284/pexels-photo-34018284.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  p16office:
    "https://images.pexels.com/photos/32141312/pexels-photo-32141312.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  p16moody:
    "https://images.pexels.com/photos/17518760/pexels-photo-17518760.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  p16dark:
    "https://images.pexels.com/photos/13469804/pexels-photo-13469804.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  p16white:
    "https://images.pexels.com/photos/31059294/pexels-photo-31059294.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  p16wood:
    "https://images.pexels.com/photos/29020349/pexels-photo-29020349.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  // ---- iPhone 17 Pro Max (Naranja Cósmico real) ----
  p17o1: "https://images.pexels.com/photos/34624327/pexels-photo-34624327.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  p17o2: "https://images.pexels.com/photos/34624326/pexels-photo-34624326.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  p17o3: "https://images.pexels.com/photos/37539092/pexels-photo-37539092.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  p17b1: "https://images.pexels.com/photos/10885666/pexels-photo-10885666.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  p17b2: "https://images.pexels.com/photos/37539094/pexels-photo-37539094.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  p17s1: "https://images.pexels.com/photos/38017143/pexels-photo-38017143.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  p17s2: "https://images.pexels.com/photos/30639091/pexels-photo-30639091.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  // ---- iPhone 18 Pro Max (gama ultra premium) ----
  p18q1: "https://images.pexels.com/photos/12794501/pexels-photo-12794501.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  p18q2: "https://images.pexels.com/photos/11120516/pexels-photo-11120516.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  p18setup:
    "https://images.pexels.com/photos/16004978/pexels-photo-16004978.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  p18n1: "https://images.pexels.com/photos/11525159/pexels-photo-11525159.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  p18n2: "https://images.pexels.com/photos/5510605/pexels-photo-5510605.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  sCam1:
    "https://images.pexels.com/photos/41017698/pexels-photo-41017698.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  sCam2:
    "https://images.pexels.com/photos/41017743/pexels-photo-41017743.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  sOutdoor:
    "https://images.pexels.com/photos/47261/pexels-photo-47261.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  sDesk:
    "https://images.pexels.com/photos/30466740/pexels-photo-30466740.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  sStylus:
    "https://images.pexels.com/photos/41017655/pexels-photo-41017655.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  sTriple:
    "https://images.pexels.com/photos/41017634/pexels-photo-41017634.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  x1: "https://images.pexels.com/photos/33307656/pexels-photo-33307656.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  x2: "https://images.pexels.com/photos/33041301/pexels-photo-33041301.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  x3: "https://images.pexels.com/photos/33376151/pexels-photo-33376151.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  x4: "https://images.pexels.com/photos/33693529/pexels-photo-33693529.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  tab1:
    "https://images.pexels.com/photos/8533360/pexels-photo-8533360.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  tab2:
    "https://images.pexels.com/photos/8533354/pexels-photo-8533354.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  tab3:
    "https://images.pexels.com/photos/8533355/pexels-photo-8533355.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  tab4:
    "https://images.pexels.com/photos/6372970/pexels-photo-6372970.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  mac1:
    "https://images.pexels.com/photos/11621727/pexels-photo-11621727.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  mac2:
    "https://images.pexels.com/photos/11969081/pexels-photo-11969081.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  mac3:
    "https://images.pexels.com/photos/22634800/pexels-photo-22634800.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  mac4:
    "https://images.pexels.com/photos/9257744/pexels-photo-9257744.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  w1: "https://images.pexels.com/photos/9142237/pexels-photo-9142237.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  w2: "https://images.pexels.com/photos/14979022/pexels-photo-14979022.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  w3: "https://images.pexels.com/photos/9584703/pexels-photo-9584703.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  w4: "https://images.pexels.com/photos/213622/pexels-photo-213622.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  a1: "https://images.pexels.com/photos/3921864/pexels-photo-3921864.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  a2: "https://images.pexels.com/photos/3921846/pexels-photo-3921846.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  a3: "https://images.pexels.com/photos/10024624/pexels-photo-10024624.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  a4: "https://images.pexels.com/photos/11889672/pexels-photo-11889672.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  c1: "https://images.pexels.com/photos/4072683/pexels-photo-4072683.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  c2: "https://images.pexels.com/photos/36012993/pexels-photo-36012993.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  c3: "https://images.pexels.com/photos/5208772/pexels-photo-5208772.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  c4: "https://images.pexels.com/photos/4195333/pexels-photo-4195333.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
};

export const SEED_CATEGORIES = [
  { slug: "smartphones", name: "Smartphones", icon: "📱", sortOrder: 1 },
  { slug: "tablets", name: "Tablets", icon: "📟", sortOrder: 2 },
  { slug: "laptops", name: "Laptops", icon: "💻", sortOrder: 3 },
  { slug: "audio", name: "Audio", icon: "🎧", sortOrder: 4 },
  { slug: "wearables", name: "Wearables", icon: "⌚", sortOrder: 5 },
  { slug: "accesorios", name: "Accesorios", icon: "🔌", sortOrder: 6 },
];

export interface SeedColor {
  name: string;
  hex: string;
  images: string[];
  stock?: number;
}

export interface SeedProduct {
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
  colors: SeedColor[];
}

export const SEED_PRODUCTS: SeedProduct[] = [
  {
    name: "iPhone 16 Pro Max",
    brand: "Apple",
    categorySlug: "smartphones",
    price: 74900,
    originalPrice: 82900,
    badge: "bestseller",
    rating: 4.9,
    reviews: 1850,
    storageOptions: ["256GB", "512GB", "1TB"],
    images: [IMG.p16gold, IMG.p16silver, IMG.p16moody],
    description:
      "El buque insignia definitivo de Apple. Pantalla Super Retina XDR de 6.9 pulgadas con ProMotion 120Hz, chip A18 Pro con Apple Intelligence, botón de Control de Cámara y video 4K a 120 fps en Dolby Vision.",
    featured: true,
    stock: 12,
    colors: [
      { name: "Titanio Desierto", hex: "#cbb69d", images: [IMG.p16gold, IMG.p16clutch], stock: 5 },
      { name: "Titanio Natural", hex: "#9c958b", images: [IMG.p16silver, IMG.p16office], stock: 4 },
      { name: "Titanio Negro", hex: "#2b2a2c", images: [IMG.p16moody, IMG.p16dark], stock: 6 },
      { name: "Titanio Blanco", hex: "#e8e6e1", images: [IMG.p16white, IMG.p16wood], stock: 3 },
    ],
  },
  {
    name: "iPhone 15 Pro Max",
    brand: "Apple",
    categorySlug: "smartphones",
    price: 62500,
    originalPrice: 69900,
    badge: "bestseller",
    rating: 4.8,
    reviews: 2430,
    storageOptions: ["256GB", "512GB", "1TB"],
    images: [IMG.p15a, IMG.p15b, IMG.p15c],
    description:
      "Titanio aeroespacial, chip A17 Pro para gaming de consola, teleobjetivo 5x de 120mm, USB-C y Botón de Acción personalizable.",
    featured: true,
    stock: 15,
    colors: [
      { name: "Titanio Natural", hex: "#968f84", images: [IMG.p15a, IMG.p15b], stock: 5 },
      { name: "Titanio Azul", hex: "#3b4454", images: [IMG.p15c, IMG.p15d], stock: 4 },
      { name: "Titanio Blanco", hex: "#ecebe7", images: [IMG.p15white, IMG.p15desk], stock: 3 },
      { name: "Titanio Negro", hex: "#2b2a2d", images: [IMG.p15black, IMG.p15dark], stock: 6 },
    ],
  },
  {
    name: "iPhone 17 Pro Max",
    brand: "Apple",
    categorySlug: "smartphones",
    price: 89900,
    originalPrice: 99500,
    badge: "new",
    rating: 4.9,
    reviews: 630,
    storageOptions: ["256GB", "512GB", "1TB"],
    images: [IMG.p17o1, IMG.p17o3, IMG.p17o2],
    description:
      "Chip A19 Pro de 3nm para Apple Intelligence, pantalla Super Retina XDR ProMotion 120Hz con bordes ultrafinos, triple cámara 48MP con tetraprisma y 33h de batería. Colores de mercado: Naranja Cósmico, Azul Profundo y Plateado.",
    featured: true,
    stock: 8,
    colors: [
      { name: "Naranja Cósmico", hex: "#cf6b2d", images: [IMG.p17o1, IMG.p17o2, IMG.p17o3], stock: 3 },
      { name: "Azul Profundo", hex: "#33415e", images: [IMG.p17b1, IMG.p17b2], stock: 2 },
      { name: "Plateado", hex: "#d8d8dc", images: [IMG.p17s1, IMG.p17s2], stock: 3 },
    ],
  },
  {
    name: "iPhone 18 Pro Max",
    brand: "Apple",
    categorySlug: "smartphones",
    price: 119900,
    originalPrice: 135000,
    badge: "pro",
    rating: 5.0,
    reviews: 142,
    storageOptions: ["256GB", "512GB", "1TB", "2TB"],
    images: [IMG.p18q1, IMG.p18setup, IMG.p18n1],
    description:
      "Edición VIP Ultra Flagship. Titanio de última generación, OLED 6.9\" sin marcos, biométrico bajo pantalla y Neural Engine para IA generativa en tiempo real.",
    featured: true,
    stock: 4,
    colors: [
      { name: "Titanio Cuántico", hex: "#1e2430", images: [IMG.p18q1, IMG.p18q2, IMG.p18setup], stock: 2 },
      { name: "Titanio Natural Pro", hex: "#968f84", images: [IMG.p18n1, IMG.p18n2], stock: 2 },
    ],
  },
  {
    name: "Samsung Galaxy S24 Ultra 5G",
    brand: "Samsung",
    categorySlug: "smartphones",
    price: 59900,
    originalPrice: 67900,
    badge: "premium",
    rating: 4.9,
    reviews: 890,
    storageOptions: ["256GB", "512GB", "1TB"],
    images: [IMG.sCam1, IMG.sCam2, IMG.sStylus],
    description:
      "Galaxy AI integrado, Snapdragon 8 Gen 3 for Galaxy, cámara 200MP con ProVisual AI, Dynamic AMOLED 2X 6.8\" y S Pen integrado.",
    featured: true,
    stock: 10,
    colors: [
      { name: "Titanium Gray", hex: "#6e7075", images: [IMG.sCam1, IMG.sCam2], stock: 5 },
      { name: "Titanium Black", hex: "#28282b", images: [IMG.sStylus, IMG.sTriple], stock: 5 },
    ],
  },
  {
    name: "Samsung Galaxy A56 5G (256GB/12GB)",
    brand: "Samsung",
    categorySlug: "smartphones",
    price: 27500,
    originalPrice: 31000,
    badge: "bestseller",
    rating: 4.7,
    reviews: 540,
    storageOptions: ["256GB"],
    images: [IMG.sOutdoor, IMG.sDesk, IMG.sCam2],
    description:
      "5G ultra veloz, 12GB RAM, 256GB, Super AMOLED 120Hz y batería 5,000 mAh de larga duración.",
    featured: false,
    stock: 20,
    colors: [
      { name: "Awesome Graphite", hex: "#2c2e33", images: [IMG.sOutdoor, IMG.sDesk], stock: 12 },
      { name: "Awesome Olive", hex: "#5a6650", images: [IMG.sDesk, IMG.sTriple], stock: 8 },
    ],
  },
  {
    name: "Cubot KingKong 9 (256GB/24GB)",
    brand: "Cubot",
    categorySlug: "smartphones",
    price: 13899,
    originalPrice: 16500,
    badge: "pro",
    rating: 4.8,
    reviews: 420,
    storageOptions: ["256GB"],
    images: [IMG.sOutdoor, IMG.sTriple, IMG.sDesk],
    description:
      "Grado militar IP68/IP69K, pantalla trasera dual, 24GB RAM (12+12 extendida), visión nocturna 24MP y batería colosal 10,600 mAh.",
    featured: false,
    stock: 18,
    colors: [{ name: "Armor Black", hex: "#2d3326", images: [IMG.sOutdoor, IMG.sTriple], stock: 18 }],
  },
  {
    name: "Xiaomi Redmi Note 15 Pro 5G (256GB/16GB)",
    brand: "Xiaomi",
    categorySlug: "smartphones",
    price: 16895,
    originalPrice: 19500,
    badge: "new",
    rating: 4.8,
    reviews: 730,
    storageOptions: ["256GB"],
    images: [IMG.x1, IMG.x2, IMG.x3],
    description:
      "CrystalRes AMOLED 1.5K 120Hz, cámara 200MP con OIS, carga Turbo 67W y Dimensity ultra eficiente.",
    featured: true,
    stock: 22,
    colors: [
      { name: "Midnight Ocean", hex: "#2b3a4a", images: [IMG.x1, IMG.x2], stock: 12 },
      { name: "Solar Yellow", hex: "#d9a521", images: [IMG.x3, IMG.x4], stock: 10 },
    ],
  },
  {
    name: "Samsung Galaxy A26 5G (128GB/6GB)",
    brand: "Samsung",
    categorySlug: "smartphones",
    price: 14495,
    originalPrice: 16900,
    badge: "bestseller",
    rating: 4.6,
    reviews: 310,
    storageOptions: ["128GB"],
    images: [IMG.sDesk, IMG.sOutdoor, IMG.sCam1],
    description:
      "Liquidación DrPhone. 5G accesible con Super AMOLED 90Hz, triple cámara y batería para 2 días.",
    featured: false,
    stock: 25,
    colors: [{ name: "Graphite Black", hex: "#232428", images: [IMG.sDesk, IMG.sCam1], stock: 25 }],
  },
  {
    name: 'iPad Pro 13" M4 Ultra Retina XDR',
    brand: "Apple",
    categorySlug: "tablets",
    price: 72500,
    originalPrice: 79900,
    badge: "new",
    rating: 4.9,
    reviews: 380,
    storageOptions: ["256GB", "512GB", "1TB"],
    images: [IMG.tab1, IMG.tab2, IMG.tab4],
    description:
      "Chip M4 con Neural Engine, OLED tándem Ultra Retina XDR y compatibilidad con Apple Pencil Pro.",
    featured: true,
    stock: 7,
    colors: [
      { name: "Space Black", hex: "#1e1e20", images: [IMG.tab2, IMG.tab3], stock: 4 },
      { name: "Silver", hex: "#d7d7d9", images: [IMG.tab1, IMG.tab4], stock: 3 },
    ],
  },
  {
    name: 'MacBook Pro 16" M3 Max (36GB / 1TB)',
    brand: "Apple",
    categorySlug: "laptops",
    price: 168000,
    originalPrice: 185000,
    badge: "pro",
    rating: 5.0,
    reviews: 195,
    storageOptions: ["1TB SSD", "2TB SSD"],
    images: [IMG.mac1, IMG.mac2, IMG.mac4],
    description:
      "M3 Max 14 núcleos CPU / 30 núcleos GPU, Liquid Retina XDR 16.2\" y hasta 22h de autonomía.",
    featured: true,
    stock: 5,
    colors: [
      { name: "Space Black", hex: "#212124", images: [IMG.mac1, IMG.mac4], stock: 3 },
      { name: "Silver", hex: "#c9c9cd", images: [IMG.mac2, IMG.mac3], stock: 2 },
    ],
  },
  {
    name: "Apple Watch Ultra 2 (49mm Titanio)",
    brand: "Apple",
    categorySlug: "wearables",
    price: 51900,
    originalPrice: 56900,
    badge: "premium",
    rating: 4.8,
    reviews: 412,
    storageOptions: ["GPS + Cellular"],
    images: [IMG.w1, IMG.w2, IMG.w3],
    description:
      "Titanio 49mm, 3000 nits, GPS doble frecuencia y 100m resistencia al agua. Para deportes extremos.",
    featured: false,
    stock: 9,
    colors: [
      { name: "Titanio Natural", hex: "#9c958b", images: [IMG.w1, IMG.w4], stock: 5 },
      { name: "Titanio Oscuro", hex: "#3a3a3c", images: [IMG.w3, IMG.w2], stock: 4 },
    ],
  },
  {
    name: "AirPods Pro 2 (USB-C con MagSafe)",
    brand: "Apple",
    categorySlug: "audio",
    price: 14500,
    originalPrice: 16500,
    badge: "bestseller",
    rating: 4.9,
    reviews: 1250,
    storageOptions: ["Estuche MagSafe USB-C"],
    images: [IMG.a1, IMG.a2, IMG.a3],
    description:
      "Cancelación 2x superior, Ambiente Adaptativo, Audio Espacial personalizado y estuche con altavoz.",
    featured: true,
    stock: 30,
    colors: [{ name: "Blanco Puro", hex: "#f5f5f7", images: [IMG.a1, IMG.a2], stock: 30 }],
  },
  {
    name: "Cargador Magnético MagSafe Original",
    brand: "Apple",
    categorySlug: "accesorios",
    price: 1595,
    originalPrice: 1950,
    badge: "bestseller",
    rating: 4.7,
    reviews: 680,
    storageOptions: ["Cable 1M"],
    images: [IMG.c2, IMG.c1, IMG.c4],
    description:
      "Carga inalámbrica rápida con acople magnético perfecto para iPhone 12 al 18 Pro Max.",
    featured: false,
    stock: 50,
    colors: [
      { name: "Blanco / Plata", hex: "#eaeaea", images: [IMG.c2, IMG.c1], stock: 30 },
      { name: "Kit PowerBank", hex: "#4b5563", images: [IMG.c3, IMG.c4], stock: 20 },
    ],
  },
];
