import React, { useState, useEffect } from 'react';
import { Product, Promotion, CartItem, SaleRecord, PurchaseMode, Client, PendingTicket } from './types';
import { CATEGORIES, INITIAL_PRODUCTS, INITIAL_PROMOTIONS } from './data/mockData';
import Header from './components/Header';
import ProductCard from './components/ProductCard';
import CartList from './components/CartList';
import SalesHistory from './components/SalesHistory';
import AdminPanel from './components/AdminPanel';
import { 
  Search, 
  Barcode, 
  Sparkles, 
  TrendingUp, 
  AlertTriangle, 
  CheckCircle, 
  Tag, 
  FolderHeart,
  CalendarCheck,
  ChevronRight,
  Calculator,
  ShoppingBag,
  Database,
  TicketCheck,
  ArrowLeft,
  Users,
  Settings,
  Clock,
  Trash2,
  PlusCircle,
  Save,
  RotateCcw,
  UserPlus,
  AlertCircle,
  ShoppingCart,
  BarChart2,
  Package,
  ClipboardList,
  Eye,
  EyeOff,
  X,
  Coins,
  Percent,
  PiggyBank,
  Wine,
  Store,
  FileText,
  Lock,
  Volume2,
  VolumeX
} from 'lucide-react';


// Discount calculator function helper
function calculateItemDiscount(
  product: Product, 
  qtyPiece: number, 
  qtyBox: number, 
  promotions: Promotion[]
): { discount: number; appliedPromo?: Promotion } {
  let highestDiscountAmount = 0;
  let selectedPromo: Promotion | undefined = undefined;

  const applicablePromos = promotions.filter(p => {
    if (!p.isActive) return false;
    if (p.targetCategory && p.targetCategory.toLowerCase() === product.category.toLowerCase()) return true;
    if (p.targetProductCode && p.targetProductCode.toUpperCase() === product.code.toUpperCase()) return true;
    return false;
  });

  for (const promo of applicablePromos) {
    let currentDiscount = 0;
    if (promo.type === 'seasonal' || promo.type === 'special_combo') {
      const pieceSubtotal = qtyPiece * product.pricePiece;
      const boxSubtotal = qtyBox * product.priceBox;
      currentDiscount = (pieceSubtotal + boxSubtotal) * (promo.discountPercentage / 100);
    } else if (promo.type === 'bulk_discount') {
      const boxSubtotal = qtyBox * product.priceBox;
      currentDiscount = boxSubtotal * (promo.discountPercentage / 100);
    }

    if (currentDiscount > highestDiscountAmount) {
      highestDiscountAmount = currentDiscount;
      selectedPromo = promo;
    }
  }

  return {
    discount: highestDiscountAmount,
    appliedPromo: selectedPromo
  };
}

const INITIAL_CLIENTS: Client[] = [
  { id: 'cli-1', name: 'Cruz Antonio', phone: '2491234567', email: 'cruz@delicia.com', totalPurchases: 2500, loyaltyPoints: 250, creditLimit: 5000, currentBalance: 350 },
  { id: 'cli-2', name: 'María Gómez', phone: '2229876543', email: 'maria.gomez@gmail.com', totalPurchases: 1200, loyaltyPoints: 120, creditLimit: 3000, currentBalance: 0 },
  { id: 'cli-3', name: 'Distribuidora Tepeaca', phone: '2234567890', email: 'contacto@distepeaca.com', totalPurchases: 18450, loyaltyPoints: 1845, creditLimit: 15000, currentBalance: 4200 }
];

const INITIAL_SALES: SaleRecord[] = [
  {
    id: 'sale-1',
    invoiceNumber: 'TKT-00101',
    timestamp: '04/07/2026 10:15',
    items: [
      { productName: 'VINO BLUEBERRY 250 ML', code: 'V-001', quantityPiece: 2, quantityBox: 0, pricePieceAtSale: 45, priceBoxAtSale: 480, subtotal: 90 }
    ],
    subtotal: 90,
    discountTotal: 13.50,
    total: 76.50,
    paymentMethod: 'efectivo',
    receivedAmount: 100,
    changeAmount: 23.50,
    clientName: 'Cruz Antonio'
  },
  {
    id: 'sale-2',
    invoiceNumber: 'TKT-00102',
    timestamp: '04/07/2026 11:30',
    items: [
      { productName: 'ROMPOPE ALMENDRA 1000 ML', code: 'R-001', quantityPiece: 1, quantityBox: 0, pricePieceAtSale: 95, priceBoxAtSale: 1020, subtotal: 95 },
      { productName: 'MERMELADA DE FRESA CASERA', code: 'M-001', quantityPiece: 2, quantityBox: 0, pricePieceAtSale: 50, priceBoxAtSale: 540, subtotal: 100 }
    ],
    subtotal: 195,
    discountTotal: 7.60,
    total: 187.40,
    paymentMethod: 'tarjeta',
    clientName: 'María Gómez'
  },
  {
    id: 'sale-3',
    invoiceNumber: 'TKT-00103',
    timestamp: '04/07/2026 12:05',
    items: [
      { productName: 'SIDRA DE MANZANA EXTRA', code: 'S-001', quantityPiece: 0, quantityBox: 1, pricePieceAtSale: 75, priceBoxAtSale: 800, subtotal: 800 }
    ],
    subtotal: 800,
    discountTotal: 80.00,
    total: 720.00,
    paymentMethod: 'transferencia',
    clientName: 'Distribuidora Tepeaca'
  },
  {
    id: 'sale-4',
    invoiceNumber: 'TKT-00104',
    timestamp: '04/07/2026 12:45',
    items: [
      { productName: 'VINO MEMBRILLO 750 ML', code: 'V-004', quantityPiece: 1, quantityBox: 0, pricePieceAtSale: 120, priceBoxAtSale: 1280, subtotal: 120 },
      { productName: 'LICOR DE CAFE EXQUISITO', code: 'L-001', quantityPiece: 1, quantityBox: 0, pricePieceAtSale: 130, priceBoxAtSale: 1400, subtotal: 130 }
    ],
    subtotal: 250,
    discountTotal: 18.00,
    total: 232.00,
    paymentMethod: 'efectivo',
    receivedAmount: 300,
    changeAmount: 68.00,
    clientName: 'Cruz Antonio'
  },
  {
    id: 'sale-5',
    invoiceNumber: 'TKT-00105',
    timestamp: '04/07/2026 13:20',
    items: [
      { productName: 'ROMPOPE TRADICIONAL 1000 ML', code: 'R-002', quantityPiece: 3, quantityBox: 0, pricePieceAtSale: 85, priceBoxAtSale: 900, subtotal: 255 }
    ],
    subtotal: 255,
    discountTotal: 20.40,
    total: 234.60,
    paymentMethod: 'tarjeta',
    clientName: 'Anasol'
  }
];

export default function App() {
  // Navigation / Switch state for POS tablet launcher layout
  const [activeView, setActiveView] = useState<'dashboard' | 'venta' | 'reportes' | 'inventario' | 'clientes' | 'configuracion' | 'pendientes'>('dashboard');

  // Dynamically set document body background to match dark dashboard or light sub-views
  useEffect(() => {
    if (activeView === 'dashboard') {
      document.body.style.backgroundColor = '#0f111a';
      document.body.style.color = '#ece7e1';
    } else {
      document.body.style.backgroundColor = '#ece7e1';
      document.body.style.color = '#1f1939';
    }
  }, [activeView]);

  // Load initial states from localStorage if available, else use mock data
  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem('delicia_products');
    return saved ? JSON.parse(saved) : INITIAL_PRODUCTS;
  });

  const [promotions, setPromotions] = useState<Promotion[]>(() => {
    const saved = localStorage.getItem('delicia_promotions');
    return saved ? JSON.parse(saved) : INITIAL_PROMOTIONS;
  });

  const [sales, setSales] = useState<SaleRecord[]>(() => {
    const saved = localStorage.getItem('delicia_sales');
    return saved ? JSON.parse(saved) : INITIAL_SALES;
  });

  const [hoveredSaleIndex, setHoveredSaleIndex] = useState<number | null>(null);

  const [clients, setClients] = useState<Client[]>(() => {
    const saved = localStorage.getItem('delicia_clients');
    return saved ? JSON.parse(saved) : INITIAL_CLIENTS;
  });

  const [pendingTickets, setPendingTickets] = useState<PendingTicket[]>(() => {
    const saved = localStorage.getItem('delicia_pending_tickets');
    return saved ? JSON.parse(saved) : [];
  });

  // Strict sale-only mode by default
  const [strictMode, setStrictMode] = useState<boolean>(true);

  // Responsive state for mobile/tablet tab views
  const [mobileTab, setMobileTab] = useState<'catalog' | 'ticket'>('catalog');

  // Live clock for tablet dashboard mockup
  const [currentTime, setCurrentTime] = useState<Date>(new Date());
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTabletTime = (date: Date) => {
    const timeStr = date.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit', hour12: true });
    const days = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
    const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
    const dayName = days[date.getDay()];
    const monthName = months[date.getMonth()];
    const dayNum = date.getDate();
    return `${timeStr} ${dayName}, ${monthName} ${dayNum}`;
  };

  // Active state
  const [cart, setCart] = useState<CartItem[]>([]);
  const [showCartSidebar, setShowCartSidebar] = useState<boolean>(true);
  
  // Product Detail Modal States
  const [selectedDetailProduct, setSelectedDetailProduct] = useState<Product | null>(null);
  const [selectedDetailMode, setSelectedDetailMode] = useState<PurchaseMode>('pieza');
  const [selectedDetailQty, setSelectedDetailQty] = useState<number>(1);

  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [barcodeInput, setBarcodeInput] = useState<string>('');
  const [inventoryFilter, setInventoryFilter] = useState<'all' | 'low' | 'empty'>('all');
  const [inventoryCategoryFilter, setInventoryCategoryFilter] = useState<string>('all');
  const [showRegisterForm, setShowRegisterForm] = useState<boolean>(false);
  const [showPromoRegisterForm, setShowPromoRegisterForm] = useState<boolean>(false);
  const [showClientRegisterForm, setShowClientRegisterForm] = useState<boolean>(false);
  const [inventorySubView, setInventorySubView] = useState<'stock' | 'promotions'>('stock');
  
  // Notification states
  const [receiptSuccess, setReceiptSuccess] = useState<SaleRecord | null>(null);
  const [errorNotif, setErrorNotif] = useState<string>('');
  const [isSoundMuted, setIsSoundMuted] = useState<boolean>(() => {
    return localStorage.getItem('delicia_sound_muted') === 'true';
  });

  // Ticket-specific customization state variables with defaults and localStorage backup
  const [ticketBusinessName, setTicketBusinessName] = useState<string>(() => {
    return localStorage.getItem('ticket_business_name') || 'BODEGAS DELICIA';
  });
  const [ticketExpeditedIn, setTicketExpeditedIn] = useState<string>(() => {
    return localStorage.getItem('ticket_expedited_in') || 'ZACATLAN, PUEBLA';
  });
  const [ticketRFC, setTicketRFC] = useState<string>(() => {
    return localStorage.getItem('ticket_rfc') || 'BDE040218CE4';
  });
  const [ticketAddress, setTicketAddress] = useState<string>(() => {
    return localStorage.getItem('ticket_address') || '3A DE GALEANA NO.5 COL. CENTRO.';
  });
  const [ticketPhone, setTicketPhone] = useState<string>(() => {
    return localStorage.getItem('ticket_phone') || '797-975-13-35';
  });
  const [ticketAttendant, setTicketAttendant] = useState<string>(() => {
    return localStorage.getItem('ticket_attendant') || 'Anasol';
  });
  const [ticketFooterMessage, setTicketFooterMessage] = useState<string>(() => {
    return localStorage.getItem('ticket_footer_message') || '¡Gracias por su Compra! ¡Vuelva Pronto!';
  });
  const [ticketLogo, setTicketLogo] = useState<string>(() => {
    return localStorage.getItem('ticket_logo') || 'wine-bottle';
  });

  // Persist customized ticket properties
  useEffect(() => {
    localStorage.setItem('ticket_business_name', ticketBusinessName);
  }, [ticketBusinessName]);

  useEffect(() => {
    localStorage.setItem('ticket_expedited_in', ticketExpeditedIn);
  }, [ticketExpeditedIn]);

  useEffect(() => {
    localStorage.setItem('ticket_rfc', ticketRFC);
  }, [ticketRFC]);

  useEffect(() => {
    localStorage.setItem('ticket_address', ticketAddress);
  }, [ticketAddress]);

  useEffect(() => {
    localStorage.setItem('ticket_phone', ticketPhone);
  }, [ticketPhone]);

  useEffect(() => {
    localStorage.setItem('ticket_attendant', ticketAttendant);
  }, [ticketAttendant]);

  useEffect(() => {
    localStorage.setItem('ticket_footer_message', ticketFooterMessage);
  }, [ticketFooterMessage]);

  useEffect(() => {
    localStorage.setItem('ticket_logo', ticketLogo);
  }, [ticketLogo]);

  useEffect(() => {
    localStorage.setItem('delicia_sound_muted', isSoundMuted ? 'true' : 'false');
  }, [isSoundMuted]);

  // Persist data inside localStorage whenever they modify
  useEffect(() => {
    localStorage.setItem('delicia_products', JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem('delicia_promotions', JSON.stringify(promotions));
  }, [promotions]);

  useEffect(() => {
    localStorage.setItem('delicia_sales', JSON.stringify(sales));
  }, [sales]);

  useEffect(() => {
    localStorage.setItem('delicia_clients', JSON.stringify(clients));
  }, [clients]);

  useEffect(() => {
    localStorage.setItem('delicia_pending_tickets', JSON.stringify(pendingTickets));
  }, [pendingTickets]);

  // Handler to Park/Hold a ticket sale
  const handleParkSale = (clientName: string, notes: string) => {
    if (cart.length === 0) return;
    
    const subtotalCost = cart.reduce((acc, item) => {
      return acc + (item.quantityPiece * item.product.pricePiece) + (item.quantityBox * item.product.priceBox);
    }, 0);
    const totalDiscountAmount = cart.reduce((acc, item) => acc + item.discountAmount, 0);
    const grandTotal = Math.max(0, subtotalCost - totalDiscountAmount);

    const newPending: PendingTicket = {
      id: `pending-${Date.now()}`,
      cart,
      timestamp: new Date().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' }),
      clientName: clientName || 'Cliente General',
      notes,
      total: grandTotal
    };

    setPendingTickets(prev => [...prev, newPending]);
    setCart([]);
    showError(`¡Ticket pausado para "${newPending.clientName}"!`);
  };


  // Handler to open product detail modal
  const handleSelectProductForDetail = (product: Product) => {
    setSelectedDetailProduct(product);
    setSelectedDetailMode('pieza');
    setSelectedDetailQty(1);
  };

  // Handler to add product to Cart from Modal with a custom quantity
  const handleAddToCartFromModal = (product: Product, mode: PurchaseMode, qty: number) => {
    if (qty <= 0) return;
    const isBox = mode === 'caja';
    const piecesNeeded = isBox ? product.boxQuantity * qty : qty;

    // Check quantity already in cart
    const existingIndex = cart.findIndex(item => item.product.id === product.id);
    let currentInCartPieces = 0;
    if (existingIndex > -1) {
      const item = cart[existingIndex];
      currentInCartPieces = item.quantityPiece + (item.quantityBox * product.boxQuantity);
    }

    if (product.stockPiece < (currentInCartPieces + piecesNeeded)) {
      showError(`¡Stock insuficiente! Solo quedan ${product.stockPiece} piezas disponibles de este producto.`);
      return;
    }

    setCart(prevCart => {
      const idx = prevCart.findIndex(item => item.product.id === product.id);
      
      if (idx > -1) {
        const item = { ...prevCart[idx] };
        if (mode === 'pieza') {
          item.quantityPiece += qty;
        } else {
          item.quantityBox += qty;
        }

        // Recalculate discount
        const calc = calculateItemDiscount(item.product, item.quantityPiece, item.quantityBox, promotions);
        item.discountAmount = calc.discount;
        item.appliedPromotion = calc.appliedPromo;

        const updated = [...prevCart];
        updated[idx] = item;
        return updated;
      } else {
        const newItem: CartItem = {
          product,
          quantityPiece: mode === 'pieza' ? qty : 0,
          quantityBox: mode === 'caja' ? qty : 0,
          selectedMode: mode,
          discountAmount: 0
        };

        const calc = calculateItemDiscount(newItem.product, newItem.quantityPiece, newItem.quantityBox, promotions);
        newItem.discountAmount = calc.discount;
        newItem.appliedPromotion = calc.appliedPromo;

        return [...prevCart, newItem];
      }
    });

    // Close the modal
    setSelectedDetailProduct(null);
  };

  // Helper to get total pieces of a product already in cart
  const getQtyInCartPieces = (productId: string) => {
    const item = cart.find(it => it.product.id === productId);
    if (!item) return 0;
    return item.quantityPiece + (item.quantityBox * item.product.boxQuantity);
  };

  // Helper to calculate pricing dynamics for the detail modal
  const getModalCalculation = () => {
    if (!selectedDetailProduct) return { subtotal: 0, discount: 0, total: 0, promo: null };
    
    const isBox = selectedDetailMode === 'caja';
    const qtyPiece = isBox ? 0 : selectedDetailQty;
    const qtyBox = isBox ? selectedDetailQty : 0;
    
    const subtotal = isBox 
      ? selectedDetailProduct.priceBox * selectedDetailQty 
      : selectedDetailProduct.pricePiece * selectedDetailQty;
      
    const calc = calculateItemDiscount(selectedDetailProduct, qtyPiece, qtyBox, promotions);
    
    return {
      subtotal,
      discount: calc.discount,
      total: Math.max(0, subtotal - calc.discount),
      promo: calc.appliedPromo
    };
  };

  const handleModalIncrement = (maxQty: number) => {
    setSelectedDetailQty(prev => Math.min(maxQty, prev + 1));
  };

  const handleModalDecrement = () => {
    setSelectedDetailQty(prev => Math.max(1, prev - 1));
  };

  const handleModalModeChange = (mode: PurchaseMode) => {
    setSelectedDetailMode(mode);
    if (!selectedDetailProduct) return;
    const maxPieces = selectedDetailProduct.stockPiece - getQtyInCartPieces(selectedDetailProduct.id);
    const maxQty = mode === 'pieza' ? maxPieces : Math.floor(maxPieces / selectedDetailProduct.boxQuantity);
    setSelectedDetailQty(prev => Math.max(1, Math.min(prev, maxQty)));
  };


  // Handler to add product to Cart
  const handleAddToCart = (product: Product, mode: PurchaseMode) => {
    // Check stock
    const isBox = mode === 'caja';
    const piecesNeeded = isBox ? product.boxQuantity : 1;

    // Check quantity already in cart
    const existingIndex = cart.findIndex(item => item.product.id === product.id);
    let currentInCartPieces = 0;
    if (existingIndex > -1) {
      const item = cart[existingIndex];
      currentInCartPieces = item.quantityPiece + (item.quantityBox * product.boxQuantity);
    }

    if (product.stockPiece < (currentInCartPieces + piecesNeeded)) {
      showError(`¡Stock insuficiente! Solo quedan ${product.stockPiece} piezas disponibles de este producto.`);
      return;
    }

    setCart(prevCart => {
      const idx = prevCart.findIndex(item => item.product.id === product.id);
      
      if (idx > -1) {
        const item = { ...prevCart[idx] };
        if (mode === 'pieza') {
          item.quantityPiece += 1;
        } else {
          item.quantityBox += 1;
        }

        // Recalculate discount
        const calc = calculateItemDiscount(item.product, item.quantityPiece, item.quantityBox, promotions);
        item.discountAmount = calc.discount;
        item.appliedPromotion = calc.appliedPromo;

        const updated = [...prevCart];
        updated[idx] = item;
        return updated;
      } else {
        const newItem: CartItem = {
          product,
          quantityPiece: mode === 'pieza' ? 1 : 0,
          quantityBox: mode === 'caja' ? 1 : 0,
          selectedMode: mode,
          discountAmount: 0
        };

        const calc = calculateItemDiscount(newItem.product, newItem.quantityPiece, newItem.quantityBox, promotions);
        newItem.discountAmount = calc.discount;
        newItem.appliedPromotion = calc.appliedPromo;

        return [...prevCart, newItem];
      }
    });
  };

  // Handler to update quantity in active cart item
  const handleUpdateQuantity = (productId: string, mode: PurchaseMode, newQty: number) => {
    if (newQty < 0) return;

    setCart(prevCart => {
      const idx = prevCart.findIndex(item => item.product.id === productId);
      if (idx === -1) return prevCart;

      const item = { ...prevCart[idx] };
      const product = item.product;

      // Check stock limit for update
      const oldQtyPiece = item.quantityPiece;
      const oldQtyBox = item.quantityBox;

      const proposedQtyPiece = mode === 'pieza' ? newQty : oldQtyPiece;
      const proposedQtyBox = mode === 'caja' ? newQty : oldQtyBox;

      const totalProposedPieces = proposedQtyPiece + (proposedQtyBox * product.boxQuantity);

      if (product.stockPiece < totalProposedPieces) {
        showError(`¡Stock insuficiente! El inventario máximo es de ${product.stockPiece} piezas.`);
        return prevCart;
      }

      if (mode === 'pieza') {
        item.quantityPiece = newQty;
      } else {
        item.quantityBox = newQty;
      }

      // If both quantities became 0, remove
      if (item.quantityPiece === 0 && item.quantityBox === 0) {
        return prevCart.filter(it => it.product.id !== productId);
      }

      // Recalculate discount
      const calc = calculateItemDiscount(item.product, item.quantityPiece, item.quantityBox, promotions);
      item.discountAmount = calc.discount;
      item.appliedPromotion = calc.appliedPromo;

      const updated = [...prevCart];
      updated[idx] = item;
      return updated;
    });
  };

  // Handler to remove a specific mode or whole item
  const handleRemoveItem = (productId: string, mode: PurchaseMode) => {
    setCart(prevCart => {
      const idx = prevCart.findIndex(item => item.product.id === productId);
      if (idx === -1) return prevCart;

      const item = { ...prevCart[idx] };
      if (mode === 'pieza') {
        item.quantityPiece = 0;
      } else {
        item.quantityBox = 0;
      }

      if (item.quantityPiece === 0 && item.quantityBox === 0) {
        return prevCart.filter(it => it.product.id !== productId);
      }

      // Recalculate discount
      const calc = calculateItemDiscount(item.product, item.quantityPiece, item.quantityBox, promotions);
      item.discountAmount = calc.discount;
      item.appliedPromotion = calc.appliedPromo;

      const updated = [...prevCart];
      updated[idx] = item;
      return updated;
    });
  };

  const handleClearCart = () => {
    setCart([]);
  };

  // Barcode search / scan simulator
  const handleBarcodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!barcodeInput.trim()) return;

    const matchedProduct = products.find(
      p => p.code.toUpperCase() === barcodeInput.toUpperCase().trim()
    );

    if (matchedProduct) {
      handleAddToCart(matchedProduct, 'pieza');
      setBarcodeInput('');
    } else {
      showError(`No se encontró ningún producto con el código: "${barcodeInput}"`);
    }
  };

  // Checkout Handler
  const handleCheckout = (
    paymentMethod: 'efectivo' | 'tarjeta' | 'transferencia',
    received: number,
    client: string
  ) => {
    if (cart.length === 0) return;

    const invoiceNum = `BD-${1000 + sales.length + 1}`;
    const timestampStr = new Date().toLocaleDateString('es-MX', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });

    const itemsSold = cart.map(item => {
      const pieceCost = item.quantityPiece * item.product.pricePiece;
      const boxCost = item.quantityBox * item.product.priceBox;
      return {
        productName: item.product.name,
        code: item.product.code,
        quantityPiece: item.quantityPiece,
        quantityBox: item.quantityBox,
        pricePieceAtSale: item.product.pricePiece,
        priceBoxAtSale: item.product.priceBox,
        subtotal: pieceCost + boxCost - item.discountAmount
      };
    });

    const subtotalCost = cart.reduce((acc, item) => {
      return acc + (item.quantityPiece * item.product.pricePiece) + (item.quantityBox * item.product.priceBox);
    }, 0);

    const totalDiscountAmount = cart.reduce((acc, item) => acc + item.discountAmount, 0);
    const grandTotal = Math.max(0, subtotalCost - totalDiscountAmount);

    const newSale: SaleRecord = {
      id: `sale-${Date.now()}`,
      invoiceNumber: invoiceNum,
      timestamp: timestampStr,
      items: itemsSold,
      subtotal: subtotalCost,
      discountTotal: totalDiscountAmount,
      total: grandTotal,
      paymentMethod,
      receivedAmount: received,
      changeAmount: received > grandTotal ? received - grandTotal : 0,
      clientName: client
    };

    // Deduct stock from products
    setProducts(prevProducts => {
      return prevProducts.map(p => {
        const cartItem = cart.find(item => item.product.id === p.id);
        if (!cartItem) return p;

        const soldPieces = cartItem.quantityPiece + (cartItem.quantityBox * p.boxQuantity);
        const newStock = Math.max(0, p.stockPiece - soldPieces);
        
        return {
          ...p,
          stockPiece: newStock,
          stockBox: Math.floor(newStock / p.boxQuantity)
        };
      });
    });

    // Add to sales record list
    setSales(prevSales => [...prevSales, newSale]);
    setReceiptSuccess(newSale);
    setCart([]);
  };

  // Admin: Add dynamic product
  const handleAddProduct = (newProd: Product) => {
    setProducts(prev => [newProd, ...prev]);
  };

  // Admin: Add Promotion
  const handleAddPromotion = (newPromo: Promotion) => {
    setPromotions(prev => [newPromo, ...prev]);
  };

  // Admin: Toggle Promo activation
  const handleTogglePromo = (id: string) => {
    setPromotions(prev => {
      return prev.map(p => {
        if (p.id === id) {
          return { ...p, isActive: !p.isActive };
        }
        return p;
      });
    });
  };

  // Reset database state to original values
  const handleResetDatabase = () => {
    if (window.confirm('¿Estás seguro de que deseas reiniciar el inventario y catálogo a sus valores originales de Bodegas Delicia? Se borrarán tus ventas actuales.')) {
      setProducts(INITIAL_PRODUCTS);
      setPromotions(INITIAL_PROMOTIONS);
      setSales([]);
      setCart([]);
      localStorage.removeItem('delicia_products');
      localStorage.removeItem('delicia_promotions');
      localStorage.removeItem('delicia_sales');
      showError('Base de datos restaurada correctamente.');
    }
  };

  // Play a highly polished, sober dual-tone chime ("Sonido Sileo") using native Web Audio API
  const playNotificationSound = () => {
    if (isSoundMuted) return;
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) return;
      const ctx = new AudioContextClass();
      
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gainNode = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      
      // Warm low-pass filter to make the sound gentle, sober, and non-intrusive
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1100, ctx.currentTime);
      
      // Harmonious double chime: E5 (659.25 Hz) followed by A5 (880.00 Hz)
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(659.25, ctx.currentTime);
      
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(880.00, ctx.currentTime + 0.055);
      
      // Sound envelope: sudden start, immediate very-low gain, fast decay
      gainNode.gain.setValueAtTime(0, ctx.currentTime);
      gainNode.gain.linearRampToValueAtTime(0.06, ctx.currentTime + 0.02); // very soft 6% volume
      gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4); // quick smooth fadeout
      
      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(gainNode);
      gainNode.connect(ctx.destination);
      
      osc1.start(ctx.currentTime);
      osc2.start(ctx.currentTime + 0.055);
      
      osc1.stop(ctx.currentTime + 0.45);
      osc2.stop(ctx.currentTime + 0.45);
    } catch (e) {
      console.warn('Audio Context interaction deferred:', e);
    }
  };

  // Quick notifier
  const showError = (msg: string) => {
    setErrorNotif(msg);
    playNotificationSound();
    setTimeout(() => {
      setErrorNotif('');
    }, 4500);
  };

  // Filtering products list
  const filteredProducts = products.filter(product => {
    const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory;
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          product.code.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const isFixedLayout = activeView === 'venta' || activeView === 'inventario' || activeView === 'reportes';

  return (
    <div className={`${isFixedLayout ? 'md:h-screen md:overflow-hidden min-h-screen' : 'min-h-screen'} ${activeView === 'dashboard' ? 'bg-[#0f111a] text-[#ece7e1]' : 'bg-[#ece7e1] text-[#1f1939]'} flex flex-col font-sans transition-colors duration-200 pb-2 relative`}>
      {/* Elegant, sober, fixed system notification that slides in and does not bounce */}
      {errorNotif && (
        <div className="fixed top-5 right-5 z-[9999] max-w-sm w-[calc(100vw-40px)] bg-[#fbfaf8] border border-brand-dorado/35 shadow-xl p-3.5 flex items-start gap-3 transition-all duration-300 animate-in fade-in slide-in-from-top-4">
          <div className="p-1 rounded-none bg-brand-vino/5 border border-brand-vino/20 text-brand-vino shrink-0">
            <AlertTriangle className="w-4 h-4 stroke-[2.2]" />
          </div>
          <div className="flex-grow min-w-0">
            <h5 className="font-display font-bold text-[10px] uppercase text-brand-vino tracking-widest leading-none">Aviso del Sistema</h5>
            <p className="text-[11px] font-bold text-brand-oscuro mt-1.5 leading-relaxed font-sans">{errorNotif}</p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {/* Elegant sound mute/unmute control */}
            <button
              type="button"
              onClick={() => {
                const nextMute = !isSoundMuted;
                setIsSoundMuted(nextMute);
                // If unmuting, play a small confirmation tone so they hear the "Sileo" tone
                if (!nextMute) {
                  setTimeout(() => {
                    // Temporarily bypass the state check for immediate feedback
                    try {
                      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
                      if (!AudioContextClass) return;
                      const ctx = new AudioContextClass();
                      const osc = ctx.createOscillator();
                      const gain = ctx.createGain();
                      osc.type = 'sine';
                      osc.frequency.setValueAtTime(783.99, ctx.currentTime); // G5 note
                      gain.gain.setValueAtTime(0, ctx.currentTime);
                      gain.gain.linearRampToValueAtTime(0.05, ctx.currentTime + 0.02);
                      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.2);
                      osc.connect(gain);
                      gain.connect(ctx.destination);
                      osc.start(ctx.currentTime);
                      osc.stop(ctx.currentTime + 0.22);
                    } catch (e) {}
                  }, 50);
                }
              }}
              className="text-brand-gris/60 hover:text-brand-vino cursor-pointer transition-colors p-1 flex items-center justify-center"
              title={isSoundMuted ? "Activar Sonido Sileo" : "Silenciar Notificaciones"}
            >
              {isSoundMuted ? (
                <VolumeX className="w-4 h-4" />
              ) : (
                <Volume2 className="w-4 h-4" />
              )}
            </button>
            <button 
              type="button" 
              onClick={() => setErrorNotif('')}
              className="text-brand-gris/60 hover:text-brand-vino cursor-pointer transition-colors shrink-0 p-1 flex items-center justify-center"
              title="Cerrar aviso"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Header bar */}
      <Header strictMode={strictMode} setStrictMode={setStrictMode} currentUser="Anasol" />

      {/* Full-width Compact Ambient Greeting Bar (Seamlesly attached to Header, absolutely no side margins/spaces) */}
      {activeView === 'dashboard' && (
        <div className="bg-brand-oscuro text-white border-b border-brand-dorado/20 py-1.5 px-3 sm:px-4">
          <div className="max-w-full mx-auto flex flex-row items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="bg-brand-dorado text-brand-vino text-[8px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider shrink-0">
                ADMINISTRACIÓN
              </span>
              <h2 className="text-sm sm:text-base font-display font-bold tracking-tight text-brand-dorado">
                ¡Hola, Anasol!
              </h2>
            </div>
            <div className="text-[9px] text-brand-gris uppercase tracking-wider font-mono hidden xs:block">
              Panel Principal • Bodegas Delicia
            </div>
          </div>
        </div>
      )}

      {/* Main container with dynamic width, padding and spacing */}
      <main className={`${
        activeView === 'venta' 
          ? 'max-w-full px-1.5 py-1 space-y-1.5 md:overflow-hidden md:flex md:flex-col' 
        : activeView === 'reportes'
          ? 'max-w-full px-2 py-1.5 space-y-1.5 md:overflow-hidden md:flex md:flex-col'
          : activeView === 'dashboard' 
          ? 'max-w-full px-2 py-2 space-y-3' 
          : 'max-w-full px-2 py-2.5 space-y-3'
      } flex-grow w-full`}>
        
        {/* Urgent Alerts or errors block removed from layout flow to prevent shifting */}

        {/* Dynamic Navigation Module Title / Return Bar */}
        {activeView !== 'dashboard' && (
          <div className="bg-white border border-brand-dorado/20 shadow-xs flex flex-row gap-1.5 justify-between items-center p-1.5 rounded-none">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setActiveView('dashboard')}
                className="flex items-center gap-1 text-brand-vino hover:text-brand-vino-vivo font-black text-[10px] uppercase tracking-wider bg-brand-dorado/15 hover:bg-brand-dorado/25 rounded-none px-2.5 py-1.5 transition-all cursor-pointer self-center"
              >
                <ArrowLeft className="w-3 h-3 stroke-[2.5]" />
                <span>Menú Principal</span>
              </button>

              {activeView === 'venta' && (
                <button
                  onClick={() => setShowCartSidebar(!showCartSidebar)}
                  className="flex items-center gap-1.5 bg-[#1ebd94]/10 hover:bg-[#1ebd94]/20 text-[#1ebd94] border border-[#1ebd94]/30 font-black text-[10px] uppercase tracking-wider px-2.5 py-1.5 transition-all cursor-pointer"
                >
                  {showCartSidebar ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  <span>{showCartSidebar ? 'Ocultar Caja' : 'Ver Caja'}</span>
                  {cart.length > 0 && (
                    <span className="bg-[#1ebd94] text-white font-black px-1.5 py-0.5 rounded-full text-[8px] animate-pulse">
                      {cart.reduce((sum, item) => sum + item.quantityPiece + item.quantityBox, 0)}
                    </span>
                  )}
                </button>
              )}
            </div>
            <div className="flex items-center gap-1 font-sans font-extrabold text-[9px] uppercase text-brand-gris tracking-wider">
              <span>Módulo:</span>
              <span className="bg-brand-vino text-brand-dorado rounded px-2 py-1 font-black text-[9px]">
                {activeView === 'venta' && 'Caja / Punto de Venta'}
                {activeView === 'reportes' && 'Reportes & Analíticas'}
                {activeView === 'inventario' && 'Inventario de Licores'}
                {activeView === 'clientes' && 'Cartera de Clientes'}
                {activeView === 'configuracion' && 'Ajustes del Sistema'}
                {activeView === 'pendientes' && `Pedidos en Espera (${pendingTickets.length})`}
              </span>
            </div>
          </div>
        )}

        {/* 1. DASHBOARD VIEW */}
        {activeView === 'dashboard' && (
          <div className="space-y-6 mt-0 px-2 sm:px-6 py-4">
            {/* 2-Column Dashboard Grid matching the tablet layout exactly */}
            <div className="grid grid-cols-2 gap-4 sm:gap-6 max-w-3xl mx-auto">
              
              {/* Card 1: Venta (Emerald Green) */}
              <button
                onClick={() => setActiveView('venta')}
                className="group bg-[#1ebd94] rounded-[2rem] p-6 sm:p-10 flex flex-col items-center justify-center text-white transition-all duration-300 hover:scale-[1.03] active:scale-95 hover:brightness-[1.05] shadow-lg hover:shadow-xl cursor-pointer aspect-square relative"
              >
                <ShoppingCart className="w-16 h-16 sm:w-20 sm:h-20 text-white stroke-[1.2] drop-shadow-sm group-hover:scale-105 transition-transform" />
                <span className="font-sans font-semibold text-white text-base sm:text-xl tracking-wide mt-4">Venta</span>
                
                {/* Active Cart Quick Pill */}
                {cart.length > 0 && (
                  <span className="absolute top-4 right-4 bg-brand-dorado text-brand-vino font-black text-xs px-2.5 py-1 rounded-full shadow-md animate-pulse">
                    {cart.reduce((sum, item) => sum + item.quantityPiece + item.quantityBox, 0)} items
                  </span>
                )}
              </button>
 
              {/* Card 2: Reportes (Royal Blue) */}
              <button
                onClick={() => {
                  if (strictMode) {
                    showError("Acceso denegado: El módulo de Reportes está bloqueado para cajeros.");
                    return;
                  }
                  setActiveView('reportes');
                }}
                className={`group rounded-[2rem] p-6 sm:p-10 flex flex-col items-center justify-center text-white transition-all duration-300 active:scale-95 shadow-lg aspect-square relative ${
                  strictMode 
                    ? 'bg-[#1d70e2]/30 border-2 border-dashed border-[#1d70e2]/40 opacity-60 cursor-not-allowed' 
                    : 'bg-[#1d70e2] hover:scale-[1.03] hover:brightness-[1.05] hover:shadow-xl cursor-pointer'
                }`}
              >
                {strictMode ? (
                  <Lock className="w-16 h-16 sm:w-20 sm:h-20 text-blue-300 opacity-85" />
                ) : (
                  <BarChart2 className="w-16 h-16 sm:w-20 sm:h-20 text-white stroke-[1.2] drop-shadow-sm group-hover:scale-105 transition-transform" />
                )}
                <span className={`font-sans font-semibold text-base sm:text-xl tracking-wide mt-4 ${strictMode ? 'text-blue-200' : 'text-white'}`}>Reportes</span>
                {strictMode && (
                  <span className="absolute bottom-4 bg-brand-vino/90 border border-brand-dorado/30 text-brand-dorado text-[8px] font-black uppercase tracking-widest px-2.5 py-0.5 shadow-md">
                    🔐 Bloqueado
                  </span>
                )}
              </button>

              {/* Card 3: Inventario (Red-Orange) */}
              <button
                onClick={() => setActiveView('inventario')}
                className="group bg-[#ea4335] rounded-[2rem] p-6 sm:p-10 flex flex-col items-center justify-center text-white transition-all duration-300 hover:scale-[1.03] active:scale-95 hover:brightness-[1.05] shadow-lg hover:shadow-xl cursor-pointer aspect-square relative"
              >
                <Package className="w-16 h-16 sm:w-20 sm:h-20 text-white stroke-[1.2] drop-shadow-sm group-hover:scale-105 transition-transform" />
                <span className="font-sans font-semibold text-white text-base sm:text-xl tracking-wide mt-4">Inventario</span>

                {/* Stock Alert Dot */}
                {products.some(p => p.stockPiece < 15) && (
                  <span className="absolute top-4 right-4 bg-yellow-400 w-3.5 h-3.5 rounded-full border-2 border-white shadow-md animate-ping"></span>
                )}
                {strictMode && (
                  <span className="absolute bottom-4 bg-brand-crema border border-brand-dorado text-brand-vino text-[8px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-sm shadow-md">
                    Modo Vista
                  </span>
                )}
              </button>
 
              {/* Card 4: Clientes (Purple) */}
              <button
                onClick={() => setActiveView('clientes')}
                className="group bg-[#8c65d3] rounded-[2rem] p-6 sm:p-10 flex flex-col items-center justify-center text-white transition-all duration-300 hover:scale-[1.03] active:scale-95 hover:brightness-[1.05] shadow-lg hover:shadow-xl cursor-pointer aspect-square"
              >
                <Users className="w-16 h-16 sm:w-20 sm:h-20 text-white stroke-[1.2] drop-shadow-sm group-hover:scale-105 transition-transform" />
                <span className="font-sans font-semibold text-white text-base sm:text-xl tracking-wide mt-4">Clientes</span>
              </button>
 
              {/* Card 5: Configuración (Slate Gray) */}
              <button
                onClick={() => {
                  if (strictMode) {
                    showError("Acceso denegado: El módulo de Configuración está bloqueado para cajeros.");
                    return;
                  }
                  setActiveView('configuracion');
                }}
                className={`group rounded-[2rem] p-6 sm:p-10 flex flex-col items-center justify-center text-white transition-all duration-300 active:scale-95 shadow-lg aspect-square relative ${
                  strictMode 
                    ? 'bg-[#96a3b2]/30 border-2 border-dashed border-[#96a3b2]/40 opacity-60 cursor-not-allowed' 
                    : 'bg-[#96a3b2] hover:scale-[1.03] hover:brightness-[1.05] hover:shadow-xl cursor-pointer'
                }`}
              >
                {strictMode ? (
                  <Lock className="w-16 h-16 sm:w-20 sm:h-20 text-slate-300 opacity-85" />
                ) : (
                  <Settings className="w-16 h-16 sm:w-20 sm:h-20 text-white stroke-[1.2] drop-shadow-sm group-hover:rotate-45 transition-transform duration-500" />
                )}
                <span className={`font-sans font-semibold text-white text-base sm:text-xl tracking-wide mt-4 ${strictMode ? 'text-slate-200' : 'text-white'}`}>Configuración</span>
                {strictMode && (
                  <span className="absolute bottom-4 bg-brand-vino/90 border border-brand-dorado/30 text-brand-dorado text-[8px] font-black uppercase tracking-widest px-2.5 py-0.5 shadow-md">
                    🔐 Bloqueado
                  </span>
                )}
              </button>
 
              {/* Card 6: Pendientes (Amber Orange) */}
              <button
                onClick={() => setActiveView('pendientes')}
                className="group bg-[#f5b041] rounded-[2rem] p-6 sm:p-10 flex flex-col items-center justify-center text-white transition-all duration-300 hover:scale-[1.03] active:scale-95 hover:brightness-[1.05] shadow-lg hover:shadow-xl cursor-pointer aspect-square relative"
              >
                <ClipboardList className="w-16 h-16 sm:w-20 sm:h-20 text-white stroke-[1.2] drop-shadow-sm group-hover:scale-105 transition-transform" />
                <span className="font-sans font-semibold text-white text-base sm:text-xl tracking-wide mt-4">Pendientes</span>
                
                {/* Pending orders pill */}
                {pendingTickets.length > 0 && (
                  <span className="absolute top-4 right-4 bg-brand-vino text-white font-black text-xs w-6 h-6 rounded-full flex items-center justify-center border-2 border-white shadow-md animate-bounce">
                    {pendingTickets.length}
                  </span>
                )}
              </button>
 
            </div>
          </div>
        )}

        {/* 2. PUNTO DE VENTA WORKSPACE */}
        {activeView === 'venta' && (
          <div className="space-y-2 md:flex-grow md:flex md:flex-col md:overflow-hidden">
            {/* TWO COLUMN GRID FOR WORKSPACE: CATALOG ON THE LEFT, ACTIVE BILL TICKET ON THE RIGHT */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-2 items-start md:items-stretch md:flex-grow md:overflow-hidden">
              
              {/* CATALOG SECTION (Expands to full width col-span-12 if showCartSidebar is false) */}
              <div className={`${showCartSidebar ? 'md:col-span-7 lg:col-span-8' : 'md:col-span-12 lg:col-span-12'} space-y-2 md:flex md:flex-col md:overflow-hidden md:h-full`}>
                
                {/* SEARCH BAR & SCANNED BARCODE SIMULATOR */}
                <div className="bg-white p-1.5 rounded-none shadow-sm border border-brand-dorado/20 flex flex-col md:flex-row gap-1.5 shrink-0">
                  {/* Search input text */}
                  <div className="relative flex-grow">
                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-gris" />
                    <input
                      type="text"
                      placeholder="Buscar por Nombre de Vino, Licor o Clave..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full bg-brand-crema/20 border border-brand-dorado/15 rounded-none pl-8 pr-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-brand-vino/50 font-medium"
                    />
                  </div>

                  {/* Barcode scanner box */}
                  <form onSubmit={handleBarcodeSubmit} className="flex gap-1 min-w-[180px]">
                    <div className="relative flex-grow">
                      <Barcode className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-brand-vino" />
                      <input
                        type="text"
                        placeholder="Clave (Ej: V-001)"
                        value={barcodeInput}
                        onChange={(e) => setBarcodeInput(e.target.value)}
                        className="w-full bg-brand-crema/25 border border-brand-dorado/20 rounded-none pl-7 pr-2 py-1 text-xs font-mono focus:outline-none focus:ring-1 focus:ring-brand-vino/40"
                      />
                    </div>
                    <button
                      type="submit"
                      className="bg-brand-vino text-white text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-none hover:bg-brand-vino-vivo cursor-pointer transition flex items-center gap-1 shrink-0 border-b border-brand-vino/70 shadow-xs"
                    >
                      Enter
                    </button>
                  </form>
                </div>

                {/* SECTIONS & CATEGORIES FILTER SELECT */}
                <div className="bg-white p-1.5 rounded-none border border-brand-dorado/15 shadow-sm flex items-center justify-between gap-3 shrink-0">
                  <div className="flex items-center gap-1.5 shrink-0">
                    <FolderHeart className="w-3 h-3 text-brand-vino" />
                    <span className="text-[9px] font-black uppercase text-brand-vino tracking-wider">Categoría:</span>
                  </div>
                  
                  <div className="flex-grow">
                    <select
                      value={selectedCategory}
                      onChange={(e) => setSelectedCategory(e.target.value)}
                      className="w-full bg-brand-crema/25 border border-brand-dorado/20 rounded-none px-2 py-1 text-xs text-brand-oscuro font-bold focus:outline-none focus:ring-1 focus:ring-brand-vino/40 cursor-pointer"
                    >
                      {CATEGORIES.map((cat) => {
                        const count = cat.id === 'all' 
                          ? products.length 
                          : products.filter(p => p.category === cat.id).length;
                        return (
                          <option key={cat.id} value={cat.id} className="text-brand-oscuro font-semibold">
                            {cat.name} ({count})
                          </option>
                        );
                      })}
                    </select>
                  </div>
                </div>

                {/* PRODUCT CATALOG GRID */}
                <div className="md:flex md:flex-col md:flex-grow md:overflow-hidden">
                  <div className="flex justify-between items-center mb-1 shrink-0">
                    <span className="text-[9px] font-extrabold uppercase text-brand-vino tracking-wider">
                      Listando {filteredProducts.length} Productos Encontrados
                    </span>
                    {searchQuery && (
                      <button 
                        onClick={() => setSearchQuery('')}
                        className="text-[9px] font-bold text-brand-azul-claro underline cursor-pointer"
                      >
                        Limpiar
                      </button>
                    )}
                  </div>

                  {filteredProducts.length === 0 ? (
                    <div className="bg-white rounded-none py-12 text-center shadow-sm border border-brand-dorado/10 shrink-0">
                      <Calculator className="w-8 h-8 mx-auto mb-2 text-brand-cafe opacity-30" />
                      <p className="text-xs font-bold text-brand-oscuro">No se encontraron productos coincidentes</p>
                      <p className="text-[10px] text-brand-gris mt-0.5">Prueba seleccionando otra sección o cambiando tu palabra clave.</p>
                    </div>
                  ) : (
                    <div className="overflow-y-auto h-[calc(100vh-220px)] md:h-auto md:flex-grow pr-1">
                      <div className={`grid ${showCartSidebar ? 'grid-cols-2 sm:grid-cols-3 xl:grid-cols-4' : 'grid-cols-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6'} gap-1.5`}>
                        {filteredProducts.map((prod) => {
                          const applicablePromos = promotions.filter(
                            p => p.isActive && (p.targetCategory === prod.category || p.targetProductCode === prod.code)
                          );
                          return (
                            <ProductCard 
                              key={prod.id} 
                              product={prod} 
                              onSelectProduct={handleSelectProductForDetail}
                              activePromotionsCount={applicablePromos.length}
                            />
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* CHECKOUT CART COLUMN (4-5 Columns wide on medium-large screens) */}
              <div className={`${showCartSidebar ? 'md:col-span-5 lg:col-span-4 md:flex md:flex-col' : 'hidden'} md:h-full md:overflow-hidden space-y-2`}>
                <div className="flex-grow md:overflow-hidden">
                  <CartList 
                    cart={cart}
                    onUpdateQuantity={handleUpdateQuantity}
                    onRemoveItem={handleRemoveItem}
                    onClearCart={handleClearCart}
                    onCheckout={handleCheckout}
                    onParkSale={handleParkSale}
                  />
                </div>

                {/* Quick Promo Simulator Help Box */}
                <div className="bg-brand-dorado/10 p-2 rounded-none border border-brand-dorado/30 text-[10px] text-brand-oscuro shadow-xs shrink-0">
                  <div className="flex items-center gap-1 font-black text-brand-vino uppercase tracking-wider mb-0.5">
                    <Sparkles className="w-3 h-3 text-brand-vino fill-brand-vino" />
                    <span>Promociones Automáticas</span>
                  </div>
                  <p className="leading-relaxed text-brand-oscuro/85">
                    El sistema detecta automáticamente si el producto pertenece a una categoría con promoción activa de temporada o mayoreo, aplicando el mayor descuento disponible en caja al instante.
                  </p>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* 3. REPORTES & HISTORIAL VIEW */}
        {activeView === 'reportes' && (() => {
          // 1. Helper to calculate estimated profit for a single sale
          const getSaleEstimatedProfit = (sale: SaleRecord) => {
            let estimatedCost = 0;
            for (const item of sale.items) {
              const matchedProd = products.find(p => p.code === item.code);
              const category = matchedProd ? matchedProd.category : 'otros';
              
              let costPercentage = 0.65; // standard cost is 65% (35% profit margin)
              switch (category.toLowerCase()) {
                case 'vinos': costPercentage = 0.65; break;
                case 'licores': costPercentage = 0.60; break;
                case 'rompopes': costPercentage = 0.70; break;
                case 'sidras': costPercentage = 0.68; break;
                case 'cremas': costPercentage = 0.65; break;
                case 'mermeladas': costPercentage = 0.55; break;
                case 'salsas': costPercentage = 0.60; break;
                default: costPercentage = 0.70; break;
              }
              const itemSubtotalBeforeDiscount = (item.quantityPiece * item.pricePieceAtSale) + (item.quantityBox * item.priceBoxAtSale);
              estimatedCost += itemSubtotalBeforeDiscount * costPercentage;
            }
            if (sale.subtotal > 0 && sale.discountTotal > 0) {
              const discountRatio = sale.total / sale.subtotal;
              estimatedCost = estimatedCost * discountRatio;
            }
            return Math.max(0, sale.total - estimatedCost);
          };

          // 2. Metrics aggregates
          const totalSales = sales.reduce((sum, s) => sum + s.total, 0);
          const totalProfit = sales.reduce((sum, s) => sum + getSaleEstimatedProfit(s), 0);
          const averageMargin = totalSales > 0 ? (totalProfit / totalSales) * 100 : 0;
          const totalDiscounts = sales.reduce((sum, s) => sum + s.discountTotal, 0);
          const ticketPromedio = sales.length > 0 ? totalSales / sales.length : 0;

          // 3. Category Sales breakdown
          const categorySales: Record<string, number> = {};
          sales.forEach(sale => {
            sale.items.forEach(item => {
              const matchedProd = products.find(p => p.code === item.code);
              const cat = matchedProd ? matchedProd.category : 'otros';
              categorySales[cat] = (categorySales[cat] || 0) + item.subtotal;
            });
          });

          const sortedCategories = Object.entries(categorySales)
            .map(([cat, total]) => {
              const catObj = CATEGORIES.find(c => c.id === cat);
              return {
                id: cat,
                name: catObj ? catObj.name : cat.toUpperCase(),
                color: catObj ? catObj.color : '#831f16',
                total
              };
            })
            .sort((a, b) => b.total - a.total);

          // 4. Payment method breakdown
          const payments = sales.reduce((acc, sale) => {
            const pm = sale.paymentMethod || 'efectivo';
            acc[pm] = (acc[pm] || 0) + sale.total;
            return acc;
          }, {} as Record<string, number>);

          // 5. Chart data for last 10 sales
          const chartSales = [...sales].slice(-10);
          const maxChartValue = Math.max(...chartSales.map(s => s.total), 100);

          if (strictMode) {
            return (
              <div className="max-w-md mx-auto my-12 bg-white border border-brand-dorado/20 p-6 text-center space-y-4 shadow-md">
                <div className="w-16 h-16 bg-red-50 text-brand-vino rounded-full flex items-center justify-center mx-auto shadow-sm">
                  <Lock className="w-8 h-8 text-brand-vino" />
                </div>
                <h3 className="font-display font-black text-sm uppercase tracking-wider text-brand-oscuro">Módulo Bloqueado</h3>
                <p className="text-xs text-brand-gris leading-relaxed">
                  El acceso a los Reportes y Analíticas de ventas está restringido únicamente a administradores del sistema.
                </p>
                <button
                  onClick={() => setActiveView('dashboard')}
                  className="px-4 py-2 bg-brand-vino text-brand-dorado font-black text-xs uppercase hover:bg-brand-vino-vivo cursor-pointer transition rounded-none shadow border-b-2 border-brand-vino/50"
                >
                  Volver al Menú Principal
                </button>
              </div>
            );
          }

          return (
            <div className="md:flex-grow md:flex md:flex-col md:overflow-hidden space-y-2 min-h-0">
              {/* TWO COLUMN WORKSPACE */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 md:flex-grow md:overflow-hidden items-stretch min-h-0">
                
                {/* LEFT COLUMN: ANALYTICS & CHARTS */}
                <div className="lg:col-span-7 flex flex-col space-y-2.5 md:overflow-y-auto pr-1 min-h-0 pb-1.5">
                  
                  {/* BENTO-GRID KPI CARDS */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 shrink-0">
                    {/* KPI 1: Ventas Totales */}
                    <div className="bg-white p-3 border border-brand-dorado/15 shadow-sm relative overflow-hidden">
                      <span className="text-[8px] font-black uppercase text-brand-gris tracking-wider block">Ingresos Totales</span>
                      <p className="text-base font-extrabold font-mono text-brand-vino mt-1">
                        ${totalSales.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </p>
                      <div className="text-[8px] text-brand-gris mt-1 font-mono flex items-center gap-0.5">
                        <TrendingUp className="w-2.5 h-2.5 text-emerald-600" />
                        <span>Bruto Acumulado</span>
                      </div>
                      <Coins className="absolute right-2 bottom-2 w-7 h-7 text-brand-dorado opacity-10 pointer-events-none" />
                    </div>

                    {/* KPI 2: Ganancia Estimada */}
                    <div className="bg-white p-3 border border-brand-dorado/15 shadow-sm relative overflow-hidden">
                      <span className="text-[8px] font-black uppercase text-brand-gris tracking-wider block text-emerald-700">Ganancia Neta Est.</span>
                      <p className="text-base font-extrabold font-mono text-emerald-600 mt-1">
                        ${totalProfit.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </p>
                      <div className="text-[8px] text-brand-gris mt-1 font-mono">
                        Margen: <strong className="text-emerald-700 font-bold">{averageMargin.toFixed(1)}%</strong>
                      </div>
                      <PiggyBank className="absolute right-2 bottom-2 w-7 h-7 text-emerald-600 opacity-10 pointer-events-none" />
                    </div>

                    {/* KPI 3: Ticket Promedio */}
                    <div className="bg-white p-3 border border-brand-dorado/15 shadow-sm relative overflow-hidden">
                      <span className="text-[8px] font-black uppercase text-brand-gris tracking-wider block">Ticket Promedio</span>
                      <p className="text-base font-extrabold font-mono text-brand-oscuro mt-1">
                        ${ticketPromedio.toFixed(2)}
                      </p>
                      <div className="text-[8px] text-brand-gris mt-1 font-mono">
                        En {sales.length} transacciones
                      </div>
                      <Calculator className="absolute right-2 bottom-2 w-7 h-7 text-brand-cafe opacity-10 pointer-events-none" />
                    </div>

                    {/* KPI 4: Ahorros Otorgados */}
                    <div className="bg-white p-3 border border-brand-dorado/15 shadow-sm relative overflow-hidden">
                      <span className="text-[8px] font-black uppercase text-brand-gris tracking-wider block text-brand-vino">Ahorros Clientes</span>
                      <p className="text-base font-extrabold font-mono text-brand-vino-vivo mt-1">
                        -${totalDiscounts.toFixed(2)}
                      </p>
                      <div className="text-[8px] text-brand-gris mt-1 font-mono">
                        Promos de temporada
                      </div>
                      <Percent className="absolute right-2 bottom-2 w-7 h-7 text-brand-vino opacity-10 pointer-events-none" />
                    </div>
                  </div>

                  {/* CHART CARD 1: SALES & PROFITS TREND (SVG CHART) */}
                  <div className="bg-white p-3 border border-brand-dorado/15 shadow-sm flex flex-col shrink-0">
                    <div className="flex justify-between items-center mb-2 shrink-0">
                      <div>
                        <h4 className="text-[10px] font-black uppercase text-brand-vino tracking-wider flex items-center gap-1">
                          <span className="w-1.5 h-1.5 bg-brand-vino rounded-full animate-pulse"></span>
                          Tendencia de Ventas y Ganancias Niveladas
                        </h4>
                        <p className="text-[8px] text-brand-gris">Visualizando los últimos 10 tickets registrados secuencialmente</p>
                      </div>
                      {/* Legends */}
                      <div className="flex items-center gap-2 text-[8px] font-bold">
                        <div className="flex items-center gap-1">
                          <span className="w-2 h-2 bg-[#1ebd94] inline-block"></span>
                          <span>Venta Bruta</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <span className="w-2 h-2 bg-brand-vino inline-block"></span>
                          <span>Ganancia Est.</span>
                        </div>
                      </div>
                    </div>

                    {chartSales.length === 0 ? (
                      <div className="py-12 text-center text-brand-gris border border-dashed border-brand-crema">
                        <BarChart2 className="w-8 h-8 mx-auto mb-1.5 text-brand-cafe opacity-25" />
                        <span className="text-[10px] block font-bold">No hay transacciones suficientes para graficar</span>
                        <span className="text-[9px] block text-brand-gris/75">Registra una venta en el módulo de caja primero</span>
                      </div>
                    ) : (
                      <div className="relative">
                        {/* Interactive SVG Chart */}
                        <svg className="w-full h-36 overflow-visible" viewBox="0 0 500 150" preserveAspectRatio="none">
                          <defs>
                            {/* Gradients */}
                            <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#1ebd94" stopOpacity="0.2" />
                              <stop offset="100%" stopColor="#1ebd94" stopOpacity="0" />
                            </linearGradient>
                            <linearGradient id="profitGrad" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#831f16" stopOpacity="0.2" />
                              <stop offset="100%" stopColor="#831f16" stopOpacity="0" />
                            </linearGradient>
                          </defs>

                          {/* Grid Lines */}
                          {[0.25, 0.5, 0.75, 1].map((pct, idx) => (
                            <line 
                              key={idx}
                              x1="35" 
                              y1={130 - pct * 100} 
                              x2="480" 
                              y2={130 - pct * 100} 
                              stroke="#e2c996" 
                              strokeOpacity="0.2" 
                              strokeDasharray="3 3"
                            />
                          ))}

                          {/* Axis Bottom Line */}
                          <line x1="35" y1="130" x2="480" y2="130" stroke="#831f16" strokeOpacity="0.25" strokeWidth="1" />

                          {(() => {
                            // Calculate Coordinates for Sales & Profits
                            const points = chartSales.map((sale, idx) => {
                              const x = 40 + (idx * (430 / Math.max(chartSales.length - 1, 1)));
                              const ySale = 130 - (sale.total / maxChartValue) * 100;
                              const yProfit = 130 - (getSaleEstimatedProfit(sale) / maxChartValue) * 100;
                              return { x, ySale, yProfit, sale };
                            });

                            // Build Paths
                            let salesPath = '';
                            let profitPath = '';
                            let salesAreaPath = `M ${points[0]?.x || 40} 130 `;
                            let profitAreaPath = `M ${points[0]?.x || 40} 130 `;

                            points.forEach((pt, idx) => {
                              const cmd = idx === 0 ? 'M' : 'L';
                              salesPath += `${cmd} ${pt.x} ${pt.ySale} `;
                              profitPath += `${cmd} ${pt.x} ${pt.yProfit} `;
                              salesAreaPath += `L ${pt.x} ${pt.ySale} `;
                              profitAreaPath += `L ${pt.x} ${pt.yProfit} `;
                            });

                            if (points.length > 0) {
                              salesAreaPath += `L ${points[points.length - 1].x} 130 Z`;
                              profitAreaPath += `L ${points[points.length - 1].x} 130 Z`;
                            }

                            return (
                              <>
                                {/* Areas */}
                                {points.length > 1 && (
                                  <>
                                    <path d={salesAreaPath} fill="url(#salesGrad)" />
                                    <path d={profitAreaPath} fill="url(#profitGrad)" />
                                  </>
                                )}

                                {/* Lines */}
                                <path d={salesPath} fill="none" stroke="#1ebd94" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                                <path d={profitPath} fill="none" stroke="#831f16" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />

                                {/* Interactive Circles and Hitboxes */}
                                {points.map((pt, idx) => {
                                  const isHovered = hoveredSaleIndex === idx;
                                  return (
                                    <g key={idx}>
                                      {/* Sales dot */}
                                      <circle 
                                        cx={pt.x} 
                                        cy={pt.ySale} 
                                        r={isHovered ? 5 : 3.5} 
                                        fill="#ffffff" 
                                        stroke="#1ebd94" 
                                        strokeWidth="2.5" 
                                      />
                                      {/* Profit dot */}
                                      <circle 
                                        cx={pt.x} 
                                        cy={pt.yProfit} 
                                        r={isHovered ? 4.5 : 3} 
                                        fill="#ffffff" 
                                        stroke="#831f16" 
                                        strokeWidth="2" 
                                      />

                                      {/* Vertical hover guide line */}
                                      {isHovered && (
                                        <line 
                                          x1={pt.x} 
                                          y1="10" 
                                          x2={pt.x} 
                                          y2="130" 
                                          stroke="#831f16" 
                                          strokeWidth="1" 
                                          strokeOpacity="0.4" 
                                          strokeDasharray="2 2"
                                        />
                                      )}

                                      {/* X-axis ticks (Invoice shorthand) */}
                                      <text 
                                        x={pt.x} 
                                        y="142" 
                                        textAnchor="middle" 
                                        fontSize="7.5" 
                                        fontWeight="bold"
                                        className="fill-brand-gris font-mono"
                                      >
                                        #{pt.sale.invoiceNumber.replace('TKT-', '')}
                                      </text>

                                      {/* Hitbox rectangle for easier hovering */}
                                      <rect 
                                        x={pt.x - 15} 
                                        y="0" 
                                        width="30" 
                                        height="135" 
                                        fill="transparent" 
                                        className="cursor-pointer"
                                        onMouseEnter={() => setHoveredSaleIndex(idx)}
                                        onMouseLeave={() => setHoveredSaleIndex(null)}
                                      />
                                    </g>
                                  );
                                })}
                              </>
                            );
                          })()}
                        </svg>

                        {/* Hover Tooltip Overlay Box */}
                        {hoveredSaleIndex !== null && chartSales[hoveredSaleIndex] && (() => {
                          const sale = chartSales[hoveredSaleIndex];
                          const profit = getSaleEstimatedProfit(sale);
                          return (
                            <div className="absolute top-2 left-1/2 -translate-x-1/2 bg-brand-oscuro text-white text-[9px] p-2 border border-brand-dorado/40 shadow-xl rounded-none pointer-events-none min-w-[140px] z-10 animate-in fade-in zoom-in-95 duration-100 font-mono">
                              <p className="font-extrabold text-brand-dorado border-b border-white/10 pb-0.5 mb-1 flex justify-between">
                                <span>{sale.invoiceNumber}</span>
                                <span className="opacity-70 font-normal">{sale.timestamp.split(' ')[1]}</span>
                              </p>
                              <p className="flex justify-between">
                                <span className="text-brand-gris">Venta Bruta:</span>
                                <span className="font-bold text-[#1ebd94]">${sale.total.toFixed(2)}</span>
                              </p>
                              <p className="flex justify-between">
                                <span className="text-brand-gris">Ganancia Est:</span>
                                <span className="font-bold text-amber-300">${profit.toFixed(2)}</span>
                              </p>
                              <p className="flex justify-between">
                                <span className="text-brand-gris">Método:</span>
                                <span className="uppercase text-[8px] font-black">{sale.paymentMethod}</span>
                              </p>
                              {sale.clientName && (
                                <p className="text-[8px] text-brand-dorado/75 mt-0.5 leading-none">
                                  Cli: {sale.clientName}
                                </p>
                              )}
                            </div>
                          );
                        })()}
                      </div>
                    )}
                  </div>

                  {/* BOTTOM ROW: TWO BENTO BOXES - CATEGORY SALES & PAYMENT METHODS */}
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 flex-grow min-h-0">
                    
                    {/* Bento Box Left: Ventas por Categoría (col-span-7) */}
                    <div className="sm:col-span-7 bg-white p-3 border border-brand-dorado/15 shadow-sm flex flex-col justify-between min-h-[140px]">
                      <div>
                        <h4 className="text-[10px] font-black uppercase text-brand-oscuro tracking-wider flex items-center gap-1">
                          <FolderHeart className="w-3.5 h-3.5 text-brand-vino" />
                          Categorías de Mayor Movimiento ($)
                        </h4>
                        <p className="text-[8px] text-brand-gris mb-2 leading-none">Distribución de ingresos por licores y dulcería</p>
                      </div>

                      {sortedCategories.length === 0 ? (
                        <div className="py-6 text-center text-brand-gris text-[9px]">
                          Registra ventas para ver el desglose por categorías.
                        </div>
                      ) : (
                        <div className="space-y-2 flex-grow flex flex-col justify-center">
                          {sortedCategories.slice(0, 4).map((cat) => {
                            const pct = totalSales > 0 ? (cat.total / totalSales) * 100 : 0;
                            return (
                              <div key={cat.id} className="text-[10px]">
                                <div className="flex justify-between font-bold text-brand-oscuro mb-0.5">
                                  <span className="capitalize">{cat.name}</span>
                                  <span className="font-mono text-brand-gris">
                                    ${cat.total.toFixed(0)} <span className="text-[8px] font-normal font-sans">({pct.toFixed(0)}%)</span>
                                  </span>
                                </div>
                                <div className="w-full bg-brand-crema/40 h-2 rounded-none overflow-hidden">
                                  <div 
                                    className="h-full transition-all duration-500"
                                    style={{ 
                                      width: `${pct}%`, 
                                      backgroundColor: cat.color 
                                    }}
                                  ></div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* Bento Box Right: Métodos de Pago (col-span-5) */}
                    <div className="sm:col-span-5 bg-white p-3 border border-brand-dorado/15 shadow-sm flex flex-col justify-between min-h-[140px]">
                      <div>
                        <h4 className="text-[10px] font-black uppercase text-brand-oscuro tracking-wider flex items-center gap-1">
                          <Coins className="w-3.5 h-3.5 text-brand-vino" />
                          Métodos de Pago
                        </h4>
                        <p className="text-[8px] text-brand-gris mb-2 leading-none">Preferencia de cobro en caja</p>
                      </div>

                      <div className="space-y-2 flex-grow flex flex-col justify-center text-[10px]">
                        {[
                          { id: 'efectivo', label: 'Efectivo', color: 'bg-emerald-500', text: 'text-emerald-700' },
                          { id: 'tarjeta', label: 'Tarjeta', color: 'bg-[#1ebd94]', text: 'text-[#1ebd94]' },
                          { id: 'transferencia', label: 'Transferencia', color: 'bg-brand-dorado', text: 'text-brand-cafe' }
                        ].map((pm) => {
                          const amt = payments[pm.id] || 0;
                          const pct = totalSales > 0 ? (amt / totalSales) * 100 : 0;
                          return (
                            <div key={pm.id} className="space-y-0.5">
                              <div className="flex justify-between items-center">
                                <span className="font-bold text-brand-oscuro">{pm.label}</span>
                                <span className="font-mono font-bold text-brand-gris">
                                  ${amt.toFixed(0)}
                                </span>
                              </div>
                              <div className="flex items-center gap-1.5">
                                <div className="flex-grow bg-brand-crema/40 h-1.5 rounded-none overflow-hidden">
                                  <div className={`h-full ${pm.color}`} style={{ width: `${pct}%` }}></div>
                                </div>
                                <span className={`text-[8px] font-mono font-black ${pm.text} w-5 text-right shrink-0`}>
                                  {pct.toFixed(0)}%
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                  </div>

                </div>

                {/* RIGHT COLUMN: TRANSACTIONS LIST & TICKET JOURNAL */}
                <div className="lg:col-span-5 flex flex-col md:h-full md:overflow-hidden min-h-0">
                  <div className="flex-grow md:overflow-hidden h-full">
                    <SalesHistory 
                      sales={sales}
                      onClearHistory={() => setSales([])}
                      isFullHeight={true}
                    />
                  </div>
                </div>

              </div>
            </div>
          );
        })()}

        {/* 4. INVENTARIO VIEW (Control de Stock Táctil / Promociones) */}
        {activeView === 'inventario' && (() => {
          const filteredProductsByCategory = products.filter(p => 
            inventoryCategoryFilter === 'all' || p.category.toLowerCase() === inventoryCategoryFilter.toLowerCase()
          );

          const criticalStockProducts = products.filter(p => p.stockPiece < 5);

          return (
            <div className="space-y-3">
              {/* Selector de Sub-Vista en Inventario (Stock vs Promociones) */}
              <div className="flex border border-brand-dorado/20 bg-white p-1 gap-1 shadow-sm">
                <button
                  type="button"
                  onClick={() => setInventorySubView('stock')}
                  className={`flex-1 py-2 text-center text-[11px] font-black uppercase tracking-widest transition-all rounded-none cursor-pointer flex items-center justify-center gap-1.5 ${
                    inventorySubView === 'stock'
                      ? 'bg-brand-vino text-brand-dorado shadow'
                      : 'text-brand-oscuro hover:bg-brand-crema/45'
                  }`}
                >
                  <Package className="w-4 h-4" />
                  Control de Stock e Inventario
                </button>
                <button
                  type="button"
                  onClick={() => setInventorySubView('promotions')}
                  className={`flex-1 py-2 text-center text-[11px] font-black uppercase tracking-widest transition-all rounded-none cursor-pointer flex items-center justify-center gap-1.5 ${
                    inventorySubView === 'promotions'
                      ? 'bg-brand-vino text-brand-dorado shadow'
                      : 'text-brand-oscuro hover:bg-brand-crema/45'
                  }`}
                >
                  <Tag className="w-4 h-4" />
                  Promociones y Descuentos Activos (% OFF)
                </button>
              </div>

              {inventorySubView === 'stock' ? (
                <div className="space-y-2 animate-in fade-in duration-200">
                  {/* Alerta de Stock Muy Bajo / Crítico (< 5 unidades) */}
                  {criticalStockProducts.length > 0 && (
                    <div className="bg-red-50 border border-red-500/30 p-2.5 flex items-center justify-between gap-3 shadow-xs rounded-none animate-in fade-in duration-200">
                      <div className="flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4 text-red-600 animate-bounce shrink-0" />
                        <div>
                          <span className="block text-[10px] font-black uppercase tracking-wider text-red-800">
                            ¡Alerta de Inventario Crítico (Menos de 5 Unidades)!
                          </span>
                          <span className="text-[9px] block text-red-700 font-medium">
                            Se recomienda reabastecer de inmediato: {' '}
                            <span className="font-extrabold">
                              {criticalStockProducts.map(p => `${p.name} (${p.stockPiece} pzas)`).join(', ')}
                            </span>
                          </span>
                        </div>
                      </div>
                      <span className="font-mono font-black text-[9px] px-2 py-0.5 bg-red-600 text-white animate-pulse rounded-none uppercase shrink-0 tracking-wider">
                        {criticalStockProducts.length} Críticos
                      </span>
                    </div>
                  )}

                  {/* Resumen de Inventario Banners */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => setInventoryFilter('all')}
                      className={`text-left p-2.5 rounded-none border transition-all cursor-pointer flex items-center justify-between shadow-xs ${
                        inventoryFilter === 'all'
                          ? 'bg-brand-vino border-brand-vino text-white'
                          : 'bg-white border-brand-dorado/20 hover:bg-brand-crema/10 text-brand-oscuro'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <Database className={`w-4 h-4 ${inventoryFilter === 'all' ? 'text-brand-dorado' : 'text-brand-vino'}`} />
                        <div>
                          <span className={`block text-[10px] font-black uppercase tracking-wider ${inventoryFilter === 'all' ? 'text-brand-crema' : 'text-brand-gris'}`}>
                            Total de Productos
                          </span>
                          <span className="text-[9px] block">Mostrar todo el catálogo</span>
                        </div>
                      </div>
                      <span className={`font-mono font-black text-xs px-2 py-0.5 rounded-none ${inventoryFilter === 'all' ? 'bg-white/20 text-white' : 'bg-brand-crema text-brand-vino border border-brand-dorado/25'}`}>
                        {filteredProductsByCategory.length}
                      </span>
                    </button>
                    
                    <button
                      type="button"
                      onClick={() => setInventoryFilter('low')}
                      className={`text-left p-2.5 rounded-none border transition-all cursor-pointer flex items-center justify-between shadow-xs ${
                        inventoryFilter === 'low'
                          ? 'bg-[#ff3b30] border-[#ff3b30] text-white'
                          : 'bg-white border-brand-dorado/20 hover:bg-brand-crema/10 text-brand-oscuro'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <Package className={`w-4 h-4 ${inventoryFilter === 'low' ? 'text-white' : 'text-orange-600 animate-pulse'}`} />
                        <div>
                          <span className={`block text-[10px] font-black uppercase tracking-wider ${inventoryFilter === 'low' ? 'text-white' : 'text-brand-gris'}`}>
                            Bajo Stock (&lt; 10)
                          </span>
                          <span className="text-[9px] block">Productos por agotarse</span>
                        </div>
                      </div>
                      <span className={`font-mono font-black text-xs px-2 py-0.5 rounded-none ${inventoryFilter === 'low' ? 'bg-white/20 text-white' : 'bg-orange-50 text-orange-600 border border-orange-200'}`}>
                        {filteredProductsByCategory.filter(p => p.stockPiece > 0 && p.stockPiece < 10).length}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setInventoryFilter('empty')}
                      className={`text-left p-2.5 rounded-none border transition-all cursor-pointer flex items-center justify-between shadow-xs ${
                        inventoryFilter === 'empty'
                          ? 'bg-red-800 border-red-800 text-white'
                          : 'bg-white border-brand-dorado/20 hover:bg-brand-crema/10 text-brand-oscuro'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <X className={`w-4 h-4 ${inventoryFilter === 'empty' ? 'text-brand-dorado' : 'text-red-600'}`} />
                        <div>
                          <span className={`block text-[10px] font-black uppercase tracking-wider ${inventoryFilter === 'empty' ? 'text-white' : 'text-brand-gris'}`}>
                            Productos Agotados
                          </span>
                          <span className="text-[9px] block">Sin inventario disponible</span>
                        </div>
                      </div>
                      <span className={`font-mono font-black text-xs px-2 py-0.5 rounded-none ${inventoryFilter === 'empty' ? 'bg-white/20 text-white' : 'bg-red-50 text-red-600 border border-red-200'}`}>
                        {filteredProductsByCategory.filter(p => p.stockPiece === 0).length}
                      </span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-2">
                    
                    {/* Form column: 4 cols */}
                    {showRegisterForm && !strictMode && (
                      <div className="lg:col-span-4 space-y-2">
                        <div className="bg-white p-2.5 rounded-none border border-brand-dorado/20 shadow-xs animate-in slide-in-from-left-5 duration-200">
                          <div className="flex items-center justify-between gap-1.5 mb-2 border-b border-brand-crema pb-1.5">
                            <div className="flex items-center gap-1.5">
                              <PlusCircle className="w-4 h-4 text-brand-vino" />
                              <h3 className="font-display font-extrabold text-[11px] uppercase text-brand-oscuro tracking-wide">
                                Registrar Nuevo Producto
                              </h3>
                            </div>
                            <button
                              type="button"
                              onClick={() => setShowRegisterForm(false)}
                              className="text-brand-gris hover:text-brand-vino transition-colors cursor-pointer"
                              title="Ocultar Formulario"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          
                          <form
                            onSubmit={(e) => {
                              e.preventDefault();
                              const formData = new FormData(e.currentTarget);
                              const code = formData.get('pCode') as string;
                              const name = formData.get('pName') as string;
                              const category = formData.get('pCategory') as string;
                              const pPiece = parseFloat(formData.get('pPricePiece') as string) || 0;
                              const pBox = parseFloat(formData.get('pPriceBox') as string) || 0;
                              const boxQty = parseInt(formData.get('pBoxQty') as string) || 12;
                              const stockP = parseInt(formData.get('pStockPiece') as string) || 0;

                              if (!name || !code) {
                                showError("El código y nombre son obligatorios.");
                                return;
                              }

                              const newProd: Product = {
                                id: `prod-${Date.now()}`,
                                code: code.toUpperCase().trim(),
                                name: name.toUpperCase().trim(),
                                category,
                                pricePiece: pPiece,
                                priceBox: pBox,
                                boxQuantity: boxQty,
                                stockPiece: stockP,
                                stockBox: Math.floor(stockP / boxQty),
                                colorTheme: CATEGORIES.find(c => c.id === category)?.color || '#1f1939'
                              };

                              setProducts(prev => [newProd, ...prev]);
                              e.currentTarget.reset();
                              showError(`¡Producto "${newProd.name}" registrado con éxito!`);
                            }}
                            className="space-y-2 text-[11px]"
                          >
                            <div>
                              <label className="block text-[8px] font-black uppercase text-brand-vino mb-0.5 font-sans">Código / Clave (Único)</label>
                              <input required name="pCode" type="text" placeholder="Ej: V-005" className="w-full px-2 py-1 bg-brand-crema/40 border border-brand-dorado/20 rounded-none focus:ring-1 focus:ring-brand-vino outline-none font-bold font-mono uppercase" />
                            </div>
                            <div>
                              <label className="block text-[8px] font-black uppercase text-brand-vino mb-0.5 font-sans">Nombre del Producto</label>
                              <input required name="pName" type="text" placeholder="Ej: MERMELADA DE FRESA" className="w-full px-2 py-1 bg-brand-crema/40 border border-brand-dorado/20 rounded-none focus:ring-1 focus:ring-brand-vino outline-none font-bold uppercase" />
                            </div>
                            <div>
                              <label className="block text-[8px] font-black uppercase text-brand-vino mb-0.5 font-sans">Categoría del Producto</label>
                              <select name="pCategory" className="w-full px-2 py-1 bg-brand-crema/40 border border-brand-dorado/20 rounded-none focus:ring-1 focus:ring-brand-vino outline-none font-bold uppercase">
                                {CATEGORIES.filter(c => c.id !== 'all').map(c => (
                                  <option key={c.id} value={c.id}>{c.name.toUpperCase()}</option>
                                ))}
                              </select>
                            </div>
                            <div className="grid grid-cols-2 gap-1.5">
                              <div>
                                <label className="block text-[8px] font-black uppercase text-brand-vino mb-0.5 font-sans">Precio Pieza ($)</label>
                                <input required name="pPricePiece" type="number" placeholder="Ej: 45" className="w-full px-2 py-1 bg-brand-crema/40 border border-brand-dorado/20 rounded-none focus:ring-1 focus:ring-brand-vino outline-none font-bold font-mono" />
                              </div>
                              <div>
                                <label className="block text-[8px] font-black uppercase text-brand-vino mb-0.5 font-sans">Precio Caja ($)</label>
                                <input required name="pPriceBox" type="number" placeholder="Ej: 480" className="w-full px-2 py-1 bg-brand-crema/40 border border-brand-dorado/20 rounded-none focus:ring-1 focus:ring-brand-vino outline-none font-bold font-mono" />
                              </div>
                            </div>
                            <div className="grid grid-cols-2 gap-1.5">
                              <div>
                                <label className="block text-[8px] font-black uppercase text-brand-vino mb-0.5 font-sans">Piezas por Caja</label>
                                <input required name="pBoxQty" type="number" defaultValue="12" className="w-full px-2 py-1 bg-brand-crema/40 border border-brand-dorado/20 rounded-none focus:ring-1 focus:ring-brand-vino outline-none font-bold font-mono" />
                              </div>
                              <div>
                                <label className="block text-[8px] font-black uppercase text-brand-vino mb-0.5 font-sans">Stock Inicial (Pzas)</label>
                                <input required name="pStockPiece" type="number" placeholder="Ej: 60" className="w-full px-2 py-1 bg-brand-crema/40 border border-brand-dorado/20 rounded-none focus:ring-1 focus:ring-brand-vino outline-none font-bold font-mono" />
                              </div>
                            </div>
                            <button type="submit" className="w-full py-1.5 px-2 bg-brand-vino hover:bg-brand-vino-vivo text-brand-dorado rounded-none font-black uppercase tracking-wider text-[9px] transition-all cursor-pointer shadow border-b-2 border-brand-vino/50">
                              Registrar Producto
                            </button>
                          </form>
                        </div>
                      </div>
                    )}

                    {/* Catalog & Stock Editor column: 8 or 12 cols */}
                    <div className={`${(showRegisterForm && !strictMode) ? 'lg:col-span-8' : 'lg:col-span-12'} space-y-2 transition-all duration-300`}>
                      <div className="bg-white p-2.5 rounded-none border border-brand-dorado/20 shadow-xs space-y-2">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <Database className="w-4 h-4 text-brand-vino" />
                            <h3 className="font-display font-extrabold text-[11px] uppercase text-brand-oscuro tracking-wide">
                              Control de Stock Táctil {inventoryFilter !== 'all' && <span className="text-brand-vino-vivo font-black">({inventoryFilter === 'low' ? 'Filtrado: Bajo Stock' : 'Filtrado: Agotados'})</span>}
                            </h3>
                            {!showRegisterForm && !strictMode && (
                              <button
                                type="button"
                                onClick={() => setShowRegisterForm(true)}
                                className="ml-2 px-2 py-0.5 bg-brand-vino hover:bg-brand-vino-vivo text-brand-crema hover:text-white border border-brand-vino font-black text-[9px] uppercase tracking-wider rounded-none flex items-center gap-1 transition-all cursor-pointer"
                              >
                                <PlusCircle className="w-3 h-3" />
                                <span>Registrar Producto</span>
                              </button>
                            )}
                            {strictMode && (
                              <span className="ml-2 bg-brand-crema border border-brand-dorado text-brand-vino font-extrabold text-[8px] uppercase tracking-wider px-2.5 py-1 rounded-none shadow-xs">
                                MODO VISTA: El control de stock está bloqueado para cajeros
                              </span>
                            )}
                          </div>
                          
                          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-1.5 w-full sm:w-auto">
                            {/* Selector de Categoría para Inventario */}
                            <div className="relative w-full sm:w-44">
                              <select
                                value={inventoryCategoryFilter}
                                onChange={(e) => setInventoryCategoryFilter(e.target.value)}
                                className="w-full px-2 py-1 bg-brand-crema/40 border border-brand-dorado/20 rounded-none text-[10px] focus:ring-1 focus:ring-brand-vino outline-none font-black uppercase text-brand-vino cursor-pointer"
                              >
                                <option value="all">📁 TODAS LAS CATEGORÍAS</option>
                                {CATEGORIES.filter(c => c.id !== 'all').map(c => (
                                  <option key={c.id} value={c.id}>
                                    {c.name.toUpperCase()}
                                  </option>
                                ))}
                              </select>
                            </div>

                            {/* Rapid Search */}
                            <div className="relative w-full sm:w-48">
                              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3 h-3 text-brand-gris" />
                              <input
                                type="text"
                                placeholder="Buscar producto o código..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full pl-7 pr-2 py-1 bg-brand-crema/40 border border-brand-dorado/20 rounded-none text-[11px] focus:ring-1 focus:ring-brand-vino outline-none font-medium"
                              />
                            </div>
                          </div>
                        </div>

                        <div className="overflow-auto max-h-[calc(100vh-270px)] rounded-none border border-brand-crema">
                          <table className="w-full text-left border-collapse text-[11px]">
                            <thead>
                              <tr className="bg-brand-crema/60 text-brand-vino font-black uppercase tracking-wider border-b border-brand-dorado/20">
                                <th className="p-1.5">Código</th>
                                <th className="p-1.5">Producto</th>
                                <th className="p-1.5">Categoría</th>
                                <th className="p-1.5 text-center">Pieza ($)</th>
                                <th className="p-1.5 text-center">Caja ($)</th>
                                <th className="p-1.5 text-center">Existencias (Pzas)</th>
                                <th className="p-1.5 text-center">Stock Caja</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-brand-crema/30 font-medium">
                              {filteredProductsByCategory
                                .filter(prod => {
                                  const matchesSearch = prod.name.toLowerCase().includes(searchQuery.toLowerCase()) || prod.code.toLowerCase().includes(searchQuery.toLowerCase());
                                  if (!matchesSearch) return false;

                                  if (inventoryFilter === 'low') {
                                    return prod.stockPiece > 0 && prod.stockPiece < 10;
                                  }
                                  if (inventoryFilter === 'empty') {
                                    return prod.stockPiece <= 0;
                                  }
                                  return true;
                                })
                                .map((prod) => {
                                  const isAgotado = prod.stockPiece <= 0;
                                  const isBajoStock = prod.stockPiece > 0 && prod.stockPiece < 10;

                                  const rowBgClass = isAgotado 
                                    ? 'bg-red-700 hover:bg-red-800 text-white border-b border-red-800' 
                                    : isBajoStock 
                                    ? 'bg-[#ff3b30] hover:bg-[#e0342a] text-white border-b border-[#e0342a]' 
                                    : 'hover:bg-brand-crema/20 text-brand-oscuro border-b border-brand-crema/30';

                                  return (
                                    <tr key={prod.id} className={`${rowBgClass} transition-colors`}>
                                      <td className={`p-1.5 font-mono font-black ${isAgotado || isBajoStock ? 'text-brand-dorado' : 'text-brand-gris'}`}>
                                        {prod.code}
                                      </td>
                                      <td className="p-1.5 font-bold">
                                        <div className="flex items-center gap-1.5 flex-wrap">
                                          {prod.stockPiece < 5 && (
                                            <AlertTriangle 
                                              className={`w-3.5 h-3.5 ${isAgotado || isBajoStock ? 'text-white' : 'text-red-600'} shrink-0 animate-pulse`} 
                                              title="¡Stock crítico! Menos de 5 unidades" 
                                            />
                                          )}
                                          <span>{prod.name}</span>
                                          {isAgotado && (
                                            <span className="bg-white/20 text-brand-dorado border border-white/25 font-black uppercase text-[7px] px-1 py-0.2 rounded-none tracking-widest animate-pulse">
                                              AGOTADO
                                            </span>
                                          )}
                                          {isBajoStock && (
                                            <span className="bg-white/20 text-white font-black uppercase text-[7px] px-1 py-0.2 rounded-none tracking-widest">
                                              CRÍTICO
                                            </span>
                                          )}
                                        </div>
                                      </td>
                                      <td className={`p-1.5 uppercase text-[9px] font-black ${isAgotado || isBajoStock ? 'text-white/80' : 'text-brand-gris'}`}>
                                        {prod.category}
                                      </td>
                                      <td className="p-1.5 text-center font-mono">${prod.pricePiece.toFixed(2)}</td>
                                      <td className="p-1.5 text-center font-mono">${prod.priceBox.toFixed(2)}</td>
                                      <td className="p-1.5 text-center">
                                        {strictMode ? (
                                          <span className="font-mono font-bold text-[11px]">{prod.stockPiece}</span>
                                        ) : (
                                          <div className="flex items-center justify-center gap-1.5">
                                            <button
                                              onClick={() => {
                                                setProducts(prev => prev.map(p => {
                                                  if (p.id === prod.id) {
                                                    const newStock = Math.max(0, p.stockPiece - 1);
                                                    return { ...p, stockPiece: newStock, stockBox: Math.floor(newStock / p.boxQuantity) };
                                                  }
                                                  return p;
                                                }));
                                              }}
                                              className={`w-4.5 h-4.5 rounded-none flex items-center justify-center font-black text-[11px] cursor-pointer active:scale-90 transition-all ${
                                                isAgotado || isBajoStock 
                                                  ? 'bg-white/20 text-white hover:bg-white/35' 
                                                  : 'bg-brand-crema hover:bg-[#ff3b30] hover:text-white'
                                              }`}
                                            >
                                              -
                                            </button>
                                            <span className="font-mono font-bold w-5 text-center text-[11px]">{prod.stockPiece}</span>
                                            <button
                                              onClick={() => {
                                                setProducts(prev => prev.map(p => {
                                                  if (p.id === prod.id) {
                                                    const newStock = p.stockPiece + 1;
                                                    return { ...p, stockPiece: newStock, stockBox: Math.floor(newStock / p.boxQuantity) };
                                                  }
                                                  return p;
                                                }));
                                              }}
                                              className={`w-4.5 h-4.5 rounded-none flex items-center justify-center font-black text-[11px] cursor-pointer active:scale-90 transition-all ${
                                                isAgotado || isBajoStock 
                                                  ? 'bg-white/20 text-white hover:bg-white/35' 
                                                  : 'bg-brand-crema hover:bg-emerald-100 hover:text-emerald-600'
                                              }`}
                                            >
                                              +
                                            </button>
                                          </div>
                                        )}
                                      </td>
                                      <td className={`p-1.5 text-center font-mono font-bold ${isAgotado || isBajoStock ? 'text-white/85' : 'text-brand-gris'}`}>
                                        {prod.stockBox} cjs
                                      </td>
                                    </tr>
                                  );
                                })}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>

                  </div>
                </div>
              ) : (
                /* SECCIÓN DE PROMOCIONES Y DESCUENTOS ACTIVOS */
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-2 animate-in fade-in duration-200">
                  {/* Formulario de registro de promociones en lado izquierdo */}
                  {!strictMode && showPromoRegisterForm ? (
                    <div className="lg:col-span-4 space-y-2 animate-in slide-in-from-left-5 duration-200">
                      <div className="bg-white p-3 rounded-none border border-brand-dorado/20 shadow-xs">
                        <div className="flex items-center justify-between gap-1.5 mb-2.5 border-b border-brand-crema pb-1.5">
                          <div className="flex items-center gap-1.5">
                            <Percent className="w-4 h-4 text-brand-vino" />
                            <h3 className="font-display font-extrabold text-[11px] uppercase text-brand-oscuro tracking-wide">
                              Registrar Nueva Promoción
                            </h3>
                          </div>
                          <button
                            type="button"
                            onClick={() => setShowPromoRegisterForm(false)}
                            className="text-brand-gris hover:text-brand-vino transition-colors cursor-pointer"
                            title="Ocultar Formulario"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            const formData = new FormData(e.currentTarget);
                            const name = formData.get('promoName') as string;
                            const description = formData.get('promoDesc') as string;
                            const type = formData.get('promoType') as 'seasonal' | 'special_combo' | 'bulk_discount';
                            const discountPercentage = parseFloat(formData.get('promoDiscount') as string) || 0;
                            const targetType = formData.get('targetType') as 'category' | 'product';
                            const targetCategory = targetType === 'category' ? (formData.get('promoCategory') as string) : undefined;
                            const targetProductCode = targetType === 'product' ? (formData.get('promoProduct') as string) : undefined;
                            const colorOption = formData.get('promoColor') as string;

                            if (!name.trim() || !description.trim() || discountPercentage <= 0) {
                              showError("El nombre, descripción y descuento válido son requeridos.");
                              return;
                            }

                            const newPromo: Promotion = {
                              id: `promo-${Date.now()}`,
                              name: name.trim(),
                              description: description.trim(),
                              type,
                              discountPercentage,
                              targetCategory,
                              targetProductCode,
                              isActive: true,
                              bannerColor: colorOption
                            };

                            setPromotions(prev => [newPromo, ...prev]);
                            e.currentTarget.reset();
                            setShowPromoRegisterForm(false);
                            showError(`¡Promoción "${newPromo.name}" registrada con éxito!`);
                          }}
                          className="space-y-2 text-[11px]"
                        >
                          <div>
                            <label className="block text-[8px] font-black uppercase text-brand-vino mb-0.5">Nombre de la Promoción</label>
                            <input required name="promoName" type="text" placeholder="Ej: Especial de Verano Salsas" className="w-full px-2 py-1 bg-brand-crema/40 border border-brand-dorado/20 rounded-none focus:ring-1 focus:ring-brand-vino outline-none font-bold uppercase" />
                          </div>

                          <div>
                            <label className="block text-[8px] font-black uppercase text-brand-vino mb-0.5">Descripción de la Oferta</label>
                            <textarea required name="promoDesc" rows={2} placeholder="Ej: 10% de descuento automático en todas las salsas por pieza." className="w-full px-2 py-1 bg-brand-crema/40 border border-brand-dorado/20 rounded-none focus:ring-1 focus:ring-brand-vino outline-none font-medium text-[10px]" />
                          </div>

                          <div className="grid grid-cols-2 gap-1.5">
                            <div>
                              <label className="block text-[8px] font-black uppercase text-brand-vino mb-0.5">Tipo de Regla</label>
                              <select name="promoType" className="w-full px-1.5 py-1 bg-brand-crema/40 border border-brand-dorado/20 rounded-none text-[10px] focus:ring-1 focus:ring-brand-vino outline-none font-bold uppercase cursor-pointer">
                                <option value="seasonal">🍁 Temporada</option>
                                <option value="bulk_discount">📦 Al Mayoreo</option>
                                <option value="special_combo">🍷 Combo Especial</option>
                              </select>
                            </div>
                            <div>
                              <label className="block text-[8px] font-black uppercase text-brand-vino mb-0.5">Descuento (% OFF)</label>
                              <input required name="promoDiscount" type="number" min="1" max="99" defaultValue="10" className="w-full px-2 py-1 bg-brand-crema/40 border border-brand-dorado/20 rounded-none focus:ring-1 focus:ring-brand-vino outline-none font-bold font-mono" />
                            </div>
                          </div>

                          {/* Target Selectors */}
                          <div className="space-y-2 border-t border-b border-brand-crema py-2">
                            <div>
                              <label className="block text-[8px] font-black uppercase text-brand-vino mb-0.5">Aplicar Descuento Por:</label>
                              <select 
                                name="targetType" 
                                defaultValue="category"
                                className="w-full px-1.5 py-1 bg-brand-crema/40 border border-brand-dorado/20 rounded-none text-[10px] focus:ring-1 focus:ring-brand-vino outline-none font-bold uppercase cursor-pointer"
                                onChange={(e) => {
                                  // Simple selector to show/hide sections dynamically
                                  const val = e.target.value;
                                  const catDiv = document.getElementById('promo-cat-container');
                                  const prodDiv = document.getElementById('promo-prod-container');
                                  if (catDiv && prodDiv) {
                                    if (val === 'category') {
                                      catDiv.style.display = 'block';
                                      prodDiv.style.display = 'none';
                                    } else {
                                      catDiv.style.display = 'none';
                                      prodDiv.style.display = 'block';
                                    }
                                  }
                                }}
                              >
                                <option value="category">📂 Categoría Completa</option>
                                <option value="product">🏷️ Un Producto Específico</option>
                              </select>
                            </div>

                            <div id="promo-cat-container">
                              <label className="block text-[8px] font-black uppercase text-brand-vino mb-0.5">Seleccionar Categoría Destino</label>
                              <select name="promoCategory" className="w-full px-1.5 py-1 bg-brand-crema/40 border border-brand-dorado/20 rounded-none text-[10px] focus:ring-1 focus:ring-brand-vino outline-none font-bold uppercase cursor-pointer">
                                {CATEGORIES.filter(c => c.id !== 'all').map(c => (
                                  <option key={c.id} value={c.id}>{c.name.toUpperCase()}</option>
                                ))}
                              </select>
                            </div>

                            <div id="promo-prod-container" style={{ display: 'none' }}>
                              <label className="block text-[8px] font-black uppercase text-brand-vino mb-0.5">Seleccionar Producto Destino</label>
                              <select name="promoProduct" className="w-full px-1.5 py-1 bg-brand-crema/40 border border-brand-dorado/20 rounded-none text-[10px] focus:ring-1 focus:ring-brand-vino outline-none font-bold uppercase cursor-pointer">
                                {products.map(p => (
                                  <option key={p.id} value={p.code}>{p.code} - {p.name}</option>
                                ))}
                              </select>
                            </div>
                          </div>

                          <div>
                            <label className="block text-[8px] font-black uppercase text-brand-vino mb-1">Color Temático de Tarjeta</label>
                            <select name="promoColor" className="w-full px-1.5 py-1 bg-brand-crema/40 border border-brand-dorado/20 rounded-none text-[10px] focus:ring-1 focus:ring-brand-vino outline-none font-bold uppercase cursor-pointer">
                              <option value="#831f16">🍷 Vino Bodega (#831f16)</option>
                              <option value="#1f92cc">💧 Azul Claro (#1f92cc)</option>
                              <option value="#e2c996">👑 Dorado Real (#e2c996)</option>
                              <option value="#3f496b">🌌 Azul Grisáceo (#3f496b)</option>
                              <option value="#a21916">🔥 Vino Intenso (#a21916)</option>
                              <option value="#a1805e">🪵 Café Madera (#a1805e)</option>
                            </select>
                          </div>

                          <button type="submit" className="w-full py-1.5 px-2 bg-brand-vino hover:bg-brand-vino-vivo text-brand-dorado rounded-none font-black uppercase tracking-wider text-[9px] transition-all cursor-pointer shadow border-b-2 border-brand-vino/50 flex items-center justify-center gap-1">
                            <PlusCircle className="w-3.5 h-3.5" />
                            <span>Crear Promoción</span>
                          </button>
                        </form>
                      </div>
                    </div>
                  ) : !strictMode && !showPromoRegisterForm ? null : (
                    <div className="lg:col-span-12 p-3 bg-amber-500/10 border border-brand-dorado/30 text-brand-vino text-[11px] font-extrabold uppercase tracking-widest text-center">
                      🔐 EL REGISTRO DE NUEVAS PROMOCIONES ESTÁ BLOQUEADO EN MODO VISTA (CAJEROS)
                    </div>
                  )}

                  {/* Listado de Promociones a la Derecha */}
                  <div className={`${(!strictMode && showPromoRegisterForm) ? 'lg:col-span-8' : 'lg:col-span-12'} space-y-2 transition-all duration-300`}>
                    <div className="bg-white p-3 rounded-none border border-brand-dorado/20 shadow-xs">
                      <div className="flex items-center justify-between border-b border-brand-crema pb-1.5 mb-3">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <TicketCheck className="w-4 h-4 text-brand-vino" />
                          <h3 className="font-display font-extrabold text-[11px] uppercase text-brand-oscuro tracking-wide">
                            Campañas de Descuento Vigentes
                          </h3>
                          {!showPromoRegisterForm && !strictMode && (
                            <button
                              type="button"
                              onClick={() => setShowPromoRegisterForm(true)}
                              className="ml-2 px-2 py-0.5 bg-brand-vino hover:bg-brand-vino-vivo text-brand-crema hover:text-white border border-brand-vino font-black text-[9px] uppercase tracking-wider rounded-none flex items-center gap-1 transition-all cursor-pointer"
                            >
                              <PlusCircle className="w-3 h-3" />
                              <span>Registrar Promoción</span>
                            </button>
                          )}
                        </div>
                        <span className="font-mono text-[9px] font-black text-brand-gris uppercase">
                          {promotions.length} Promociones totales
                        </span>
                      </div>

                      {promotions.length === 0 ? (
                        <div className="text-center py-10 bg-brand-crema/10 border border-dashed border-brand-dorado/30">
                          <Percent className="w-8 h-8 mx-auto mb-2 text-brand-gris opacity-40 animate-pulse" />
                          <p className="text-xs font-black text-brand-oscuro uppercase">No hay promociones registradas</p>
                          <p className="text-[9px] text-brand-gris mt-0.5">Presiona cambiar a Modo Administrador para registrar una nueva regla de descuento.</p>
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {promotions.map((promo) => {
                            const isCategory = !!promo.targetCategory;
                            const targetLabel = isCategory 
                              ? `Categoría: ${promo.targetCategory?.toUpperCase()}` 
                              : `Cód. Producto: ${promo.targetProductCode?.toUpperCase()}`;
                            
                            const typeLabel = promo.type === 'seasonal' 
                              ? 'Campaña de Temporada' 
                              : promo.type === 'bulk_discount' 
                              ? 'Descuento de Mayoreo' 
                              : 'Combo Especial';

                            const promoThemeColor = promo.bannerColor || '#831f16';

                            return (
                              <div 
                                key={promo.id} 
                                className="border border-brand-dorado/35 bg-[#fbfaf8] hover:border-brand-dorado/60 transition-all flex flex-col justify-between p-3.5 relative"
                              >
                                <div>
                                  {/* Upper bar: Discount & Status */}
                                  <div className="flex justify-between items-center gap-2 mb-2 pb-1.5 border-b border-brand-crema/50">
                                    <span 
                                      className="font-mono font-extrabold text-[9px] px-2 py-0.5 text-brand-vino border border-brand-vino/20 bg-brand-crema/30 uppercase tracking-widest"
                                    >
                                      {promo.discountPercentage}% OFF
                                    </span>
                                    
                                    {/* Active Badge or Toggle */}
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setPromotions(prev => prev.map(p => {
                                          if (p.id === promo.id) {
                                            const updatedStatus = !p.isActive;
                                            showError(`Promoción "${p.name}" ahora está ${updatedStatus ? 'ACTIVA' : 'INACTIVA'}`);
                                            return { ...p, isActive: updatedStatus };
                                          }
                                          return p;
                                        }));
                                      }}
                                      className={`px-2 py-0.5 font-sans font-extrabold text-[8px] uppercase tracking-wider cursor-pointer transition-all ${
                                        promo.isActive 
                                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-500/20' 
                                          : 'bg-gray-50 text-gray-500 border border-gray-200'
                                      }`}
                                      title="Haz clic para cambiar estado"
                                    >
                                      ● {promo.isActive ? 'Activa' : 'Inactiva'}
                                    </button>
                                  </div>

                                  {/* Refined Typography for Title */}
                                  <h4 className="font-display font-bold text-[12.5px] uppercase text-brand-oscuro tracking-wide leading-tight mt-1">
                                    {promo.name}
                                  </h4>
                                  <p className="text-[10px] text-brand-gris mt-1.5 leading-relaxed font-sans font-medium">
                                    {promo.description}
                                  </p>

                                  {/* Elegant Tags */}
                                  <div className="mt-3.5 flex flex-wrap gap-1.5 pt-2 border-t border-brand-crema/30">
                                    <span className="bg-brand-crema/35 text-brand-vino border border-brand-dorado/20 font-mono text-[7.5px] font-bold px-2 py-0.5 uppercase tracking-wider">
                                      {targetLabel}
                                    </span>
                                    <span className="bg-brand-crema/35 text-brand-cafe border border-brand-dorado/20 font-sans text-[7.5px] font-extrabold px-2 py-0.5 uppercase tracking-wider">
                                      {typeLabel}
                                    </span>
                                  </div>
                                </div>

                                {!strictMode && (
                                  <div className="mt-4 pt-2 border-t border-brand-crema/20 flex justify-end">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        if (confirm(`¿Estás seguro de eliminar la promoción "${promo.name}"?`)) {
                                          setPromotions(prev => prev.filter(p => p.id !== promo.id));
                                          showError("Promoción eliminada correctamente.");
                                        }
                                      }}
                                      className="text-brand-gris/60 hover:text-brand-vino flex items-center gap-1 font-bold text-[8px] uppercase tracking-wider cursor-pointer transition-colors"
                                    >
                                      <Trash2 className="w-2.5 h-2.5" />
                                      Eliminar
                                    </button>
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })()}

        {/* 5. CLIENTES & CRÉDITOS VIEW */}
        {activeView === 'clientes' && (
          <div className="space-y-2">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-2">
              
              {/* Add Client Form */}
              {showClientRegisterForm && (
                <div className="lg:col-span-4 animate-in slide-in-from-left-5 duration-200">
                  <div className="bg-white p-2.5 rounded-none border border-brand-dorado/20 shadow-xs space-y-2">
                    <div className="flex items-center justify-between gap-1.5 mb-1 border-b border-brand-crema pb-1.5">
                      <div className="flex items-center gap-1.5">
                        <UserPlus className="w-4 h-4 text-brand-vino" />
                        <h3 className="font-display font-extrabold text-[11px] uppercase text-brand-oscuro tracking-wide">
                          Registrar Nuevo Cliente
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowClientRegisterForm(false)}
                        className="text-brand-gris hover:text-brand-vino transition-colors cursor-pointer"
                        title="Ocultar Formulario"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        const formData = new FormData(e.currentTarget);
                        const name = formData.get('cliName') as string;
                        const phone = formData.get('cliPhone') as string;
                        const email = formData.get('cliEmail') as string;
                        const limit = parseFloat(formData.get('cliLimit') as string) || 0;

                        if (!name.trim()) {
                          showError("El nombre del cliente es requerido.");
                          return;
                        }

                        const newCli: Client = {
                          id: `cli-${Date.now()}`,
                          name: name.trim(),
                          phone: phone.trim() || 'Sin teléfono',
                          email: email.trim() || undefined,
                          totalPurchases: 0,
                          loyaltyPoints: 0,
                          creditLimit: limit,
                          currentBalance: 0
                        };

                        setClients(prev => [newCli, ...prev]);
                        e.currentTarget.reset();
                        setShowClientRegisterForm(false);
                        showError(`¡Cliente "${newCli.name}" registrado correctamente!`);
                      }}
                      className="space-y-2 text-[11px]"
                    >
                      <div>
                        <label className="block text-[8px] font-black uppercase text-brand-vino mb-0.5">Nombre Completo</label>
                        <input
                          required
                          name="cliName"
                          type="text"
                          placeholder="Nombre del Cliente"
                          className="w-full px-2 py-1 bg-brand-crema/40 border border-brand-dorado/20 rounded-none focus:ring-1 focus:ring-brand-vino outline-none font-bold"
                        />
                      </div>

                      <div>
                        <label className="block text-[8px] font-black uppercase text-brand-vino mb-0.5">Teléfono Móvil</label>
                        <input
                          name="cliPhone"
                          type="tel"
                          placeholder="Ej. 2221234567"
                          className="w-full px-2 py-1 bg-brand-crema/40 border border-brand-dorado/20 rounded-none focus:ring-1 focus:ring-brand-vino outline-none font-bold"
                        />
                      </div>

                      <div>
                        <label className="block text-[8px] font-black uppercase text-brand-vino mb-0.5">Correo Electrónico (Opcional)</label>
                        <input
                          name="cliEmail"
                          type="email"
                          placeholder="cliente@delicia.com"
                          className="w-full px-2 py-1 bg-brand-crema/40 border border-brand-dorado/20 rounded-none focus:ring-1 focus:ring-brand-vino outline-none font-bold"
                        />
                      </div>

                      <div>
                        <label className="block text-[8px] font-black uppercase text-brand-vino mb-0.5">Límite de Crédito ($)</label>
                        <input
                          name="cliLimit"
                          type="number"
                          placeholder="Ej. 5000"
                          defaultValue="3000"
                          className="w-full px-2 py-1 bg-brand-crema/40 border border-brand-dorado/20 rounded-none focus:ring-1 focus:ring-brand-vino outline-none font-bold font-mono"
                        />
                      </div>

                      <button
                        type="submit"
                        className="w-full py-1.5 px-2 bg-brand-vino hover:bg-brand-vino-vivo text-brand-dorado rounded-none font-black uppercase tracking-wider text-[9px] transition-all cursor-pointer shadow border-b-2 border-brand-vino/50"
                      >
                        Registrar Cliente
                      </button>
                    </form>
                  </div>
                </div>
              )}

              {/* Clients Search & Cards: 8 cols */}
              <div className={`${showClientRegisterForm ? 'lg:col-span-8' : 'lg:col-span-12'} space-y-2 transition-all duration-300`}>
                <div className="bg-white p-2.5 rounded-none border border-brand-dorado/20 shadow-xs space-y-2">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <Users className="w-4 h-4 text-brand-vino" />
                      <h3 className="font-display font-extrabold text-[11px] uppercase text-brand-oscuro tracking-wide">
                        Lista de Clientes Frecuentes
                      </h3>
                      {!showClientRegisterForm && (
                        <button
                          type="button"
                          onClick={() => setShowClientRegisterForm(true)}
                          className="ml-2 px-2 py-0.5 bg-brand-vino hover:bg-brand-vino-vivo text-brand-crema hover:text-white border border-brand-vino font-black text-[9px] uppercase tracking-wider rounded-none flex items-center gap-1 transition-all cursor-pointer animate-fade-in"
                        >
                          <UserPlus className="w-3 h-3" />
                          <span>Registrar Cliente</span>
                        </button>
                      )}
                    </div>
                    {/* Search client */}
                    <div className="relative max-w-xs w-full">
                      <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3 h-3 text-brand-gris" />
                      <input
                        type="text"
                        placeholder="Buscar por nombre o teléfono..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-7 pr-2 py-1 bg-brand-crema/40 border border-brand-dorado/20 rounded-none text-[11px] focus:ring-1 focus:ring-brand-vino outline-none font-medium"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {clients
                      .filter(cli => cli.name.toLowerCase().includes(searchQuery.toLowerCase()) || cli.phone.includes(searchQuery))
                      .map(cli => (
                        <div key={cli.id} className="bg-brand-crema/25 border border-brand-dorado/15 rounded-none p-2.5 flex flex-col justify-between space-y-1.5 hover:border-brand-dorado/35 transition-colors">
                          <div>
                            <div className="flex justify-between items-start">
                              <h4 className="font-extrabold text-brand-oscuro text-xs">{cli.name}</h4>
                              <span className="bg-purple-100 text-purple-700 text-[8px] font-black px-1.5 py-0.5 rounded-none uppercase font-sans">
                                {cli.loyaltyPoints} Pts
                              </span>
                            </div>
                            <p className="text-[9px] text-brand-gris mt-0.5">Tel: {cli.phone} {cli.email && `| ${cli.email}`}</p>
                          </div>

                          <div className="bg-white p-2 rounded-none border border-brand-crema space-y-0.5 text-[11px]">
                            <div className="flex justify-between">
                              <span className="text-brand-gris">Saldo Deudor:</span>
                              <span className={`font-mono font-bold ${cli.currentBalance > 0 ? 'text-red-600' : 'text-emerald-600'}`}>
                                ${cli.currentBalance.toFixed(2)}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-brand-gris">Límite Crédito:</span>
                              <span className="font-mono text-brand-oscuro font-bold">${cli.creditLimit.toFixed(0)}</span>
                            </div>
                          </div>

                          <div className="flex gap-1.5">
                            <button
                              onClick={() => {
                                const payAmt = window.prompt(`Registrar abono para ${cli.name}. Saldo deudor: $${cli.currentBalance}. ¿Cuánto desea abonar?`);
                                if (payAmt) {
                                  const amt = parseFloat(payAmt);
                                  if (isNaN(amt) || amt <= 0) {
                                    alert("Monto inválido");
                                    return;
                                  }
                                  setClients(prev => prev.map(c => {
                                    if (c.id === cli.id) {
                                      return { ...c, currentBalance: Math.max(0, c.currentBalance - amt) };
                                    }
                                    return c;
                                  }));
                                  showError(`¡Abono de $${amt} registrado para ${cli.name}!`);
                                }
                              }}
                              className="flex-1 py-1 bg-brand-vino/10 hover:bg-brand-vino/20 text-brand-vino rounded-none font-bold text-[9px] uppercase cursor-pointer text-center"
                            >
                              Abonar Crédito
                            </button>
                            <button
                              onClick={() => {
                                if (window.confirm(`¿Seguro que deseas eliminar el registro de ${cli.name}?`)) {
                                  setClients(prev => prev.filter(c => c.id !== cli.id));
                                  showError(`Cliente eliminado.`);
                                }
                              }}
                              className="px-1.5 py-1 bg-red-50 hover:bg-red-100 text-red-600 rounded-none text-[9px] font-bold cursor-pointer"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* 6. PEDIDOS EN ESPERA (PENDIENTES) VIEW */}
        {activeView === 'pendientes' && (
          <div className="space-y-2">
            <div className="bg-white p-2.5 rounded-none border border-brand-dorado/20 shadow-xs space-y-2">
              <div className="flex items-center gap-1.5 mb-1">
                <Clock className="w-4 h-4 text-brand-vino" />
                <h3 className="font-display font-extrabold text-[11px] uppercase text-brand-oscuro tracking-wide">
                  Tickets y Ventas en Espera
                </h3>
              </div>

              {pendingTickets.length === 0 ? (
                <div className="text-center py-6 text-brand-gris bg-brand-crema/10 rounded-none border border-dashed border-brand-dorado/20">
                  <Clock className="w-8 h-8 mx-auto mb-1 opacity-25 text-brand-vino animate-pulse" />
                  <p className="text-[11px] font-extrabold text-brand-oscuro">No hay tickets pendientes</p>
                  <p className="text-[9px] text-brand-gris mt-0.5 max-w-[280px] mx-auto leading-relaxed">
                    Puedes "pausar" un ticket desde la barra lateral de la caja si un cliente olvida su cartera o decide buscar otra botella.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                  {pendingTickets.map((t) => (
                    <div key={t.id} className="bg-brand-crema/25 border border-brand-dorado/15 rounded-none p-2.5 flex flex-col justify-between hover:border-brand-dorado/35 transition-colors">
                      <div className="space-y-1.5">
                        <div className="flex justify-between items-start">
                          <div>
                            <h4 className="font-extrabold text-brand-oscuro text-xs">{t.clientName}</h4>
                            <span className="text-[8px] text-brand-gris font-mono">{t.timestamp}</span>
                          </div>
                          <span className="bg-amber-100 text-amber-700 text-[9px] font-black px-1.5 py-0.5 rounded-none uppercase tracking-wider font-mono">
                            ${t.total.toFixed(2)}
                          </span>
                        </div>

                        <div className="border-t border-brand-dorado/10 pt-1.5 space-y-1">
                          <span className="text-[8px] font-black uppercase text-brand-vino tracking-wider">Productos en Carrito:</span>
                          <div className="max-h-24 overflow-y-auto space-y-1 text-xs">
                            {t.cart.map((item, idx) => (
                              <div key={idx} className="flex justify-between text-[11px] text-brand-oscuro">
                                <span className="truncate pr-2">
                                  {item.quantityPiece > 0 && `${item.quantityPiece} pzas `}
                                  {item.quantityBox > 0 && `${item.quantityBox} cjs `}
                                  {item.product.name}
                                </span>
                                <span className="font-bold text-brand-gris shrink-0 font-mono">
                                  ${((item.quantityPiece * item.product.pricePiece) + (item.quantityBox * item.product.priceBox) - item.discountAmount).toFixed(0)}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="flex gap-1.5 pt-1.5 border-t border-brand-dorado/10 mt-1.5">
                        <button
                          onClick={() => {
                            // Load into active cart!
                            setCart(t.cart);
                            // Remove from pending
                            setPendingTickets(prev => prev.filter(tick => tick.id !== t.id));
                            // Switch view
                            setActiveView('venta');
                            showError(`¡Ticket de "${t.clientName}" cargado en la caja!`);
                          }}
                          className="flex-grow py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded-none text-[10px] font-black uppercase tracking-wider transition-colors cursor-pointer text-center"
                        >
                          Cargar en Caja
                        </button>
                        <button
                          onClick={() => {
                            if (window.confirm("¿Estás seguro de que deseas eliminar este ticket en espera?")) {
                              setPendingTickets(prev => prev.filter(tick => tick.id !== t.id));
                              showError("Ticket pendiente eliminado.");
                            }
                          }}
                          className="px-1.5 py-1 bg-red-50 hover:bg-red-100 text-red-600 rounded-none transition-colors cursor-pointer"
                          title="Descartar ticket"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* 7. CONFIGURACIÓN VIEW */}
        {activeView === 'configuracion' && (
          <div className="space-y-2">
            <div className="bg-white p-2 rounded-none border border-brand-dorado/20 text-center text-[11px] text-brand-gris shadow-xs flex flex-col sm:flex-row justify-between items-center gap-2">
              <span className="font-semibold text-brand-oscuro">🔐 Panel de Seguridad y Parámetros del Sistema de Bodegas Delicia</span>
              <button
                onClick={() => setStrictMode(!strictMode)}
                className={`px-2 py-1 rounded-none text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer ${
                  strictMode 
                    ? 'bg-brand-vino text-brand-dorado border-b border-brand-vino-vivo/50' 
                    : 'bg-emerald-600 text-white border-b border-emerald-700/50'
                }`}
              >
                {strictMode ? "🔒 Activar Modo Completo" : "🔓 Desactivar Modo Venta Estricta"}
              </button>
            </div>

            {!strictMode ? (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-2">
                <div className="lg:col-span-12">
                  {/* Admin Management panel */}
                  <AdminPanel 
                    products={products}
                    promotions={promotions}
                    onAddProduct={handleAddProduct}
                    onAddPromotion={handleAddPromotion}
                    onTogglePromotion={handleTogglePromo}
                    onResetDatabase={handleResetDatabase}
                    ticketBusinessName={ticketBusinessName}
                    setTicketBusinessName={setTicketBusinessName}
                    ticketExpeditedIn={ticketExpeditedIn}
                    setTicketExpeditedIn={setTicketExpeditedIn}
                    ticketRFC={ticketRFC}
                    setTicketRFC={setTicketRFC}
                    ticketAddress={ticketAddress}
                    setTicketAddress={setTicketAddress}
                    ticketPhone={ticketPhone}
                    setTicketPhone={setTicketPhone}
                    ticketAttendant={ticketAttendant}
                    setTicketAttendant={setTicketAttendant}
                    ticketFooterMessage={ticketFooterMessage}
                    setTicketFooterMessage={setTicketFooterMessage}
                    ticketLogo={ticketLogo}
                    setTicketLogo={setTicketLogo}
                  />
                </div>
              </div>
            ) : (
              <div className="bg-white p-4 rounded-none border border-brand-dorado/20 text-center space-y-2 shadow-xs">
                <AlertCircle className="w-8 h-8 text-brand-vino mx-auto animate-pulse" />
                <h4 className="text-xs font-extrabold text-brand-oscuro">Modo Venta Estricta Activo</h4>
                <p className="text-[11px] text-brand-gris max-w-md mx-auto leading-relaxed">
                  Por seguridad, la modificación de promociones, creación de licores nuevos y restauración de bases de datos requiere privilegios. Haz clic en el botón superior para alternar modos.
                </p>
              </div>
            )}
          </div>
        )}

      </main>

      {/* SUCCESS TICKET RECEIPT MODAL */}
      {receiptSuccess && (
        <div className="fixed inset-0 bg-brand-oscuro/95 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-[#e2e8f0]/45 border border-[#94a3b8]/30 max-w-sm w-full rounded-none shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 max-h-[95vh] flex flex-col">
            <div className="bg-emerald-600 text-white p-3 text-center shrink-0 border-b-2 border-emerald-700">
              <div className="w-10 h-10 bg-white/15 rounded-none flex items-center justify-center mx-auto mb-1.5 shadow-inner">
                <CheckCircle className="w-6 h-6 text-emerald-100" />
              </div>
              <h3 className="font-display font-black text-xs uppercase tracking-widest text-white">¡Venta Registrada Exitosamente!</h3>
              <p className="text-[10px] text-emerald-200 font-mono mt-0.5 tracking-wider">{receiptSuccess.invoiceNumber}</p>
            </div>

            {/* Scrollable container for realistic ticket */}
            <div className="p-4 overflow-y-auto flex-grow bg-brand-oscuro/20 flex justify-center">
              {/* Actual Printable Thermal Ticket on paper look */}
              <div 
                id="printable-ticket" 
                className="bg-[#fdfdfc] text-gray-900 font-mono text-[9px] p-5 relative shadow-lg leading-normal tracking-wide w-full max-w-[270px] border border-gray-300"
              >
                {/* Dotted edge look at top and bottom */}
                <div className="absolute top-0 left-0 right-0 h-1.5 bg-[radial-gradient(#ccc_2px,transparent_2px)] bg-[length:6px_6px] opacity-80 print:hidden"></div>
                
                {/* Logo section */}
                <div className="text-center space-y-1 pb-2.5 border-b border-dashed border-gray-300">
                  {ticketLogo === 'wine-bottle' && <Wine className="w-7 h-7 mx-auto text-gray-850" />}
                  {ticketLogo === 'store' && <Store className="w-7 h-7 mx-auto text-gray-850" />}
                  {ticketLogo === 'sparkles' && <Sparkles className="w-7 h-7 mx-auto text-gray-850" />}
                  {ticketLogo === 'file-text' && <FileText className="w-7 h-7 mx-auto text-gray-850" />}
                  {ticketLogo && !['wine-bottle', 'store', 'sparkles', 'file-text', 'none'].includes(ticketLogo) && (
                    <img src={ticketLogo} className="mx-auto h-12 w-auto object-contain max-w-[100px] mb-1" alt="Ticket Logo" referrerPolicy="no-referrer" />
                  )}
                  
                  <h4 className="font-bold text-[11px] text-gray-950 uppercase leading-tight tracking-tight">
                    {ticketBusinessName || 'BODEGAS DELICIA'}
                  </h4>
                  <p className="text-[8px] text-gray-700 leading-tight">
                    {ticketAddress || '3A DE GALEANA NO.5 COL. CENTRO.'}
                  </p>
                  <p className="text-[8px] text-gray-600 flex flex-col leading-tight mt-0.5">
                    <span>{ticketExpeditedIn || 'ZACATLAN, PUEBLA'}</span>
                    <span>TEL: {ticketPhone || '797-975-13-35'}</span>
                    <span>RFC: {ticketRFC || 'BDE040218CE4'}</span>
                  </p>
                </div>

                {/* Metadata items */}
                <div className="py-2.5 text-[8px] text-gray-700 space-y-0.5 border-b border-dashed border-gray-300">
                  <div className="flex justify-between">
                    <span>TICKET NÚMERO:</span>
                    <span className="font-bold text-gray-950">{receiptSuccess.invoiceNumber}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>FECHA:</span>
                    <span>{receiptSuccess.timestamp}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>LE ATENDIÓ:</span>
                    <span className="font-bold text-gray-950 uppercase">{ticketAttendant}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>CLIENTE:</span>
                    <span className="font-bold text-gray-950 uppercase">{receiptSuccess.clientName || 'CLIENTE GENERAL'}</span>
                  </div>
                </div>

                {/* Columns Header */}
                <div className="py-1.5 border-b border-dashed border-gray-300 flex text-[8.5px] font-bold text-gray-950">
                  <span className="w-10 shrink-0">CANT.</span>
                  <span className="flex-grow">DESCRIPCIÓN</span>
                  <span className="w-12 text-right shrink-0">IMPORT.</span>
                </div>

                {/* Simulated list items */}
                <div className="py-2 border-b border-dashed border-gray-300 text-[8px] text-gray-850 space-y-2">
                  {receiptSuccess.items.map((it, idx) => {
                    const parts: string[] = [];
                    if (it.quantityPiece > 0) parts.push(`${it.quantityPiece} PZA`);
                    if (it.quantityBox > 0) parts.push(`${it.quantityBox} CJ`);
                    const qtyStr = parts.join(' / ');

                    return (
                      <div key={idx}>
                        <div className="flex items-start">
                          <span className="w-10 shrink-0 font-bold">{qtyStr}</span>
                          <span className="flex-grow uppercase text-gray-900 leading-snug">{it.productName}</span>
                          <span className="w-12 text-right shrink-0 font-bold font-mono text-gray-950">${it.subtotal.toFixed(2)}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Calculations summary */}
                <div className="py-2.5 space-y-1 text-[8.5px] text-gray-800">
                  <div className="flex justify-between">
                    <span>SUBTOTAL:</span>
                    <span className="font-mono font-bold">${receiptSuccess.subtotal.toFixed(2)}</span>
                  </div>
                  {receiptSuccess.discountTotal > 0 && (
                    <div className="flex justify-between text-red-700">
                      <span>AHORRO PROMO:</span>
                      <span className="font-mono font-bold">-${receiptSuccess.discountTotal.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>IVA:</span>
                    <span className="font-bold">INCLUIDO</span>
                  </div>
                  <div className="flex justify-between text-[11px] font-black text-gray-950 border-t border-dotted border-gray-400 pt-1.5 mt-1.5">
                    <span>TOTAL COMPRA:</span>
                    <span className="font-mono">${receiptSuccess.total.toFixed(2)}</span>
                  </div>
                </div>

                {/* Payment values */}
                <div className="py-2 border-t border-dashed border-gray-300 text-[8px] text-gray-700 space-y-0.5">
                  <div className="flex justify-between">
                    <span>MÉTODO DE PAGO:</span>
                    <span className="font-bold uppercase">{receiptSuccess.paymentMethod}</span>
                  </div>
                  {receiptSuccess.paymentMethod === 'efectivo' && (
                    <>
                      <div className="flex justify-between">
                        <span>IMPORTE RECIBIDO:</span>
                        <span className="font-mono font-bold">${(receiptSuccess.receivedAmount || 0).toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>CAMBIO ENTREGADO:</span>
                        <span className="font-mono font-bold text-emerald-800">${(receiptSuccess.changeAmount || 0).toFixed(2)}</span>
                      </div>
                    </>
                  )}
                </div>

                {/* Barcode representation */}
                <div className="py-3 flex flex-col items-center justify-center space-y-1">
                  <div className="h-7 w-full max-w-[150px] bg-[repeating-linear-gradient(90deg,#000,#000_2px,transparent_2px,transparent_5px)] opacity-90"></div>
                  <span className="text-[6px] tracking-[4px] text-gray-500 font-bold">{receiptSuccess.invoiceNumber.replace(/[^a-zA-Z0-9]/g, '') || '040218CE4'}</span>
                </div>

                {/* Custom Greeting text */}
                <div className="text-center pt-2 border-t border-dashed border-gray-300 text-[8.5px] font-black text-gray-950 uppercase leading-snug">
                  {ticketFooterMessage || '¡Gracias por su Compra! ¡Vuelva Pronto!'}
                </div>

                {/* Dotted Tear Look at bottom */}
                <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-[radial-gradient(#ccc_2px,transparent_2px)] bg-[length:6px_6px] opacity-80 print:hidden"></div>
              </div>
            </div>

            <div className="bg-brand-crema px-4 py-3 flex gap-2 shrink-0 border-t border-brand-dorado/20">
              <button
                onClick={() => {
                  window.print();
                }}
                className="flex-1 py-2 bg-brand-vino hover:bg-brand-vino-vivo text-white rounded-none text-xs font-black uppercase tracking-wider transition-all cursor-pointer text-center border-b border-brand-vino-vivo shadow-xs"
              >
                Imprimir Ticket
              </button>
              <button
                onClick={() => setReceiptSuccess(null)}
                className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-none text-xs font-black uppercase tracking-wider transition-all cursor-pointer text-center border-b border-emerald-800 shadow-xs"
              >
                Aceptar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PRODUCT DETAIL MODAL */}
      {selectedDetailProduct && (() => {
        const product = selectedDetailProduct;
        const qtyInCartPieces = getQtyInCartPieces(product.id);
        const remainingPieces = product.stockPiece - qtyInCartPieces;
        const isBox = selectedDetailMode === 'caja';
        const maxQty = isBox ? Math.floor(remainingPieces / product.boxQuantity) : remainingPieces;
        
        // Safety bounds
        const currentQty = Math.max(0, Math.min(selectedDetailQty, maxQty));
        
        const calculation = getModalCalculation();
        const isOutOfStock = product.stockPiece <= 0;
        const isInsufficientStockForChoice = remainingPieces <= 0 || (isBox && remainingPieces < product.boxQuantity);

        return (
          <div className="fixed inset-0 bg-brand-oscuro/85 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in duration-150">
            <div className="bg-white max-w-2xl w-full rounded-none shadow-2xl overflow-hidden border border-brand-dorado flex flex-col md:flex-row max-h-[92vh] md:max-h-[85vh] animate-in fade-in zoom-in-95 duration-200 relative">
              
              {/* Close Button Top Right */}
              <button 
                onClick={() => setSelectedDetailProduct(null)}
                className="absolute top-3 right-3 z-30 bg-white/90 hover:bg-white text-brand-oscuro p-1.5 rounded-none border border-brand-dorado/25 transition-all cursor-pointer shadow-sm flex items-center justify-center"
              >
                <span className="text-base font-black">&times;</span>
              </button>

              {/* Left Column: Image & Badges */}
              <div className="w-full md:w-1/2 bg-brand-crema/25 relative min-h-[250px] md:min-h-full border-b md:border-b-0 md:border-r border-brand-dorado/15 shrink-0 overflow-hidden flex flex-col justify-center">
                <div className="md:absolute md:inset-0 w-full h-full flex flex-col items-center justify-center p-4">
                  {product.imageUrl ? (
                    <img 
                      src={product.imageUrl} 
                      alt={product.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover absolute inset-0"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center text-brand-cafe/30">
                      <Package className="w-16 h-16 stroke-[1.2] mb-1.5" />
                      <span className="text-[10px] uppercase font-black tracking-widest text-brand-cafe/40">Sin Imagen</span>
                    </div>
                  )}
                </div>
                
                {/* Overlay Tags */}
                <div className="absolute bottom-3 left-3 flex flex-col gap-1.5 items-start z-10">
                  <span 
                    style={{ backgroundColor: product.colorTheme }}
                    className="uppercase tracking-wider font-extrabold text-[9px] text-white px-2 py-0.5 shadow-md rounded-none"
                  >
                    {product.category}
                  </span>
                  <span className="font-mono text-brand-vino bg-brand-dorado/90 px-2 py-0.5 border border-brand-vino/20 text-[9px] shadow-md font-bold rounded-none">
                    Código: {product.code}
                  </span>
                </div>

                {isOutOfStock && (
                  <div className="absolute inset-0 bg-black/60 flex items-center justify-center z-20">
                    <span className="bg-red-600 text-white font-black text-xs px-4 py-1.5 tracking-wider uppercase rounded-none">
                      Totalmente Agotado
                    </span>
                  </div>
                )}
              </div>

              {/* Right Column: Details & Adding Form */}
              <div className="p-5 md:p-6 md:w-1/2 flex flex-col justify-between overflow-y-auto max-h-[50vh] md:max-h-full">
                <div className="space-y-4">
                  
                  {/* Name and Basic Metadata */}
                  <div>
                    <h3 className="font-sans font-bold text-base sm:text-lg text-brand-oscuro tracking-tight leading-tight mb-1">
                      {product.name}
                    </h3>
                    
                    {/* Stock Alert Info */}
                    <div className="flex items-center gap-1.5 text-xs mt-1.5">
                      <div className="flex items-center gap-1 text-brand-gris">
                        <Package className="w-3.5 h-3.5 text-brand-cafe" />
                        <span>Inventario Total:</span>
                      </div>
                      <span className={`font-mono font-bold px-1.5 py-0.5 rounded-none ${
                        product.stockPiece <= 0 
                          ? 'text-red-600 bg-red-50' 
                          : product.stockPiece < 15 
                          ? 'text-orange-600 bg-orange-50' 
                          : 'text-emerald-700 bg-emerald-50'
                      }`}>
                        {product.stockPiece} pzas ({product.stockBox} Cjs)
                      </span>
                    </div>

                    {qtyInCartPieces > 0 && (
                      <p className="text-[10px] text-brand-azul-claro font-bold mt-1">
                        * Ya tienes {qtyInCartPieces} piezas en la venta actual.
                      </p>
                    )}
                  </div>

                  {/* Promotions Specific Section */}
                  {promotions.filter(p => p.isActive && (p.targetCategory === product.category || p.targetProductCode === product.code)).length > 0 && (
                    <div className="bg-brand-vino/5 border border-brand-vino/25 p-2.5 rounded-none">
                      <h4 className="text-[10px] font-extrabold uppercase text-brand-vino tracking-wider mb-1 flex items-center gap-1">
                        <span className="inline-block w-1.5 h-1.5 bg-brand-vino animate-ping rounded-full"></span>
                        Promoción Aplicable
                      </h4>
                      {promotions.filter(p => p.isActive && (p.targetCategory === product.category || p.targetProductCode === product.code)).map((p) => (
                        <div key={p.id} className="text-[10px] text-brand-oscuro leading-relaxed">
                          <span className="font-extrabold text-brand-vino-vivo">{p.name}: </span>
                          <span className="text-brand-gris">{p.description}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Selection of Purchase Mode */}
                  <div className="space-y-1.5">
                    <span className="text-[10px] text-brand-gris font-black uppercase tracking-wider">Modo de Venta</span>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => handleModalModeChange('pieza')}
                        disabled={isOutOfStock}
                        className={`py-2 text-center border font-bold text-xs cursor-pointer flex flex-col justify-center items-center transition-all rounded-none ${
                          selectedDetailMode === 'pieza'
                            ? 'bg-brand-vino text-white border-brand-vino shadow-xs'
                            : 'bg-white text-brand-oscuro border-brand-dorado/30 hover:border-brand-dorado hover:bg-brand-crema/10'
                        }`}
                      >
                        <span className="text-[11px]">Por Pieza</span>
                        <span className={`text-[9px] font-mono mt-0.5 ${selectedDetailMode === 'pieza' ? 'text-brand-dorado' : 'text-brand-vino'}`}>
                          ${product.pricePiece.toFixed(2)} c/u
                        </span>
                      </button>

                      <button
                        onClick={() => handleModalModeChange('caja')}
                        disabled={isOutOfStock || remainingPieces < product.boxQuantity}
                        className={`py-2 text-center border font-bold text-xs cursor-pointer flex flex-col justify-center items-center transition-all rounded-none ${
                          selectedDetailMode === 'caja'
                            ? 'bg-brand-vino text-white border-brand-vino shadow-xs'
                            : remainingPieces < product.boxQuantity
                            ? 'bg-brand-crema/10 text-brand-gris/40 border-brand-dorado/10 cursor-not-allowed'
                            : 'bg-white text-brand-oscuro border-brand-dorado/30 hover:border-brand-dorado hover:bg-brand-crema/10'
                        }`}
                      >
                        <span className="text-[11px]">Por Caja</span>
                        <span className={`text-[9px] font-mono mt-0.5 ${selectedDetailMode === 'caja' ? 'text-brand-dorado' : 'text-brand-vino'}`}>
                          ${product.priceBox.toFixed(2)} c/u ({product.boxQuantity} pzas)
                        </span>
                      </button>
                    </div>
                  </div>

                  {/* Quantity selector & calculation body */}
                  {!isInsufficientStockForChoice && (
                    <div className="flex items-center justify-between border-t border-b border-brand-dorado/10 py-3">
                      <div className="space-y-1">
                        <span className="text-[10px] text-brand-gris font-black uppercase tracking-wider block">Cantidad</span>
                        <div className="flex items-center">
                          <button
                            onClick={handleModalDecrement}
                            disabled={currentQty <= 1}
                            className="w-8 h-8 flex items-center justify-center bg-brand-crema hover:bg-brand-dorado/15 border border-brand-dorado/30 text-brand-vino font-black text-base disabled:opacity-30 cursor-pointer transition-colors rounded-none"
                          >
                            -
                          </button>
                          <input
                            type="number"
                            min="1"
                            max={maxQty}
                            value={currentQty === 0 ? '' : currentQty}
                            onChange={(e) => {
                              const val = parseInt(e.target.value);
                              if (isNaN(val)) {
                                setSelectedDetailQty(1);
                              } else {
                                setSelectedDetailQty(Math.max(1, Math.min(maxQty, val)));
                              }
                            }}
                            className="w-12 h-8 text-center font-mono font-bold text-xs border-t border-b border-brand-dorado/30 focus:outline-none focus:ring-1 focus:ring-brand-vino rounded-none"
                          />
                          <button
                            onClick={() => handleModalIncrement(maxQty)}
                            disabled={currentQty >= maxQty}
                            className="w-8 h-8 flex items-center justify-center bg-brand-crema hover:bg-brand-dorado/15 border border-brand-dorado/30 text-brand-vino font-black text-base disabled:opacity-30 cursor-pointer transition-colors rounded-none"
                          >
                            +
                          </button>
                        </div>
                      </div>

                      {/* Summary calculations inside the modal */}
                      <div className="text-right font-mono space-y-0.5">
                        <div className="text-[9px] text-brand-gris">
                          Subtotal: <span className="font-bold">${calculation.subtotal.toFixed(2)}</span>
                        </div>
                        {calculation.discount > 0 && (
                          <div className="text-[9px] text-brand-vino-vivo font-bold">
                            Ahorro: <span className="font-bold">-${calculation.discount.toFixed(2)}</span>
                          </div>
                        )}
                        <div className="text-xs font-bold text-brand-vino">
                          Total: <span className="text-sm font-extrabold">${calculation.total.toFixed(2)}</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {isInsufficientStockForChoice && (
                    <div className="bg-red-50 border border-red-200/50 p-3 text-center text-red-600 text-xs rounded-none">
                      {isOutOfStock 
                        ? 'Este producto está agotado en el inventario general.' 
                        : 'No queda suficiente stock disponible de este formato para agregar más.'}
                    </div>
                  )}

                </div>

                {/* Bottom Trigger Action */}
                <div className="pt-4 flex gap-2 shrink-0">
                  <button
                    onClick={() => setSelectedDetailProduct(null)}
                    className="flex-1 py-2.5 border border-brand-dorado text-brand-oscuro hover:bg-brand-crema/10 font-bold text-xs transition duration-150 cursor-pointer text-center uppercase rounded-none"
                  >
                    Volver
                  </button>
                  <button
                    onClick={() => handleAddToCartFromModal(product, selectedDetailMode, currentQty)}
                    disabled={isInsufficientStockForChoice || currentQty <= 0}
                    className={`flex-[2] py-2.5 text-white font-bold text-xs transition duration-150 cursor-pointer text-center uppercase rounded-none ${
                      isInsufficientStockForChoice || currentQty <= 0
                        ? 'bg-brand-gris/25 text-brand-gris/50 cursor-not-allowed'
                        : 'bg-brand-vino hover:bg-brand-vino-vivo text-brand-dorado font-extrabold shadow-md'
                    }`}
                  >
                    Agregar a la Venta
                  </button>
                </div>

              </div>

            </div>
          </div>
        );
      })()}

    </div>
  );
}
