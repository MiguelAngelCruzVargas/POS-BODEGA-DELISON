import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Product, Promotion, CartItem, SaleRecord, PurchaseMode, Client, PendingTicket, CashSession } from '../types';
import { CATEGORIES } from '../data/mockData';
import { calculateItemDiscount, playNotificationSound } from '../utils/posHelpers';
import { apiClient } from '../utils/apiClient';

export function useAppState() {
  // Navigation / Switch state for POS tablet launcher layout
  const [activeView, setActiveView] = useState<'dashboard' | 'venta' | 'reportes' | 'inventario' | 'clientes' | 'configuracion' | 'pendientes'>(() => {
    const saved = localStorage.getItem('delicia_active_view');
    return (saved as any) || 'dashboard';
  });

  useEffect(() => {
    localStorage.setItem('delicia_active_view', activeView);
  }, [activeView]);

  // Session Authentication state
  const [currentUser, setCurrentUser] = useState<string | null>(() => {
    return localStorage.getItem('delicia_logged_user');
  });

  const [currentUserId, setCurrentUserId] = useState<number | null>(() => {
    const saved = localStorage.getItem('delicia_logged_user_id');
    return saved ? parseInt(saved) : null;
  });

  const [activeCashSession, setActiveCashSession] = useState<CashSession | null>(() => {
    const saved = localStorage.getItem('delicia_active_cash_session');
    return saved ? JSON.parse(saved) : null;
  });

  const [showCashOpenModal, setShowCashOpenModal] = useState<boolean>(false);
  const [showCashCloseModal, setShowCashCloseModal] = useState<boolean>(false);
  const [showLoginSuccessModal, setShowLoginSuccessModal] = useState<boolean>(false);
  const [loginUserName, setLoginUserName] = useState<string>('');

  // Check active cash session state on user changes
  useEffect(() => {
    if (currentUser && currentUserId && !activeCashSession) {
      const checkActiveSession = async () => {
        try {
          const session = await apiClient.get<CashSession | null>(`cash-sessions/active?user_id=${currentUserId}`);
          if (session && session.status === 'open') {
            setActiveCashSession(session);
            localStorage.setItem('delicia_active_cash_session', JSON.stringify(session));
          }
        } catch (err) {
          console.error('Error checking active cash session:', err);
        }
      };
      checkActiveSession();
    }
  }, [currentUser, currentUserId, activeCashSession]);

  // Show CashOpenModal if we are trying to access 'venta' view without an active session
  useEffect(() => {
    if (activeView === 'venta' && !activeCashSession) {
      setShowCashOpenModal(true);
    } else {
      setShowCashOpenModal(false);
    }
  }, [activeView, activeCashSession]);

  // Fetch initial data from the Laravel API on mount — all in parallel
  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const [dbProducts, dbPromotions, dbClients, dbSales, dbPending, dbSettings] = await Promise.all([
          apiClient.get<any[]>('products').catch(() => null),
          apiClient.get<any[]>('promotions').catch(() => null),
          apiClient.get<any[]>('clients').catch(() => null),
          apiClient.get<any[]>('sales').catch(() => null),
          apiClient.get<any[]>('pending-tickets').catch(() => null),
          apiClient.get<any>('settings').catch(() => null),
        ]);

        // Map products
        if (dbProducts && dbProducts.length > 0) {
          const mappedProducts: Product[] = dbProducts.map((p: any) => ({
            id: p.id.toString(),
            code: p.code,
            name: p.name,
            pricePiece: parseFloat(p.price_piece),
            priceBox: parseFloat(p.price_box),
            boxQuantity: parseInt(p.box_quantity),
            stockPiece: parseInt(p.stock_piece),
            stockBox: parseInt(p.stock_box),
            category: p.category,
            imageUrl: p.image || undefined,
            colorTheme: 'bg-brand-vino'
          }));
          setProducts(mappedProducts);
          localStorage.setItem('delicia_products', JSON.stringify(mappedProducts));
        }

        // Map promotions
        if (dbPromotions && dbPromotions.length > 0) {
          const mappedPromotions: Promotion[] = dbPromotions.map((p: any) => ({
            id: p.id.toString(),
            name: p.name,
            description: p.description || '',
            type: p.type,
            targetCategory: p.target_category || undefined,
            targetProductCode: p.target_product_code || undefined,
            discountPercentage: parseFloat(p.discount_percentage),
            isActive: !!p.is_active,
          }));
          setPromotions(mappedPromotions);
          localStorage.setItem('delicia_promotions', JSON.stringify(mappedPromotions));
        }

        // Map clients
        if (dbClients && dbClients.length > 0) {
          const mappedClients: Client[] = dbClients.map((c: any) => ({
            id: c.id.toString(),
            name: c.name,
            rfc: c.rfc || '',
            phone: c.phone || '',
            totalPurchases: 0,
            loyaltyPoints: 0,
            creditLimit: 3000,
            currentBalance: parseFloat(c.debt),
          }));
          setClients(mappedClients);
          localStorage.setItem('delicia_clients', JSON.stringify(mappedClients));
        }

        // Map sales
        if (dbSales) {
          const mappedSales: SaleRecord[] = dbSales.map((s: any) => ({
            id: s.id.toString(),
            invoiceNumber: s.invoice_number,
            timestamp: s.created_at ? new Date(s.created_at).toLocaleDateString('es-MX', {
              year: 'numeric', month: '2-digit', day: '2-digit',
              hour: '2-digit', minute: '2-digit', second: '2-digit'
            }) : s.timestamp,
            items: s.items.map((it: any) => ({
              productName: it.product_name,
              code: it.code,
              quantityPiece: parseInt(it.quantity_piece),
              quantityBox: parseInt(it.quantity_box),
              pricePieceAtSale: parseFloat(it.price_piece_at_sale),
              priceBoxAtSale: parseFloat(it.price_box_at_sale),
              subtotal: parseFloat(it.subtotal),
            })),
            subtotal: parseFloat(s.subtotal),
            discountTotal: parseFloat(s.discount_total),
            total: parseFloat(s.total),
            paymentMethod: s.payment_method,
            receivedAmount: parseFloat(s.received_amount),
            changeAmount: parseFloat(s.change_amount),
            clientName: s.client_name,
          }));
          setSales(mappedSales);
          localStorage.setItem('delicia_sales', JSON.stringify(mappedSales));
        }

        // Map pending tickets
        if (dbPending) {
          const mappedPending: PendingTicket[] = dbPending.map((t: any) => {
            const parsedCart = t.items.map((it: any) => ({
              product: {
                id: it.product.id.toString(),
                code: it.product.code,
                name: it.product.name,
                pricePiece: parseFloat(it.product.price_piece),
                priceBox: parseFloat(it.product.price_box),
                boxQuantity: parseInt(it.product.box_quantity),
                stockPiece: parseInt(it.product.stock_piece),
                stockBox: parseInt(it.product.stock_box),
                category: it.product.category,
                imageUrl: it.product.image || undefined,
                colorTheme: 'bg-brand-vino'
              },
              quantityPiece: parseInt(it.quantity_piece),
              quantityBox: parseInt(it.quantity_box),
              selectedMode: it.selected_mode,
              discountAmount: parseFloat(it.discount_amount),
            }));

            const calculatedTotal = parsedCart.reduce((sum: number, it: any) => {
              return sum + (it.quantityPiece * it.product.pricePiece) + (it.quantityBox * it.product.priceBox) - it.discountAmount;
            }, 0);

            return {
              id: t.id.toString(),
              clientName: t.client_name,
              notes: t.notes,
              timestamp: t.created_at ? new Date(t.created_at).toLocaleDateString('es-MX', {
                year: 'numeric', month: '2-digit', day: '2-digit',
                hour: '2-digit', minute: '2-digit'
              }) : new Date().toLocaleString(),
              cart: parsedCart,
              total: calculatedTotal
            };
          });
          setPendingTickets(mappedPending);
          localStorage.setItem('delicia_pending_tickets', JSON.stringify(mappedPending));
        }

        // Apply settings
        if (dbSettings && Object.keys(dbSettings).length > 0) {
          if (dbSettings.ticketBusinessName) setTicketBusinessName(dbSettings.ticketBusinessName);
          if (dbSettings.ticketExpeditedIn) setTicketExpeditedIn(dbSettings.ticketExpeditedIn);
          if (dbSettings.ticketRFC) setTicketRFC(dbSettings.ticketRFC);
          if (dbSettings.ticketAddress) setTicketAddress(dbSettings.ticketAddress);
          if (dbSettings.ticketPhone) setTicketPhone(dbSettings.ticketPhone);
          if (dbSettings.ticketAttendant) setTicketAttendant(dbSettings.ticketAttendant);
          if (dbSettings.ticketFooterMessage) setTicketFooterMessage(dbSettings.ticketFooterMessage);
          if (dbSettings.ticketLogo) setTicketLogo(dbSettings.ticketLogo);
          if (dbSettings.ticketPaperSize) setTicketPaperSize(dbSettings.ticketPaperSize);
          if (dbSettings.printerConnectionType) setPrinterConnectionType(dbSettings.printerConnectionType);
          if (dbSettings.printerIpAddress) setPrinterIpAddress(dbSettings.printerIpAddress);
          if (dbSettings.printerPort) setPrinterPort(dbSettings.printerPort);
        }
      } catch (err: any) {
        console.warn('Resiliencia Offline: No se pudo conectar al microservicio de Laravel. Usando caché local.', err);
      }
    };

    fetchInitialData();
  }, []);

  // Dynamically set document body background to match dark dashboard or light sub-views
  useEffect(() => {
    if (activeView === 'dashboard') {
      document.body.style.backgroundColor = '#0f111a';
      document.body.style.color = '#f5f0ea';
    } else {
      document.body.style.backgroundColor = '#f5f0ea';
      document.body.style.color = '#1b2a47';
    }
  }, [activeView]);

  // Load initial states from localStorage if available, else empty array
  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem('delicia_products');
    return saved ? JSON.parse(saved) : [];
  });

  const [promotions, setPromotions] = useState<Promotion[]>(() => {
    const saved = localStorage.getItem('delicia_promotions');
    return saved ? JSON.parse(saved) : [];
  });

  const [sales, setSales] = useState<SaleRecord[]>(() => {
    const saved = localStorage.getItem('delicia_sales');
    return saved ? JSON.parse(saved) : [];
  });

  const [hoveredSaleIndex, setHoveredSaleIndex] = useState<number | null>(null);

  const [clients, setClients] = useState<Client[]>(() => {
    const saved = localStorage.getItem('delicia_clients');
    return saved ? JSON.parse(saved) : [];
  });

  const [pendingTickets, setPendingTickets] = useState<PendingTicket[]>(() => {
    const saved = localStorage.getItem('delicia_pending_tickets');
    return saved ? JSON.parse(saved) : [];
  });

  // Strict sale-only mode by default for cashiers, unlocked for admins
  const [strictMode, setStrictMode] = useState<boolean>(() => {
    const savedRole = localStorage.getItem('delicia_logged_role');
    return savedRole !== 'admin';
  });

  // Responsive state for mobile/tablet tab views
  const [mobileTab, setMobileTab] = useState<'catalog' | 'ticket'>('catalog');

  // Live clock for tablet dashboard mockup
  const [currentTime, setCurrentTime] = useState<Date>(new Date());
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTabletTime = useCallback((date: Date) => {
    const timeStr = date.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit', hour12: true });
    const days = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
    const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
    const dayName = days[date.getDay()];
    const monthName = months[date.getMonth()];
    const dayNum = date.getDate();
    return `${timeStr} ${dayName}, ${monthName} ${dayNum}`;
  }, []);

  // Active state
  const [cart, setCart] = useState<CartItem[]>([]);
  const [showCartSidebar, setShowCartSidebar] = useState<boolean>(false);
  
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
  const [ticketPaperSize, setTicketPaperSize] = useState<string>(() => {
    return localStorage.getItem('ticket_paper_size') || '80mm';
  });
  const [printerConnectionType, setPrinterConnectionType] = useState<string>(() => {
    return localStorage.getItem('printer_connection_type') || 'browser';
  });
  const [printerIpAddress, setPrinterIpAddress] = useState<string>(() => {
    return localStorage.getItem('printer_ip_address') || '192.168.1.100';
  });
  const [printerPort, setPrinterPort] = useState<string>(() => {
    return localStorage.getItem('printer_port') || '9100';
  });



  // Persist and debounce saving ticket settings to both LocalStorage and Laravel API
  useEffect(() => {
    localStorage.setItem('ticket_business_name', ticketBusinessName);
    localStorage.setItem('ticket_expedited_in', ticketExpeditedIn);
    localStorage.setItem('ticket_rfc', ticketRFC);
    localStorage.setItem('ticket_address', ticketAddress);
    localStorage.setItem('ticket_phone', ticketPhone);
    localStorage.setItem('ticket_attendant', ticketAttendant);
    localStorage.setItem('ticket_footer_message', ticketFooterMessage);
    localStorage.setItem('ticket_logo', ticketLogo);
    localStorage.setItem('ticket_paper_size', ticketPaperSize);
    localStorage.setItem('printer_connection_type', printerConnectionType);
    localStorage.setItem('printer_ip_address', printerIpAddress);
    localStorage.setItem('printer_port', printerPort);

    const timer = setTimeout(() => {
      apiClient.post('settings', {
        settings: {
          ticketBusinessName,
          ticketExpeditedIn,
          ticketRFC,
          ticketAddress,
          ticketPhone,
          ticketAttendant,
          ticketFooterMessage,
          ticketLogo,
          ticketPaperSize,
          printerConnectionType,
          printerIpAddress,
          printerPort
        }
      }).catch(err => console.warn('Error al guardar ajustes en Azure:', err));
    }, 1500);

    return () => clearTimeout(timer);
  }, [
    ticketBusinessName,
    ticketExpeditedIn,
    ticketRFC,
    ticketAddress,
    ticketPhone,
    ticketAttendant,
    ticketFooterMessage,
    ticketLogo,
    ticketPaperSize,
    printerConnectionType,
    printerIpAddress,
    printerPort
  ]);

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

  // Quick notifier
  const showError = useCallback((msg: string) => {
    setErrorNotif(msg);
    playNotificationSound(isSoundMuted);
    setTimeout(() => {
      setErrorNotif('');
    }, 4500);
  }, [isSoundMuted]);

  // Handler to Park/Hold a ticket sale
  const handleParkSale = useCallback(async (clientName: string, notes: string) => {
    if (cart.length === 0) return;
    
    const subtotalCost = cart.reduce((acc, item) => {
      return acc + (item.quantityPiece * item.product.pricePiece) + (item.quantityBox * item.product.priceBox);
    }, 0);
    const totalDiscountAmount = cart.reduce((acc, item) => acc + item.discountAmount, 0);
    const grandTotal = Math.max(0, subtotalCost - totalDiscountAmount);

    try {
      const response = await apiClient.post<any>('pending-tickets', {
        clientName: clientName || 'Cliente General',
        notes: notes,
        cart: cart.map(item => ({
          product: { id: parseInt(item.product.id) },
          quantityPiece: item.quantityPiece,
          quantityBox: item.quantityBox,
          selectedMode: item.selectedMode,
          discountAmount: item.discountAmount
        }))
      });

      const newPending: PendingTicket = {
        id: response.id.toString(),
        cart: response.items.map((it: any) => ({
          product: {
            id: it.product.id.toString(),
            code: it.product.code,
            name: it.product.name,
            pricePiece: parseFloat(it.product.price_piece),
            priceBox: parseFloat(it.product.price_box),
            boxQuantity: parseInt(it.product.box_quantity),
            stockPiece: parseInt(it.product.stock_piece),
            stockBox: parseInt(it.product.stock_box),
            category: it.product.category,
            imageUrl: it.product.image || undefined,
            colorTheme: 'bg-brand-vino'
          },
          quantityPiece: parseInt(it.quantity_piece),
          quantityBox: parseInt(it.quantity_box),
          selectedMode: it.selected_mode,
          discountAmount: parseFloat(it.discount_amount),
        })),
        timestamp: response.created_at ? new Date(response.created_at).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' }) : new Date().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' }),
        clientName: response.client_name,
        notes: response.notes,
        total: grandTotal
      };

      setPendingTickets(prev => [...prev, newPending]);
      setCart([]);
      showError(`¡Ticket pausado para "${newPending.clientName}"!`);
    } catch (err: any) {
      showError(`Error al pausar el ticket en Azure: ${err.message}`);
    }
  }, [cart, showError]);

  // Handler to open product detail modal
  const handleSelectProductForDetail = useCallback((product: Product) => {
    setSelectedDetailProduct(product);
    setSelectedDetailMode('pieza');
    setSelectedDetailQty(1);
  }, []);

  // Helper to get total pieces of a product already in cart
  const getQtyInCartPieces = useCallback((productId: string) => {
    const item = cart.find(it => it.product.id === productId);
    if (!item) return 0;
    return item.quantityPiece + (item.quantityBox * item.product.boxQuantity);
  }, [cart]);

  // Handler to add product to Cart from Modal with a custom quantity
  const handleAddToCartFromModal = useCallback((product: Product, mode: PurchaseMode, qty: number) => {
    if (qty <= 0) return;
    const isBox = mode === 'caja';
    const piecesNeeded = isBox ? product.boxQuantity * qty : qty;

    // Check quantity already in cart
    const currentInCartPieces = getQtyInCartPieces(product.id);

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

    // Reset quantity to 1 after adding (keep modal open)
    setSelectedDetailQty(1);
  }, [getQtyInCartPieces, promotions, showError]);

  // Helper to calculate pricing dynamics for the detail modal
  const getModalCalculation = useCallback(() => {
    if (!selectedDetailProduct) return { subtotal: 0, discount: 0, total: 0, promo: undefined };
    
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
  }, [selectedDetailProduct, selectedDetailMode, selectedDetailQty, promotions]);

  const handleModalIncrement = useCallback((maxQty: number) => {
    setSelectedDetailQty(prev => Math.min(maxQty, prev + 1));
  }, []);

  const handleModalDecrement = useCallback(() => {
    setSelectedDetailQty(prev => Math.max(1, prev - 1));
  }, []);

  const handleModalModeChange = useCallback((mode: PurchaseMode) => {
    setSelectedDetailMode(mode);
    if (!selectedDetailProduct) return;
    const maxPieces = selectedDetailProduct.stockPiece - getQtyInCartPieces(selectedDetailProduct.id);
    const maxQty = mode === 'pieza' ? maxPieces : Math.floor(maxPieces / selectedDetailProduct.boxQuantity);
    setSelectedDetailQty(prev => Math.max(1, Math.min(prev, maxQty)));
  }, [selectedDetailProduct, getQtyInCartPieces]);

  // Handler to add product to Cart
  const handleAddToCart = useCallback((product: Product, mode: PurchaseMode) => {
    // Check stock
    const isBox = mode === 'caja';
    const piecesNeeded = isBox ? product.boxQuantity : 1;

    // Check quantity already in cart
    const currentInCartPieces = getQtyInCartPieces(product.id);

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
  }, [getQtyInCartPieces, promotions, showError]);

  // Handler to update quantity in active cart item
  const handleUpdateQuantity = useCallback((productId: string, mode: PurchaseMode, newQty: number) => {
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
  }, [promotions, showError]);

  // Handler to remove a specific mode or whole item
  const handleRemoveItem = useCallback((productId: string, mode: PurchaseMode) => {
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
  }, [promotions]);

  const handleClearCart = useCallback(() => {
    setCart([]);
  }, []);

  // Barcode search / scan simulator
  const handleBarcodeSubmit = useCallback((e: React.FormEvent) => {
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
  }, [barcodeInput, products, handleAddToCart, showError]);

  // Global barcode scanner listener (captures rapid keyboard emulation from physical USB/Bluetooth scanners)
  useEffect(() => {
    let buffer = '';
    let lastKeyTime = Date.now();

    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      const activeEl = document.activeElement;
      const isInput = activeEl && (
        activeEl.tagName === 'INPUT' || 
        activeEl.tagName === 'TEXTAREA' || 
        activeEl.tagName === 'SELECT'
      );

      const currentTime = Date.now();
      const timeDiff = currentTime - lastKeyTime;
      lastKeyTime = currentTime;

      // If typing is interrupted by more than 200ms, it's not a single scan, reset buffer
      if (timeDiff > 200) {
        buffer = '';
      }

      if (e.key === 'Enter') {
        if (buffer.length >= 2) {
          const barcode = buffer.trim();
          const matched = products.find(p => p.code.toUpperCase() === barcode.toUpperCase());
          if (matched) {
            handleAddToCart(matched, 'pieza');
            playNotificationSound(isSoundMuted);
            buffer = '';
            e.preventDefault();
            e.stopPropagation();
            return;
          }
        }
        buffer = '';
        return;
      }

      // Ignore helper keys (Shift, Alt, Control, etc.) and guard against undefined e.key
      if (!e.key || e.key.length !== 1) return;

      // If user is focused on a text input, only collect keys if they are inputted at high scanner speeds (< 40ms)
      if (isInput && timeDiff > 40) {
        buffer = '';
        return;
      }

      buffer += e.key;
    };

    window.addEventListener('keydown', handleGlobalKeyDown, true);
    return () => {
      window.removeEventListener('keydown', handleGlobalKeyDown, true);
    };
  }, [products, handleAddToCart, isSoundMuted]);

  // Checkout Handler
  const handleCheckout = useCallback(async (
    paymentMethod: 'efectivo' | 'tarjeta' | 'transferencia',
    received: number,
    client: string
  ) => {
    if (cart.length === 0) return;

    const subtotalCost = cart.reduce((acc, item) => {
      return acc + (item.quantityPiece * item.product.pricePiece) + (item.quantityBox * item.product.priceBox);
    }, 0);

    const totalDiscountAmount = cart.reduce((acc, item) => acc + item.discountAmount, 0);
    const grandTotal = Math.max(0, subtotalCost - totalDiscountAmount);

    const payload = {
      cash_session_id: activeCashSession?.id || null,
      subtotal: subtotalCost,
      discount_total: totalDiscountAmount,
      total: grandTotal,
      payment_method: paymentMethod,
      received_amount: received,
      change_amount: received > grandTotal ? received - grandTotal : 0,
      client_name: client,
      cashier_name: currentUser || null,
      items: cart.map(item => ({
        productName: item.product.name,
        code: item.product.code,
        quantityPiece: item.quantityPiece,
        quantityBox: item.quantityBox,
        pricePieceAtSale: item.product.pricePiece,
        priceBoxAtSale: item.product.priceBox,
        subtotal: (item.quantityPiece * item.product.pricePiece) + (item.quantityBox * item.product.priceBox) - item.discountAmount
      }))
    };

    try {
      const response = await apiClient.post<any>('sales', payload);
      
      const newSale: SaleRecord = {
        id: response.id.toString(),
        invoiceNumber: response.invoice_number,
        timestamp: response.created_at ? new Date(response.created_at).toLocaleDateString('es-MX', {
          year: 'numeric', month: '2-digit', day: '2-digit',
          hour: '2-digit', minute: '2-digit', second: '2-digit'
        }) : new Date().toLocaleString(),
        items: response.items.map((it: any) => ({
          productName: it.product_name,
          code: it.code,
          quantityPiece: parseInt(it.quantity_piece),
          quantityBox: parseInt(it.quantity_box),
          pricePieceAtSale: parseFloat(it.price_piece_at_sale),
          priceBoxAtSale: parseFloat(it.price_box_at_sale),
          subtotal: parseFloat(it.subtotal),
        })),
        subtotal: parseFloat(response.subtotal),
        discountTotal: parseFloat(response.discount_total),
        total: parseFloat(response.total),
        paymentMethod: response.payment_method,
        receivedAmount: parseFloat(response.received_amount),
        changeAmount: parseFloat(response.change_amount),
        clientName: response.client_name,
      };

      setSales(prevSales => [newSale, ...prevSales]);
      setReceiptSuccess(newSale);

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

      setCart([]);
    } catch (err: any) {
      showError(`Error al procesar la venta en la base de datos: ${err.message}`);
    }
  }, [cart, showError, activeCashSession, currentUser]);

  // Admin: Add dynamic product
  const handleAddProduct = useCallback(async (newProd: Product) => {
    try {
      const response = await apiClient.post<any>('products', {
        code: newProd.code,
        name: newProd.name,
        price_piece: newProd.pricePiece,
        price_box: newProd.priceBox,
        box_quantity: newProd.boxQuantity,
        stock_piece: newProd.stockPiece,
        stock_box: newProd.stockBox,
        category: newProd.category,
        image: newProd.imageUrl
      });
      const created: Product = {
        id: response.id.toString(),
        code: response.code,
        name: response.name,
        pricePiece: parseFloat(response.price_piece),
        priceBox: parseFloat(response.price_box),
        boxQuantity: parseInt(response.box_quantity),
        stockPiece: parseInt(response.stock_piece),
        stockBox: parseInt(response.stock_box),
        category: response.category,
        imageUrl: response.image || undefined,
        colorTheme: newProd.colorTheme
      };
      setProducts(prev => [created, ...prev]);
    } catch (err: any) {
      showError(`Error al registrar el producto en Azure: ${err.message}`);
    }
  }, [showError]);

  // Admin: Add Promotion
  const handleAddPromotion = useCallback(async (newPromo: Promotion) => {
    try {
      const response = await apiClient.post<any>('promotions', {
        name: newPromo.name,
        type: newPromo.type,
        target_category: newPromo.targetCategory,
        target_product_code: newPromo.targetProductCode,
        discount_percentage: newPromo.discountPercentage,
        is_active: newPromo.isActive
      });
      const created: Promotion = {
        id: response.id.toString(),
        name: response.name,
        description: newPromo.description,
        type: response.type,
        targetCategory: response.target_category || undefined,
        targetProductCode: response.target_product_code || undefined,
        discountPercentage: parseFloat(response.discount_percentage),
        isActive: !!response.is_active,
        bannerColor: newPromo.bannerColor
      };
      setPromotions(prev => [created, ...prev]);
    } catch (err: any) {
      showError(`Error al crear la promoción en Azure: ${err.message}`);
    }
  }, [showError]);

  // Admin: Toggle Promo activation
  const handleTogglePromo = useCallback(async (id: string) => {
    setPromotions(prev => {
      const promo = prev.find(p => p.id === id);
      if (!promo) return prev;
      
      const newStatus = !promo.isActive;
      apiClient.put<any>(`promotions/${id}`, { is_active: newStatus })
        .catch(err => showError(`Error al actualizar promoción en Azure: ${err.message}`));

      return prev.map(p => {
        if (p.id === id) {
          return { ...p, isActive: newStatus };
        }
        return p;
      });
    });
  }, [showError]);

  // Clientes API Handlers
  const handleAddClient = useCallback(async (name: string, phone: string, email?: string, creditLimit?: number) => {
    try {
      const response = await apiClient.post<any>('clients', {
        name,
        phone: phone || 'Sin teléfono',
        email: email || '',
        debt: 0.00
      });
      const newCli: Client = {
        id: response.id.toString(),
        name: response.name,
        phone: response.phone,
        email: response.email || undefined,
        totalPurchases: 0,
        loyaltyPoints: 0,
        creditLimit: creditLimit || 3000,
        currentBalance: parseFloat(response.debt)
      };
      setClients(prev => [newCli, ...prev]);
      showError(`¡Cliente "${newCli.name}" registrado correctamente!`);
    } catch (err: any) {
      showError(`Error al registrar cliente en Azure: ${err.message}`);
    }
  }, [showError]);

  const handlePayClientDebt = useCallback(async (id: string, amount: number) => {
    try {
      const client = clients.find(c => c.id === id);
      if (!client) return;

      const newBalance = Math.max(0, client.currentBalance - amount);
      const response = await apiClient.put<any>(`clients/${id}`, {
        debt: newBalance
      });

      setClients(prev => prev.map(c => {
        if (c.id === id) {
          return { ...c, currentBalance: parseFloat(response.debt) };
        }
        return c;
      }));
      showError(`¡Abono de $${amount} registrado para ${client.name}!`);
    } catch (err: any) {
      showError(`Error al abonar crédito en Azure: ${err.message}`);
    }
  }, [clients, showError]);

  const handleDeleteClient = useCallback(async (id: string) => {
    try {
      await apiClient.delete(`clients/${id}`);
      setClients(prev => prev.filter(c => c.id !== id));
      showError(`Cliente eliminado.`);
    } catch (err: any) {
      showError(`Error al eliminar cliente en Azure: ${err.message}`);
    }
  }, [showError]);

  // Pending Tickets API Handler
  const handleDeletePendingTicket = useCallback(async (id: string) => {
    try {
      await apiClient.delete(`pending-tickets/${id}`);
      setPendingTickets(prev => prev.filter(tick => tick.id !== id));
    } catch (err: any) {
      showError(`Error al eliminar ticket de espera en Azure: ${err.message}`);
    }
  }, [showError]);

  // Reset database state to original values
  const handleResetDatabase = useCallback(() => {
    setProducts([]);
    setPromotions([]);
    setSales([]);
    setCart([]);
    localStorage.removeItem('delicia_products');
    localStorage.removeItem('delicia_promotions');
    localStorage.removeItem('delicia_sales');
    showError('Base de datos local limpiada correctamente.');
  }, [showError]);

  // Session Handlers — credentials validated by Laravel against Azure SQL (no hardcode)
  const handleLogin = useCallback(async (attendantName: string, password: string): Promise<boolean> => {
    try {
      const res = await apiClient.post<{ success: boolean; user: { id: number; name: string; role: string; sucursal: string } }>(
        'auth/login',
        { username: attendantName, password }
      );
      if (res && res.success) {
        // Save credentials to localStorage immediately
        localStorage.setItem('delicia_logged_user', res.user.name);
        localStorage.setItem('delicia_logged_user_id', res.user.id.toString());
        localStorage.setItem('delicia_logged_role', res.user.role);

        // Run cash session check AND the 1.2s modal animation SIMULTANEOUSLY (in parallel)
        const [session] = await Promise.all([
          apiClient.get<CashSession | null>(`cash-sessions/active?user_id=${res.user.id}`)
            .catch((err) => { console.error('[handleLogin] Active session check error:', err); return null; }),
          new Promise(resolve => setTimeout(resolve, 1200))   // modal animation window
        ]);

        let targetView: 'dashboard' | 'venta' = 'venta';
        if (session && (session as CashSession).status === 'open') {
          localStorage.setItem('delicia_active_cash_session', JSON.stringify(session));
          targetView = res.user.role === 'admin' ? 'dashboard' : 'venta';
        }

        // Apply state after parallel phase completes
        setCurrentUser(res.user.name);
        setCurrentUserId(res.user.id);
        setStrictMode(res.user.role !== 'admin');
        setTicketAttendant(res.user.name);

        const savedSession = localStorage.getItem('delicia_active_cash_session');
        if (savedSession) {
          setActiveCashSession(JSON.parse(savedSession));
        }

        setActiveView(targetView);
        return true;
      }
    } catch (err: any) {
      console.error('[handleLogin] Error:', err?.message ?? err);
      showError('Error de conexión. Verifica que el servidor esté activo.');
    }
    return false;
  }, [showError, setActiveView]);

  const handleLogout = useCallback(() => {
    setCurrentUser(null);
    setCurrentUserId(null);
    setActiveCashSession(null);
    localStorage.removeItem('delicia_logged_user');
    localStorage.removeItem('delicia_logged_user_id');
    localStorage.removeItem('delicia_logged_role');
    localStorage.removeItem('delicia_active_cash_session');
    setStrictMode(true);
  }, []);

  const handleOpenCashSession = useCallback(async (openingCash: number): Promise<boolean> => {
    if (!currentUserId || !currentUser) return false;
    try {
      const res = await apiClient.post<{ success: boolean; session: CashSession }>('cash-sessions/open', {
        user_id: currentUserId,
        cashier_name: currentUser,
        opening_cash: openingCash
      });
      if (res && res.success) {
        setActiveCashSession(res.session);
        localStorage.setItem('delicia_active_cash_session', JSON.stringify(res.session));
        setShowCashOpenModal(false);
        showError('Turno de caja abierto correctamente.');
        setActiveView('venta');
        return true;
      }
    } catch (err: any) {
      console.error('Error opening cash session:', err);
      showError(err?.message ?? 'No se pudo abrir el turno de caja.');
    }
    return false;
  }, [currentUserId, currentUser, showError, setActiveView]);

  const handleCloseCashSession = useCallback(async (actualCash: number, notes: string): Promise<boolean> => {
    if (!activeCashSession) return false;
    try {
      const res = await apiClient.post<{ success: boolean; session: CashSession }>('cash-sessions/close', {
        cash_session_id: activeCashSession.id,
        actual_cash: actualCash,
        notes: notes
      });
      if (res && res.success) {
        setActiveCashSession(null);
        localStorage.removeItem('delicia_active_cash_session');
        const diff = parseFloat(String(res.session.difference ?? 0)) || 0;
        showError(`Caja cerrada exitosamente. Faltante/Sobrante: $${diff.toFixed(2)}`);
        handleLogout();
        setShowCashCloseModal(false);
        return true;
      }
    } catch (err: any) {
      console.error('Error closing cash session:', err);
      showError(err?.message ?? 'No se pudo cerrar el turno de caja.');
    }
    return false;
  }, [activeCashSession, handleLogout, showError]);

  // Filtering products list
  const filteredProducts = useMemo(() => {
    return products.filter(product => {
      const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory;
      const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            product.code.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [products, selectedCategory, searchQuery]);

  const handleSetActiveView = useCallback((view: any) => {
    setActiveView(view);
  }, []);

  return {
    activeView,
    setActiveView: handleSetActiveView,
    products,
    setProducts,
    promotions,
    setPromotions,
    sales,
    setSales,
    hoveredSaleIndex,
    setHoveredSaleIndex,
    clients,
    setClients,
    pendingTickets,
    setPendingTickets,
    strictMode,
    setStrictMode,
    mobileTab,
    setMobileTab,
    currentTime,
    formatTabletTime,
    cart,
    setCart,
    showCartSidebar,
    setShowCartSidebar,
    selectedDetailProduct,
    setSelectedDetailProduct,
    selectedDetailMode,
    setSelectedDetailMode,
    selectedDetailQty,
    setSelectedDetailQty,
    selectedCategory,
    setSelectedCategory,
    searchQuery,
    setSearchQuery,
    barcodeInput,
    setBarcodeInput,
    inventoryFilter,
    setInventoryFilter,
    inventoryCategoryFilter,
    setInventoryCategoryFilter,
    showRegisterForm,
    setShowRegisterForm,
    showPromoRegisterForm,
    setShowPromoRegisterForm,
    showClientRegisterForm,
    setShowClientRegisterForm,
    inventorySubView,
    setInventorySubView,
    receiptSuccess,
    setReceiptSuccess,
    errorNotif,
    setErrorNotif,
    isSoundMuted,
    setIsSoundMuted,
    ticketBusinessName,
    setTicketBusinessName,
    ticketExpeditedIn,
    setTicketExpeditedIn,
    ticketRFC,
    setTicketRFC,
    ticketAddress,
    setTicketAddress,
    ticketPhone,
    setTicketPhone,
    ticketAttendant,
    setTicketAttendant,
    ticketFooterMessage,
    setTicketFooterMessage,
    ticketLogo,
    setTicketLogo,
    ticketPaperSize,
    setTicketPaperSize,
    printerConnectionType,
    setPrinterConnectionType,
    printerIpAddress,
    setPrinterIpAddress,
    printerPort,
    setPrinterPort,
    showError,
    handleParkSale,
    handleSelectProductForDetail,
    getQtyInCartPieces,
    handleAddToCartFromModal,
    getModalCalculation,
    handleModalIncrement,
    handleModalDecrement,
    handleModalModeChange,
    handleAddToCart,
    handleUpdateQuantity,
    handleRemoveItem,
    handleClearCart,
    handleBarcodeSubmit,
    handleCheckout,
    handleAddProduct,
    handleAddPromotion,
    handleTogglePromo,
    handleResetDatabase,
    handleAddClient,
    handlePayClientDebt,
    handleDeleteClient,
    handleDeletePendingTicket,
    currentUser,
    currentUserId,
    activeCashSession,
    showCashOpenModal,
    setShowCashOpenModal,
    showCashCloseModal,
    setShowCashCloseModal,
    handleOpenCashSession,
    handleCloseCashSession,
    handleLogin,
    handleLogout,
    filteredProducts
  };
}
