import React, { useEffect } from 'react';
import { Package, Sparkles } from 'lucide-react';
import { Product, Promotion, CartItem, PurchaseMode } from '../types';

interface ProductDetailModalProps {
  selectedDetailProduct: Product;
  setSelectedDetailProduct: (product: Product | null) => void;
  selectedDetailMode: PurchaseMode;
  selectedDetailQty: number;
  promotions: Promotion[];
  handleAddToCartFromModal: (product: Product, mode: PurchaseMode, qty: number) => void;
  getQtyInCartPieces: (productId: string) => number;
  getModalCalculation: () => { subtotal: number; discount: number; total: number; promo?: Promotion };
  handleModalIncrement: (maxQty: number) => void;
  handleModalDecrement: () => void;
  handleModalModeChange: (mode: PurchaseMode) => void;
}

export default function ProductDetailModal({
  selectedDetailProduct,
  setSelectedDetailProduct,
  selectedDetailMode,
  selectedDetailQty,
  promotions,
  handleAddToCartFromModal,
  getQtyInCartPieces,
  getModalCalculation,
  handleModalIncrement,
  handleModalDecrement,
  handleModalModeChange
}: ProductDetailModalProps) {
  
  useEffect(() => {
    const originalStyle = window.getComputedStyle(document.body).overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = originalStyle;
    };
  }, []);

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
      <div className="bg-white max-w-4xl w-full rounded-none shadow-2xl overflow-hidden border border-brand-dorado flex flex-col md:flex-row max-h-[95vh] md:max-h-[90vh] animate-in fade-in zoom-in-95 duration-200 relative">
        
        {/* Close Button Top Right */}
        <button
          onClick={() => setSelectedDetailProduct(null)}
          className="absolute top-4 right-4 z-30 bg-white hover:bg-red-50 text-gray-600 hover:text-red-500 w-10 h-10 rounded-full border border-gray-200 hover:border-red-300 transition-all cursor-pointer shadow-md flex items-center justify-center"
        >
          <span className="text-xl font-bold leading-none">&times;</span>
        </button>

        {/* Left Column: Image & Badges */}
        <div className="w-full md:w-[45%] bg-brand-crema/25 relative min-h-[280px] md:min-h-full border-b md:border-b-0 md:border-r border-brand-dorado/15 shrink-0 overflow-hidden flex flex-col justify-center">
          <div className="md:absolute md:inset-0 w-full h-full flex flex-col items-center justify-center p-4">
            {product.imageUrl ? (
              <img
                src={product.imageUrl}
                alt={product.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover absolute inset-0"
              />
            ) : (
              <div className="flex flex-col items-center justify-center text-gray-300">
                <Package className="w-20 h-20 stroke-[1.2] mb-2" />
                <span className="text-sm uppercase font-bold tracking-widest text-gray-400">Sin Imagen</span>
              </div>
            )}
          </div>
          
          {/* Overlay Tags */}
          <div className="absolute bottom-4 left-4 flex flex-col gap-2 items-start z-10">
            <span
              style={{ backgroundColor: product.colorTheme }}
              className="uppercase tracking-wider font-extrabold text-[11px] text-white px-3 py-1 shadow-md rounded-full"
            >
              {product.category}
            </span>
            <span className="font-mono text-gray-700 bg-white/90 px-3 py-1 border border-gray-200 text-[11px] shadow-md font-bold rounded-full">
              Código: {product.code}
            </span>
          </div>

          {isOutOfStock && (
            <div className="absolute inset-0 bg-black/60 flex items-center justify-center z-20">
              <span className="bg-red-500 text-white font-black text-sm px-6 py-2 tracking-wider uppercase rounded-full shadow-lg">
                Totalmente Agotado
              </span>
            </div>
          )}
        </div>

        {/* Right Column: Details & Adding Form */}
        <div className="p-6 md:p-8 md:w-[55%] flex flex-col justify-between overflow-y-auto max-h-[50vh] md:max-h-full">
          <div className="space-y-4">
            
            {/* Name and Basic Metadata */}
            <div>
              <h3 className="font-sans font-bold text-xl sm:text-2xl text-gray-800 tracking-tight leading-tight mb-1">
                {product.name}
              </h3>

              {/* Stock Alert Info */}
              <div className="flex items-center gap-2 text-sm mt-2">
                <div className="flex items-center gap-1.5 text-gray-500">
                  <Package className="w-4 h-4" />
                  <span className="font-medium">Inventario Total:</span>
                </div>
                <span className={`font-mono font-bold px-2 py-1 rounded-lg ${
                  product.stockPiece <= 0
                    ? 'text-red-600 bg-red-100'
                    : product.stockPiece < 15
                    ? 'text-orange-600 bg-orange-100'
                    : 'text-emerald-600 bg-emerald-100'
                }`}>
                  {product.stockPiece} pzas ({product.stockBox} Cjs)
                </span>
              </div>

              {qtyInCartPieces > 0 && (
                <p className="text-xs text-blue-500 font-semibold mt-2">
                  * Ya tienes {qtyInCartPieces} piezas en la venta actual.
                </p>
              )}
            </div>

            {/* Promotions Specific Section */}
            {promotions.filter(p => p.isActive && (p.targetCategory === product.category || p.targetProductCode === product.code)).length > 0 && (
              <div className="bg-purple-50 border border-purple-200 p-3 rounded-xl">
                <h4 className="text-xs font-extrabold uppercase text-purple-700 tracking-wider mb-1.5 flex items-center gap-1.5">
                  <span className="inline-block w-2 h-2 bg-purple-500 animate-ping rounded-full"></span>
                  Promoción Aplicable
                </h4>
                {promotions.filter(p => p.isActive && (p.targetCategory === product.category || p.targetProductCode === product.code)).map((p) => (
                  <div key={p.id} className="text-sm text-gray-700 leading-relaxed">
                    <span className="font-bold text-purple-600">{p.name}: </span>
                    <span className="text-gray-500">{p.description}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Selection of Purchase Mode */}
            <div className="space-y-2">
              <span className="text-sm text-gray-500 font-bold uppercase tracking-wider">Modo de Venta</span>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => handleModalModeChange('pieza')}
                  disabled={isOutOfStock}
                  className={`py-3.5 text-center border-2 font-bold text-sm cursor-pointer flex flex-col justify-center items-center transition-all rounded-xl ${
                    selectedDetailMode === 'pieza'
                      ? 'bg-[#8c6f4f] text-white border-[#8c6f4f] shadow-md'
                      : 'bg-white text-gray-700 border-gray-200 hover:border-[#c5a880] hover:bg-[#f5f0eb]'
                  }`}
                >
                  <span className="text-sm">Por Pieza</span>
                  <span className={`text-xs font-mono mt-1 ${selectedDetailMode === 'pieza' ? 'text-[#e8d5b7]' : 'text-[#8c6f4f]'}`}>
                    ${product.pricePiece.toFixed(2)} c/u
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => handleModalModeChange('caja')}
                  disabled={isOutOfStock || remainingPieces < product.boxQuantity}
                  className={`py-3.5 text-center border-2 font-bold text-sm cursor-pointer flex flex-col justify-center items-center transition-all rounded-xl ${
                    selectedDetailMode === 'caja'
                      ? 'bg-[#8c6f4f] text-white border-[#8c6f4f] shadow-md'
                      : remainingPieces < product.boxQuantity
                      ? 'bg-gray-50 text-gray-300 border-gray-100 cursor-not-allowed'
                      : 'bg-white text-gray-700 border-gray-200 hover:border-[#c5a880] hover:bg-[#f5f0eb]'
                  }`}
                >
                  <span className="text-sm">Por Caja</span>
                  <span className={`text-xs font-mono mt-1 ${selectedDetailMode === 'caja' ? 'text-[#e8d5b7]' : 'text-[#8c6f4f]'}`}>
                    ${product.priceBox.toFixed(2)} c/u ({product.boxQuantity} pzas)
                  </span>
                </button>
              </div>
            </div>

            {/* Quantity selector & calculation body */}
            {!isInsufficientStockForChoice && (
              <div className="flex items-center justify-between border-t border-b border-gray-200 py-4">
                <div className="space-y-1">
                  <span className="text-sm text-gray-600 font-bold uppercase tracking-wider block">Cantidad a Llevar</span>
                  <span className="text-xs text-gray-400 block">Disponibles: {maxQty} {isBox ? 'cajas' : 'piezas'}</span>
                </div>

                <div className="flex items-center gap-2 bg-gray-100 border border-gray-200 p-1.5 rounded-xl">
                  <button
                    type="button"
                    onClick={handleModalDecrement}
                    disabled={currentQty <= 1}
                    className="w-11 h-11 font-black text-lg bg-white hover:bg-gray-200 text-gray-700 border border-gray-200 rounded-full disabled:opacity-40 transition cursor-pointer flex items-center justify-center"
                  >
                    -
                  </button>
                  <span className="w-14 text-center font-mono font-black text-xl text-gray-800 bg-white h-11 flex items-center justify-center rounded-full">
                    {currentQty}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleModalIncrement(maxQty)}
                    disabled={currentQty >= maxQty}
                    className="w-11 h-11 font-black text-lg bg-white hover:bg-gray-200 text-gray-700 border border-gray-200 rounded-full disabled:opacity-40 transition cursor-pointer flex items-center justify-center"
                  >
                    +
                  </button>
                </div>
              </div>
            )}

            {isInsufficientStockForChoice && !isOutOfStock && (
              <div className="bg-amber-50 border border-amber-300 p-3 text-center rounded-xl font-medium">
                <span className="text-sm text-amber-700 uppercase font-bold block">Límite de Stock Alcanzado</span>
                <span className="text-xs text-amber-600 block mt-1 leading-relaxed">
                  Las piezas restantes ({remainingPieces} unidades) ya están en tu carrito.
                </span>
              </div>
            )}
          </div>

          {/* Pricing aggregates summary */}
          {!isInsufficientStockForChoice && currentQty > 0 && (
            <div className="space-y-3 mt-4">
              <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 space-y-2 text-sm">
                <div className="flex justify-between text-gray-500">
                  <span className="font-medium">Subtotal:</span>
                  <span className="font-mono font-bold text-gray-700">${calculation.subtotal.toFixed(2)}</span>
                </div>
                {calculation.discount > 0 && (
                  <div className="flex justify-between text-[#8c6f4f] font-bold">
                    <span className="flex items-center gap-1.5 text-xs uppercase tracking-wide">
                      <Sparkles className="w-4 h-4 fill-[#f5e6d3]" />
                      Descuento ({calculation.promo?.discountPercentage}%):
                    </span>
                    <span className="font-mono">-${calculation.discount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-gray-800 border-t border-gray-200 pt-2 mt-2 font-bold text-lg">
                  <span>Total Neto:</span>
                  <span className="font-mono text-[#7a5c3e] text-xl">${calculation.total.toFixed(2)}</span>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedDetailProduct(null)}
                  className="flex-1 py-3 text-center bg-gray-100 hover:bg-gray-200 border border-gray-200 text-gray-600 text-sm font-bold uppercase tracking-wider rounded-xl transition cursor-pointer"
                >
                  Cerrar
                </button>
                <button
                  type="button"
                  onClick={() => handleAddToCartFromModal(product, selectedDetailMode, currentQty)}
                  className="flex-1 py-3 text-center bg-[#7a5c3e] hover:bg-[#5c4033] text-white text-sm font-bold uppercase tracking-wider rounded-xl shadow-lg transition cursor-pointer"
                >
                  Agregar a la Caja
                </button>
              </div>
            </div>
          )}

          {isInsufficientStockForChoice && (
            <div className="mt-4">
              <button
                type="button"
                onClick={() => setSelectedDetailProduct(null)}
                className="w-full py-3 text-center bg-gray-600 hover:bg-gray-700 text-white text-sm font-bold uppercase tracking-wider rounded-xl shadow transition cursor-pointer"
              >
                Cerrar
              </button>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
