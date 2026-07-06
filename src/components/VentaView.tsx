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
  setSearchQuery: (query: string) => string | void;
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
  
  const totalCartItems = cart.reduce((sum, item) => sum + item.quantityPiece + item.quantityBox, 0);
  const totalNet = cart.reduce((sum, item) => {
    const subtotal = (item.quantityPiece * item.product.pricePiece) + (item.quantityBox * item.product.priceBox);
    return sum + subtotal - item.discountAmount;
  }, 0);

  // Show cart column inline:
  // - In landscape: always show as right sidebar if showCartSidebar
  // - In portrait: show as right-side column (split screen) when showCartSidebar OR cart has items
  const showInlineCart = showCartSidebar || totalCartItems > 0;

  return (
    <div className="space-y-2 md:flex-grow md:flex md:flex-col md:overflow-hidden relative">

      {/* TWO COLUMN GRID: CATALOG LEFT, CART RIGHT — both portrait and landscape */}
      <div className={`grid gap-2 items-start md:items-stretch md:flex-grow md:overflow-hidden ${
        showInlineCart
          ? 'grid-cols-5 sm:grid-cols-7 md:grid-cols-12'
          : 'grid-cols-1 md:grid-cols-12'
      }`}>

        {/* CATALOG SECTION */}
        <div className={`${
          showInlineCart
            ? 'col-span-3 sm:col-span-4 md:col-span-7 lg:col-span-8'
            : 'col-span-1 md:col-span-12'
        } space-y-2 md:flex md:flex-col md:overflow-hidden md:h-full`}>

          {/* SEARCH BAR & BARCODE */}
          <div className="bg-white p-1.5 rounded-none shadow-sm border border-brand-dorado/20 flex flex-col md:flex-row gap-1.5 shrink-0">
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
            <form onSubmit={handleBarcodeSubmit} className="flex gap-1 min-w-[140px]">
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

          {/* CATEGORY FILTER */}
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

          {/* PRODUCT GRID */}
          <div className="md:flex md:flex-col md:flex-grow md:overflow-hidden">
            <div className="flex justify-between items-center mb-1 shrink-0">
              <span className="text-[9px] font-extrabold uppercase text-brand-vino tracking-wider">
                {filteredProducts.length} Productos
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
                <div className={`grid gap-2 ${
                  showInlineCart
                    ? 'grid-cols-2 xl:grid-cols-3'
                    : 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6'
                }`}>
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

        {/* CART COLUMN — right side, always visible when cart has items (portrait + landscape) */}
        {showInlineCart && (
          <div className="col-span-2 sm:col-span-3 md:col-span-5 lg:col-span-4 flex flex-col h-full overflow-hidden border-l border-brand-dorado/20 bg-[#ece7e1]">
            {/* Header */}
            <div className="w-full bg-white flex items-center justify-between px-2 py-1.5 border-b border-brand-dorado/20 shrink-0">
              <div className="flex items-center gap-1.5">
                <span className="bg-brand-vino text-brand-dorado font-black text-[9px] px-2 py-0.5 rounded-sm">CAJA POS</span>
                <span className="text-[10px] font-black text-brand-oscuro uppercase tracking-wider">Resumen de Venta</span>
              </div>
              {totalCartItems === 0 && (
                <button
                  type="button"
                  onClick={() => setShowCartSidebar(false)}
                  className="text-[9px] font-black bg-brand-vino/10 text-brand-vino hover:bg-brand-vino hover:text-white px-2 py-0.5 transition cursor-pointer"
                >
                  ✕
                </button>
              )}
            </div>

            <div className="flex-grow overflow-y-auto p-2">
              <CartList
                cart={cart}
                onUpdateQuantity={handleUpdateQuantity}
                onRemoveItem={handleRemoveItem}
                onClearCart={handleClearCart}
                onCheckout={handleCheckout}
                onParkSale={handleParkSale}
              />
            </div>

            {/* Promo hint — hidden on small portrait */}
            <div className="hidden lg:block bg-brand-dorado/10 p-2 border-t border-brand-dorado/30 text-[10px] text-brand-oscuro shrink-0">
              <div className="flex items-center gap-1 font-black text-brand-vino uppercase tracking-wider mb-0.5">
                <Sparkles className="w-3 h-3 text-brand-vino fill-brand-vino" />
                <span>Promociones Automáticas</span>
              </div>
              <p className="leading-relaxed text-brand-oscuro/85">
                El sistema detecta automáticamente si el producto pertenece a una categoría con promoción activa, aplicando el mayor descuento disponible.
              </p>
            </div>
          </div>
        )}

        {/* Floating open-cart button when cart is empty and sidebar closed */}
        {!showInlineCart && (
          <div className="col-span-1 md:col-span-12 md:hidden" />
        )}

      </div>

      {/* Floating summary bar — only shown in portrait when cart empty and no items */}
      {totalCartItems === 0 && !showCartSidebar && (
        <div className="landscape:hidden fixed bottom-3 left-3 right-3 z-30 bg-[#1ebd94]/80 text-white p-3 flex items-center justify-center shadow-xl rounded-xl border border-white/20 pointer-events-none">
          <ShoppingCart className="w-4 h-4 mr-2 opacity-70" />
          <span className="text-xs font-bold opacity-80">Agrega productos para iniciar una venta</span>
        </div>
      )}

    </div>
  );
}
