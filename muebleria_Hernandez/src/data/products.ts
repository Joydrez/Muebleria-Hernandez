// Datos 100% sintéticos de demostración [DEMO]
export type Category =
  | 'Salas'
  | 'Recámaras'
  | 'Comedores'
  | 'Escritorios'
  | 'Muebles de descanso'
  | 'Muebles auxiliares'
  | 'Oficina';

export const CATEGORIES: Category[] = [
  'Salas',
  'Recámaras',
  'Comedores',
  'Escritorios',
  'Muebles de descanso',
  'Muebles auxiliares',
  'Oficina',
];

export type ColorVariant = { code: string; label: string };

export const COLOR_VARIANTS: ColorVariant[] = [
  { code: 'NOG', label: 'Nogal' },
  { code: 'BLA', label: 'Blanco' },
  { code: 'GRA', label: 'Grafito' },
  { code: 'MDM', label: 'Madera natural' },
  { code: 'NEG', label: 'Negro' },
  { code: 'CRU', label: 'Crudo' },
];

// URLs externas genéricas de muebles como ejemplos (D-01) — ilustrativas, no reales
const IMG: Record<Category, string[]> = {
  Salas: [
    'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800&q=60',
    'https://images.unsplash.com/photo-1540574163026-643ea20ade25?w=800&q=60',
    'https://images.unsplash.com/photo-1493150134366-cacb0bdc03fe?w=800&q=60',
  ],
  Recámaras: [
    'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=800&q=60',
    'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=800&q=60',
    'https://images.unsplash.com/photo-1540518614846-7eded433c457?w=800&q=60',
  ],
  Comedores: [
    'https://images.unsplash.com/photo-1577140917170-285929fb55b7?w=800&q=60',
    'https://images.unsplash.com/photo-1617806118233-18e1de247200?w=800&q=60',
    'https://images.unsplash.com/photo-1615066390971-03e4e1c36ddf?w=800&q=60',
  ],
  Escritorios: [
    'https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?w=800&q=60',
    'https://images.unsplash.com/photo-1524758631624-e2822e304c36?w=800&q=60',
    'https://images.unsplash.com/photo-1586023492125-027b2c045efd?w=800&q=60',
  ],
  'Muebles de descanso': [
    'https://images.unsplash.com/photo-1540574163026-643ea20ade25?w=800&q=60',
    'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800&q=60',
    'https://images.unsplash.com/photo-1631049035182-249067d7618e?w=800&q=60',
  ],
  'Muebles auxiliares': [
    'https://images.unsplash.com/photo-1595428774223-ef52624120d2?w=800&q=60',
    'https://images.unsplash.com/photo-1611486212557-88be5ff6f941?w=800&q=60',
    'https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?w=800&q=60',
  ],
  Oficina: [
    'https://images.unsplash.com/photo-1497366216548-37526070297c?w=800&q=60',
    'https://images.unsplash.com/photo-1497366811353-6870744d04b2?w=800&q=60',
    'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=800&q=60',
  ],
};

/** Producto de demostración (catálogo sintético). */
export type Product = {
  id: string;
  sku: string; // MH-0001
  variants: string[]; // SKU-Color
  name: string;
  category: Category;
  price: number;
  description: string;
  short: string;
  image: string;
  branch: BranchId;
  featured?: boolean;
};

/** Identificadores de sucursales disponibles (datos demo). */
export type BranchId = 'centro' | 'sur';

export const BRANCHES: Record<
  BranchId,
  { id: BranchId; name: string; phone: string; address: string; hours: string }
> = {
  centro: {
    id: 'centro',
    name: 'Sucursal Centro [DEMO]',
    phone: '521550000301',
    address: 'Av. Central 123 [DEMO]',
    hours: 'Lun–Sáb 9:00–19:00 [DEMO]',
  },
  sur: {
    id: 'sur',
    name: 'Sucursal Sur [DEMO]',
    phone: '521550000302',
    address: 'Av. del Sur 456 [DEMO]',
    hours: 'Lun–Sáb 9:00–19:00 [DEMO]',
  },
};

const PIECES: Record<Category, string[]> = {
  Salas: ['Sofá', 'Sillón', 'Mesa de centro', 'Reclinable', 'Loveseat'],
  Recámaras: ['Cama matrimonial', 'Buró', 'Cómoda', 'Cabecera', 'Vestidor'],
  Comedores: ['Mesa de comedor', 'Silla de comedor', 'Juego de comedor', 'Aparador'],
  Escritorios: ['Escritorio', 'Escritorio en L', 'Librero escritorio', 'Estación de trabajo'],
  'Muebles de descanso': ['Sofá cama', 'Banca descanso', 'Mueble descanso', 'Puff'],
  'Muebles auxiliares': ['Repisa', 'Consola', 'Gabinete', 'Perchero', 'Zapatera'],
  Oficina: ['Silla oficina', 'Archivero', 'Mesa de juntas', 'Cancel de oficina'],
};

const MATERIALS = ['Nogal', 'Roble', 'Pino', 'MDF', 'Arrayán'];
const MODELS = ['Aurora', 'Boreal', 'Clásica', 'Moderna', 'Rustika', 'Vintage'];

// PRNG con semilla fija para generar datos de demostración determinísticos.
function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rnd = mulberry32(2026);

function pick<T>(arr: readonly T[]) {
  return arr[Math.floor(rnd() * arr.length)];
}

function buildProducts(): Product[] {
  const list: Product[] = [];
  for (let i = 1; i <= 120; i++) {
    const category = CATEGORIES[(i - 1) % CATEGORIES.length]; // Distribución cíclica de categorías.
    const sku = `MH-${String(i).padStart(4, '0')}`;
    const name = `${pick(MATERIALS)} ${pick(PIECES[category])} ${pick(MODELS)}`;
    const price = Math.round((999 + rnd() * 48000) / 50) * 50; // Redondea el precio a múltiplos de 50 (MXN).
    const variantsCount = 2 + (i % 2); // 2 o 3
    const palette = [
      COLOR_VARIANTS[i % 6],
      COLOR_VARIANTS[(i + 2) % 6],
      COLOR_VARIANTS[(i + 4) % 6],
    ].slice(0, variantsCount);
    const chosenColors = palette.map((c) => `${sku}-${c.code}`);
    const list2 = IMG[category];
    list.push({
      id: String(i),
      sku,
      variants: chosenColors,
      name,
      category,
      price,
      description: `Producto de demostración (datos sintéticos) en categoría ${category}, acabado ${pick(MATERIALS)}. Ideal para renovar tu hogar con estilo y calidad. ${sku}.`,
      short: `Demo ${category} · acabado ${pick(MATERIALS)}`,
      image: list2[(i - 1) % list2.length],
      branch: i % 2 === 0 ? 'sur' : 'centro', // Alterna la sucursal demo entre Centro y Sur.
      featured: i <= 8,
    });
  }
  return list;
}

export const PRODUCTS: Product[] = buildProducts();
