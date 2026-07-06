export interface Product {
  id: string;
  code: string;
  name: string;
  category: string;
  pricePiece: number;
  priceBox: number;
  boxQuantity: number; // how many pieces in a box
  stockPiece: number;
  stockBox: number;
  colorTheme: string; // Tailwind bg color class for the item badge or tag
  imageUrl?: string;
}

export type PurchaseMode = 'pieza' | 'caja';

export interface Promotion {
  id: string;
  name: string;
  description: string;
  type: 'seasonal' | 'special_combo' | 'bulk_discount';
  discountPercentage: number;
  targetCategory?: string; // e.g. "Vinos"
  targetProductCode?: string; // e.g. "V-001"
  minQuantity?: number; // min pieces or boxes to trigger
  isActive: boolean;
  bannerColor?: string; // color of badge
}

export interface CartItem {
  product: Product;
  quantityPiece: number;
  quantityBox: number;
  selectedMode: PurchaseMode;
  appliedPromotion?: Promotion;
  discountAmount: number; // calculated discount
}

export interface SaleRecord {
  id: string;
  invoiceNumber: string;
  timestamp: string;
  items: {
    productName: string;
    code: string;
    quantityPiece: number;
    quantityBox: number;
    pricePieceAtSale: number;
    priceBoxAtSale: number;
    subtotal: number;
  }[];
  subtotal: number;
  discountTotal: number;
  total: number;
  paymentMethod: 'efectivo' | 'tarjeta' | 'transferencia';
  receivedAmount?: number;
  changeAmount?: number;
  clientName?: string;
}

export interface Client {
  id: string;
  name: string;
  phone: string;
  email?: string;
  totalPurchases: number;
  loyaltyPoints: number;
  creditLimit: number;
  currentBalance: number;
}

export interface PendingTicket {
  id: string;
  cart: CartItem[];
  timestamp: string;
  clientName: string;
  notes?: string;
  total: number;
}

export interface CashSession {
  id: number;
  user_id: number;
  cashier_name: string;
  opening_cash: number;
  expected_cash?: number;
  actual_cash?: number;
  difference?: number;
  notes?: string;
  status: 'open' | 'closed';
  opening_time: string;
  closing_time?: string;
}
