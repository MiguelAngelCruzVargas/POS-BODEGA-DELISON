import { Product, Promotion } from '../types';

export const CATEGORIES = [
  { id: 'all', name: 'Todos', color: '#1f1939' },
  { id: 'vinos', name: 'Vinos', color: '#831f16' },
  { id: 'refrescos', name: 'Refrescos', color: '#3f496b' },
  { id: 'sidras', name: 'Sidras', color: '#1f92cc' },
  { id: 'mermeladas', name: 'Mermeladas', color: '#a21916' },
  { id: 'licores', name: 'Licores', color: '#8a8c9d' },
  { id: 'rompopes', name: 'Rompopes', color: '#a1805e' },
  { id: 'salsas', name: 'Salsas', color: '#831f16' },
  { id: 'cremas', name: 'Cremas', color: '#e2c996' },
  { id: 'cocteles', name: 'Cocteles', color: '#a1805e' },
  { id: 'artesanias', name: 'Artesanías', color: '#3f496b' },
  { id: 'dulces', name: 'Dulces', color: '#1f92cc' },
  { id: 'cerveza', name: 'Cerveza', color: '#a21916' }
];

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod-1',
    code: 'V-001',
    name: 'VINO BLUEBERRY 250 ML',
    category: 'vinos',
    pricePiece: 45,
    priceBox: 480, // box of 12
    boxQuantity: 12,
    stockPiece: 120,
    stockBox: 10,
    colorTheme: '#831f16',
    imageUrl: 'https://images.unsplash.com/photo-1543157145-f78c636d023d?w=400&auto=format&fit=crop&q=60'
  },
  {
    id: 'prod-2',
    code: 'V-002',
    name: 'VINO MANZANA 250 ML',
    category: 'vinos',
    pricePiece: 40,
    priceBox: 420, // box of 12
    boxQuantity: 12,
    stockPiece: 85,
    stockBox: 7,
    colorTheme: '#831f16',
    imageUrl: 'https://images.unsplash.com/photo-1571115177098-24ec43ed22da?w=400&auto=format&fit=crop&q=60'
  },
  {
    id: 'prod-3',
    code: 'V-003',
    name: 'VINO MARACUYA 250 ML',
    category: 'vinos',
    pricePiece: 45,
    priceBox: 480, // box of 12
    boxQuantity: 12,
    stockPiece: 96,
    stockBox: 8,
    colorTheme: '#831f16',
    imageUrl: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=400&auto=format&fit=crop&q=60'
  },
  {
    id: 'prod-4',
    code: 'V-004',
    name: 'VINO MEMBRILLO 750 ML',
    category: 'vinos',
    pricePiece: 120,
    priceBox: 1280, // box of 12
    boxQuantity: 12,
    stockPiece: 25,
    stockBox: 2,
    colorTheme: '#831f16',
    imageUrl: 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?w=400&auto=format&fit=crop&q=60'
  },
  {
    id: 'prod-5',
    code: 'V-005',
    name: 'VINO ZARZAMORA 250 ML',
    category: 'vinos',
    pricePiece: 45,
    priceBox: 480,
    boxQuantity: 12,
    stockPiece: 150,
    stockBox: 12,
    colorTheme: '#831f16',
    imageUrl: 'https://images.unsplash.com/photo-1506377247377-2a5b3b417ebb?w=400&auto=format&fit=crop&q=60'
  },
  {
    id: 'prod-6',
    code: 'VG-001',
    name: 'VINAGRE A GRANEL 1000 ML',
    category: 'salsas',
    pricePiece: 35,
    priceBox: 360, // box of 12
    boxQuantity: 12,
    stockPiece: 200,
    stockBox: 16,
    colorTheme: '#a1805e',
    imageUrl: 'https://images.unsplash.com/photo-1622484211148-71709c06b20c?w=400&auto=format&fit=crop&q=60'
  },
  {
    id: 'prod-7',
    code: 'R-001',
    name: 'ROMPOPE ALMENDRA 1000 ML',
    category: 'rompopes',
    pricePiece: 95,
    priceBox: 1020, // box of 12
    boxQuantity: 12,
    stockPiece: 60,
    stockBox: 5,
    colorTheme: '#e2c996',
    imageUrl: 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=400&auto=format&fit=crop&q=60'
  },
  {
    id: 'prod-8',
    code: 'R-002',
    name: 'ROMPOPE TRADICIONAL 1000 ML',
    category: 'rompopes',
    pricePiece: 85,
    priceBox: 900,
    boxQuantity: 12,
    stockPiece: 72,
    stockBox: 6,
    colorTheme: '#e2c996',
    imageUrl: 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?w=400&auto=format&fit=crop&q=60'
  },
  {
    id: 'prod-9',
    code: 'C-001',
    name: 'CREMA DE PIÑON 750 ML',
    category: 'cremas',
    pricePiece: 110,
    priceBox: 1180,
    boxQuantity: 12,
    stockPiece: 40,
    stockBox: 3,
    colorTheme: '#a1805e',
    imageUrl: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=400&auto=format&fit=crop&q=60'
  },
  {
    id: 'prod-10',
    code: 'L-001',
    name: 'LICOR DE CAFE EXQUISITO',
    category: 'licores',
    pricePiece: 130,
    priceBox: 1400,
    boxQuantity: 12,
    stockPiece: 30,
    stockBox: 2,
    colorTheme: '#1f1939',
    imageUrl: 'https://images.unsplash.com/photo-1497515114629-f71d768fd07c?w=400&auto=format&fit=crop&q=60'
  },
  {
    id: 'prod-11',
    code: 'S-001',
    name: 'SIDRA DE MANZANA EXTRA',
    category: 'sidras',
    pricePiece: 75,
    priceBox: 800,
    boxQuantity: 12,
    stockPiece: 90,
    stockBox: 7,
    colorTheme: '#1f92cc',
    imageUrl: 'https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=400&auto=format&fit=crop&q=60'
  },
  {
    id: 'prod-12',
    code: 'M-001',
    name: 'MERMELADA DE FRESA CASERA',
    category: 'mermeladas',
    pricePiece: 50,
    priceBox: 540,
    boxQuantity: 12,
    stockPiece: 110,
    stockBox: 9,
    colorTheme: '#a21916',
    imageUrl: 'https://images.unsplash.com/photo-1589135306090-e5552497678e?w=400&auto=format&fit=crop&q=60'
  }
];

export const INITIAL_PROMOTIONS: Promotion[] = [
  {
    id: 'promo-1',
    name: 'Descuento de Temporada: Vinos',
    description: '15% de descuento en la categoría Vinos comprando por pieza.',
    type: 'seasonal',
    discountPercentage: 15,
    targetCategory: 'vinos',
    isActive: true,
    bannerColor: '#831f16'
  },
  {
    id: 'promo-2',
    name: 'Mayoreo Especial Sidras',
    description: '10% de descuento adicional al comprar por cajas de Sidra.',
    type: 'bulk_discount',
    discountPercentage: 10,
    targetCategory: 'sidras',
    isActive: true,
    bannerColor: '#1f92cc'
  },
  {
    id: 'promo-3',
    name: 'Oferta Especial Rompopes',
    description: '8% de descuento especial en Rompopes.',
    type: 'special_combo',
    discountPercentage: 8,
    targetCategory: 'rompopes',
    isActive: true,
    bannerColor: '#e2c996'
  }
];
