import React from 'react';
import { Search, Barcode, FolderHeart, Calculator, Sparkles, ShoppingCart } from 'lucide-react';
import { Product, Promotion, CartItem, PurchaseMode } from '../types';
import { CATEGORIES } from '../data/mockData';
import ProductCard from './ProductCard';
import CartList from './CartList';

interface VentaViewProps {
  products: Product[];
  promotions: Promotion[];
  cart: CartItem[];
  showCartSidebar: boolean;
  setShowCartSidebar: (show: boolean) => void;
  handleSelectProductForDetail: (product: Product) => void;
  handleAddToCart: (product: Product, mode: PurchaseMode) => void;
  handleUpdateQuantity: (productId: string, mode: PurchaseMode, newQty: number) => void;
  handleRemoveItem: (productId: string, mode: PurchaseMode) => void;
  handleClearCart: () => void;
  handleCheckout: (paymentMethod: 'efectivo' | 'tarjeta' | 'transferencia', received: number, client: string) => void;
  handleParkSale: (clientName: string, notes: string) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  barcodeInput: string;
  setBarcodeInput: (input: string) => void;
  selectedCategory: string;
  setSelectedCategory: (category: string) => void;
  handleBarcodeSubmit: (e: React.FormEvent) => void;
  filteredProducts: Product[];
}

export default function VentaView({
  products,
  promotions,
  cart,
  showCartSidebar,
  setShowCartSidebar,
  handleSelectProductForDetail,
  handleAddToCart,
  handleUpdateQuantity,
  handleRemoveItem,
  handleClearCart,
  handleCheckout,
  handleParkSale,
  searchQuery,
  setSearchQuery,
  barcodeInput,
  setBarcodeInput,
  selectedCategory,
  setSelectedCategory,
  handleBarcodeSubmit,
  filteredProducts
}: VentaViewProps) {
  
  // Calculate cart details for the mobile floating summary bar
  const totalCartItems = cart.reduce((sum, item) => sum + item.quantityPiece + item.quantityBox, 0);
  
  const totalNet = cart.reduce((sum, item) => {
    const subtotal = (item.quantityPiece * item.product.pricePiece) + (item.quantityBox * item.product.priceBox);
    return sum + subtotal - item.discountAmount;
  }, 0);

  // Dynamic classes for split screen on landscape, slide-up sheet on portrait
  const drawerClasses = showCartSidebar
    ? 'landscape:col-span-5 landscape:lg:col-span-4 landscape:flex landscape:flex-col landscape:h-full portrait:fixed portrait:bottom-0 portrait:left-0 portrait:right-0 portrait:z-40 portrait:h-[80vh] portrait:bg-[#ece7e1] portrait:flex portrait:flex-col portrait:shadow-[0_-15px_40px_rgba(0,0,0,0.18)] portrait:border-t-2 portrait:border-brand-dorado portrait:transition-transform portrait:duration-300 portrait:translate-y-0'
    : 'landscape:hidden portrait:fixed portrait:bottom-0 portrait:left-0 portrait:right-0 portrait:z-40 portrait:h-[80vh] portrait:bg-[#ece7e1] portrait:flex portrait:flex-col portrait:transition-transform portrait:duration-300 portrait:translate-y-full portrait:pointer-events-none';

  return (
    <div className="space-y-2 md:flex-grow md:flex md:flex-col md:overflow-hidden relative">
      
      {/* Mobile Backdrop Overlay when bottom sheet is open */}
      {showCartSidebar && (
        <div 
          onClick={() => setShowCartSidebar(false)}
          className="portrait:fixed portrait:inset-0 portrait:bg-black/60 portrait:z-30 landscape:hidden animate-fade-in"
        />
      )}

      {/* TWO COLUMN GRID FOR WORKSPACE: CATALOG ON THE LEFT, ACTIVE BILL TICKET ON THE RIGHT */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-2 items-start md:items-stretch md:flex-grow md:overflow-hidden">
        
        {/* CATALOG SECTION (Full width portrait, split screen on landscape) */}
        <div className={`${showCartSidebar ? 'landscape:col-span-7 landscape:lg:col-span-8 portrait:col-span-12' : 'col-span-12'} space-y-2 md:flex md:flex-col md:overflow-hidden md:h-full pb-16 portrait:pb-20 landscape:pb-0`}>
          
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
                {/* Dynamically adjust columns so cards stay large and readable on portrait tablets */}
                <div className={`grid ${
                  showCartSidebar 
                    ? 'grid-cols-2 sm:grid-cols-3 xl:grid-cols-4' 
                    : 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6'
                } gap-2`}>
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

        {/* CHECKOUT CART COLUMN (Bottom slide-up drawer in portrait, side sidebar in landscape) */}
        <div className={drawerClasses}>
          {/* Mobile bottom-sheet header bar */}
          {showCartSidebar && (
            <div className="landscape:hidden w-full bg-white flex items-center justify-between p-2.5 border-b border-brand-dorado/20 shrink-0">
              <div className="flex items-center gap-1.5">
                <span className="bg-brand-vino text-brand-dorado font-black text-[9px] px-2 py-0.5 rounded-sm">
                  CAJA POS
                </span>
                <span className="text-[10px] font-black text-brand-oscuro uppercase tracking-wider">
                  Resumen de Venta
                </span>
              </div>
              <button 
                type="button"
                onClick={() => setShowCartSidebar(false)}
                className="text-[10px] font-black bg-brand-vino/10 text-brand-vino hover:bg-brand-vino hover:text-white px-2.5 py-1 transition cursor-pointer"
              >
                CERRAR ✕
              </button>
            </div>
          )}

          <div className="flex-grow overflow-y-auto md:overflow-hidden p-2 portrait:p-4 landscape:p-0">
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
          <div className="bg-brand-dorado/10 p-2 rounded-none border border-brand-dorado/30 text-[10px] text-brand-oscuro shadow-xs shrink-0 portrait:hidden">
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

      {/* Portrait Floating Summary Bar (Shown when cart is not empty and drawer is closed) */}
      {!showCartSidebar && totalCartItems > 0 && (
        <div 
          onClick={() => setShowCartSidebar(true)}
          className="landscape:hidden fixed bottom-3 left-3 right-3 z-30 bg-[#1ebd94] hover:bg-[#159e7b] text-white p-4 flex items-center justify-between shadow-xl cursor-pointer transition-all rounded-xl animate-in fade-in slide-in-from-bottom-5"
          title="Ver Carrito de Compras"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-white/20 flex items-center justify-center relative animate-pulse">
              <ShoppingCart className="w-5 h-5 text-white" />
              <span className="absolute -top-1.5 -right-1.5 bg-brand-dorado text-brand-vino font-black text-[10px] w-5 h-5 rounded-full flex items-center justify-center shadow-md">
                {totalCartItems}
              </span>
            </div>
            <span className="text-xs sm:text-sm font-black uppercase tracking-wider">Ver Caja / Cobrar</span>
          </div>
          <div className="flex items-center gap-1.5 text-base font-mono font-black text-brand-dorado">
            <span>Total:</span>
            <span>${totalNet.toFixed(2)}</span>
          </div>
        </div>
      )}

    </div>
  );
}
