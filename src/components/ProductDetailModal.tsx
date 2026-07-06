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
                  type="button"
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
                  type="button"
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
                  <span className="text-[10px] text-brand-gris font-black uppercase tracking-wider block">Cantidad a Llevar</span>
                  <span className="text-[9px] text-brand-gris/60 block">Existencias disponibles: {maxQty} {isBox ? 'cajas' : 'piezas'}</span>
                </div>

                <div className="flex items-center gap-1 bg-brand-crema/25 border border-brand-dorado/15 p-1 rounded-none">
                  <button
                    type="button"
                    onClick={handleModalDecrement}
                    disabled={currentQty <= 1}
                    className="w-8 h-8 font-black text-sm bg-white hover:bg-brand-crema text-brand-oscuro border border-brand-dorado/20 rounded-none disabled:opacity-50 transition cursor-pointer flex items-center justify-center"
                  >
                    -
                  </button>
                  <span className="w-12 text-center font-mono font-black text-sm text-brand-oscuro bg-white h-8 flex items-center justify-center border-t border-b border-brand-dorado/10">
                    {currentQty}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleModalIncrement(maxQty)}
                    disabled={currentQty >= maxQty}
                    className="w-8 h-8 font-black text-sm bg-white hover:bg-brand-crema text-brand-oscuro border border-brand-dorado/20 rounded-none disabled:opacity-50 transition cursor-pointer flex items-center justify-center"
                  >
                    +
                  </button>
                </div>
              </div>
            )}

            {isInsufficientStockForChoice && !isOutOfStock && (
              <div className="bg-yellow-50 border border-yellow-400/40 p-2.5 text-center rounded-none font-medium">
                <span className="text-[10px] text-yellow-800 uppercase font-black block">Límite de Stock Alcanzado</span>
                <span className="text-[9.5px] text-yellow-750 block mt-0.5 leading-tight">
                  Las piezas restantes del licor ({remainingPieces} unidades) ya se encuentran cargadas en tu carrito.
                </span>
              </div>
            )}
          </div>

          {/* Pricing aggregates summary */}
          {!isInsufficientStockForChoice && currentQty > 0 && (
            <div className="space-y-3 mt-4">
              <div className="bg-brand-crema/25 p-3 rounded-none border border-brand-dorado/15 space-y-1 text-xs">
                <div className="flex justify-between text-brand-gris">
                  <span>Subtotal:</span>
                  <span className="font-mono font-bold">${calculation.subtotal.toFixed(2)}</span>
                </div>
                {calculation.discount > 0 && (
                  <div className="flex justify-between text-red-600 font-bold">
                    <span className="flex items-center gap-1 text-[9px] uppercase tracking-wide">
                      <Sparkles className="w-3.5 h-3.5 fill-red-100" />
                      Descuento ({calculation.promo?.discountPercentage}%):
                    </span>
                    <span className="font-mono">-${calculation.discount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-brand-oscuro border-t border-brand-dorado/10 pt-1.5 mt-1.5 font-bold text-sm">
                  <span>Total Neto:</span>
                  <span className="font-mono text-brand-vino">${calculation.total.toFixed(2)}</span>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedDetailProduct(null)}
                  className="flex-1 py-2 text-center bg-brand-crema hover:bg-brand-crema/70 border border-brand-dorado/30 text-brand-oscuro text-xs font-black uppercase tracking-wider rounded-none transition cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={() => handleAddToCartFromModal(product, selectedDetailMode, currentQty)}
                  className="flex-1 py-2 text-center bg-brand-vino hover:bg-brand-vino-vivo border-b border-brand-vino-vivo text-brand-dorado text-xs font-black uppercase tracking-wider rounded-none shadow transition cursor-pointer"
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
                className="w-full py-2.5 text-center bg-brand-vino hover:bg-brand-vino-vivo text-brand-dorado text-xs font-black uppercase tracking-wider rounded-none shadow transition cursor-pointer"
              >
                Cerrar Ventana
              </button>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
