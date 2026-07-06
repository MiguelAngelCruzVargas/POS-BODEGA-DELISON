import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { CartItem, PurchaseMode } from '../types';
import { Trash2, Plus, Minus, CreditCard, DollarSign, Wallet, ShieldCheck, TicketCheck, X, Sparkles, Clock } from 'lucide-react';

interface CartListProps {
  cart: CartItem[];
  onUpdateQuantity: (productId: string, mode: PurchaseMode, newQty: number) => void;
  onRemoveItem: (productId: string, mode: PurchaseMode) => void;
  onClearCart: () => void;
  onCheckout: (paymentMethod: 'efectivo' | 'tarjeta' | 'transferencia', received: number, clientName: string) => void;
  onParkSale?: (clientName: string, notes: string) => void;
}


export default function CartList({ cart, onUpdateQuantity, onRemoveItem, onClearCart, onCheckout, onParkSale }: CartListProps) {
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'efectivo' | 'tarjeta' | 'transferencia'>('efectivo');
  const [receivedAmount, setReceivedAmount] = useState<string>('');
  const [clientName, setClientName] = useState<string>('');

  // Calculations
  const subtotal = cart.reduce((acc, item) => {
    const piecesTotal = item.quantityPiece * item.product.pricePiece;
    const boxesTotal = item.quantityBox * item.product.priceBox;
    return acc + piecesTotal + boxesTotal;
  }, 0);

  const totalDiscount = cart.reduce((acc, item) => acc + item.discountAmount, 0);
  const total = Math.max(0, subtotal - totalDiscount);

  const receivedNum = parseFloat(receivedAmount) || 0;
  const changeAmount = receivedNum > total ? receivedNum - total : 0;

  const handleOpenCheckout = () => {
    if (cart.length === 0) return;
    setReceivedAmount(Math.ceil(total).toString());
    setClientName('');
    setShowCheckoutModal(true);
  };

  const handleCompleteSale = (e: React.FormEvent) => {
    e.preventDefault();
    onCheckout(paymentMethod, receivedNum, clientName.trim() || 'Cliente General');
    setShowCheckoutModal(false);
  };

  return (
    <div className="bg-white rounded-none shadow-sm border border-brand-dorado/20 flex flex-col h-full overflow-hidden">
      {/* Title block */}
      <div className="bg-[#f9f8f6] px-3 py-2 text-brand-oscuro flex justify-between items-center border-b border-brand-crema rounded-t-none">
        <div className="flex items-center gap-1.5">
          <TicketCheck className="w-4 h-4 text-brand-vino" />
          <h2 className="font-sans font-black text-xs sm:text-sm tracking-wider uppercase text-brand-oscuro">
            TICKET DE VENTA ACTUAL
          </h2>
        </div>
        <button 
          onClick={onClearCart}
          className="text-[10px] font-black uppercase text-brand-vino hover:text-brand-vino-vivo bg-brand-vino/5 hover:bg-brand-vino/15 px-2 py-1 rounded-none transition-all cursor-pointer"
        >
          Limpiar
        </button>
      </div>

      {/* Cart Items List */}
      <div className="flex-grow overflow-y-auto p-1.5 space-y-1 max-h-[240px] sm:max-h-[300px] md:max-h-none xl:max-h-none">
        {cart.length === 0 ? (
          <div className="text-center py-12 text-brand-gris">
            <DollarSign className="w-8 h-8 mx-auto mb-1.5 opacity-25 text-brand-vino" />
            <p className="text-[11px] font-extrabold text-brand-oscuro">Ticket de Venta Vacío</p>
            <p className="text-[9px] text-brand-gris mt-0.5 max-w-[180px] mx-auto leading-relaxed">Selecciona productos a la izquierda para agregarlos al carrito de compra.</p>
          </div>
        ) : (
          cart.map((item, index) => {
            const hasPiece = item.quantityPiece > 0;
            const hasBox = item.quantityBox > 0;

            return (
              <div 
                key={`${item.product.id}-${index}`}
                className="bg-brand-crema/20 border border-brand-dorado/15 rounded-none p-2 hover:border-brand-dorado/35 transition-all duration-150"
              >
                {/* Product Name & Code */}
                <div className="flex justify-between items-start mb-1">
                  <div className="min-w-0 pr-2">
                    <h4 className="font-bold text-xs sm:text-sm text-brand-oscuro line-clamp-1">{item.product.name}</h4>
                    <span className="text-[9px] font-mono text-brand-gris bg-brand-crema/50 px-1.5 py-0.5 rounded-none mt-0.5 inline-block border border-brand-dorado/10">
                      {item.product.code}
                    </span>
                  </div>
                  <button
                    onClick={() => onRemoveItem(item.product.id, item.selectedMode)}
                    className="text-brand-gris hover:text-brand-vino-vivo p-1 hover:bg-brand-vino-vivo/10 rounded-none transition duration-150 cursor-pointer"
                    title="Eliminar del ticket"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Sub-items list (Pieces and Boxes) */}
                <div className="space-y-1 text-xs">
                  {/* Pieces section if quantity > 0 */}
                  {hasPiece && (
                    <div className="flex items-center justify-between bg-white rounded-none p-1.5 border border-brand-dorado/10">
                      <div className="flex items-center gap-1.5">
                        <span className="bg-brand-azul-claro text-white font-extrabold text-[10px] px-1.5 py-0.5 rounded-none uppercase">
                          Pieza
                        </span>
                        <span className="text-brand-gris font-mono text-[10px] sm:text-xs">
                          ${item.product.pricePiece.toFixed(2)} c/u
                        </span>
                      </div>

                      {/* Quantity Controls */}
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.product.id, 'pieza', item.quantityPiece - 1)}
                          className="w-6 h-6 bg-brand-crema text-brand-oscuro hover:bg-brand-dorado/30 rounded-none flex items-center justify-center font-black text-xs cursor-pointer active:scale-95 transition-all"
                        >
                          <Minus className="w-2.5 h-2.5" />
                        </button>
                        <span className="font-mono font-bold text-xs sm:text-sm w-4 text-center text-brand-oscuro">
                          {item.quantityPiece}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.product.id, 'pieza', item.quantityPiece + 1)}
                          className="w-6 h-6 bg-brand-crema text-brand-oscuro hover:bg-brand-dorado/30 rounded-none flex items-center justify-center font-black text-xs cursor-pointer active:scale-95 transition-all"
                        >
                          <Plus className="w-2.5 h-2.5" />
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Boxes section if quantity > 0 */}
                  {hasBox && (
                    <div className="flex items-center justify-between bg-white rounded-none p-1.5 border border-brand-dorado/10">
                      <div className="flex items-center gap-1.5">
                        <span className="bg-brand-vino text-brand-dorado font-extrabold text-[10px] px-1.5 py-0.5 rounded-none uppercase">
                          Caja
                        </span>
                        <span className="text-brand-gris font-mono text-[10px] sm:text-xs">
                          ${item.product.priceBox.toFixed(2)} c/u
                        </span>
                      </div>

                      {/* Quantity Controls */}
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.product.id, 'caja', item.quantityBox - 1)}
                          className="w-6 h-6 bg-brand-crema text-brand-oscuro hover:bg-brand-dorado/30 rounded-none flex items-center justify-center font-black text-xs cursor-pointer active:scale-95 transition-all"
                        >
                          <Minus className="w-2.5 h-2.5" />
                        </button>
                        <span className="font-mono font-bold text-xs sm:text-sm w-4 text-center text-brand-oscuro">
                          {item.quantityBox}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.product.id, 'caja', item.quantityBox + 1)}
                          className="w-6 h-6 bg-brand-crema text-brand-oscuro hover:bg-brand-dorado/30 rounded-none flex items-center justify-center font-black text-xs cursor-pointer active:scale-95 transition-all"
                        >
                          <Plus className="w-2.5 h-2.5" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Sub-total and promo information for this item */}
                <div className="mt-1 pt-1.5 border-t border-brand-dorado/10 flex justify-between items-center text-[11px] sm:text-xs">
                  {item.appliedPromotion ? (
                    <span className="text-[9px] sm:text-[10px] text-brand-vino font-black flex items-center gap-0.5 bg-brand-vino/5 px-1.5 py-0.5 rounded-none border border-brand-vino/15">
                      <Sparkles className="w-2 h-2 text-brand-dorado fill-brand-dorado animate-pulse" />
                      PROMO: -${item.discountAmount.toFixed(2)}
                    </span>
                  ) : (
                    <span className="text-[9px] sm:text-[10px] text-brand-gris uppercase font-bold tracking-wider">Regular</span>
                  )}
                  <span className="font-mono font-bold text-brand-oscuro">
                    Total: ${((item.quantityPiece * item.product.pricePiece) + (item.quantityBox * item.product.priceBox) - item.discountAmount).toFixed(2)}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Summary Calculations Footer with dark theme matching Bento style */}
      <div className="bg-brand-oscuro text-brand-crema rounded-b-none p-3 space-y-1.5 border-t border-brand-dorado/10">
        <div className="flex justify-between text-[11px] sm:text-xs text-brand-gris uppercase font-extrabold tracking-wider">
          <span>Subtotal Original:</span>
          <span className="font-mono">${subtotal.toFixed(2)}</span>
        </div>
        
        {totalDiscount > 0 && (
          <div className="flex justify-between text-brand-dorado font-extrabold text-[11px] sm:text-xs uppercase tracking-wider">
            <span className="flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-brand-dorado fill-brand-dorado" />
              Ahorro Aplicado:
            </span>
            <span className="font-mono">-${totalDiscount.toFixed(2)}</span>
          </div>
        )}

        <div className="pt-2 border-t border-brand-dorado/10 flex justify-between items-center">
          <span className="font-sans font-black text-[11px] sm:text-xs uppercase tracking-wider text-white">Monto Neto:</span>
          <span className="font-mono font-black text-lg sm:text-xl text-brand-dorado">
            ${total.toFixed(2)}
          </span>
        </div>

        {/* Big high contrast Checkout Button */}
        <button
          type="button"
          onClick={handleOpenCheckout}
          disabled={cart.length === 0}
          className={`w-full py-3 px-4 rounded-none font-black tracking-wider text-xs sm:text-sm uppercase transition-all duration-150 mt-2 flex items-center justify-center gap-1.5 cursor-pointer ${
            cart.length === 0
              ? 'bg-brand-gris/15 text-brand-gris/60 cursor-not-allowed border border-brand-gris/5'
              : 'bg-brand-vino text-white hover:bg-brand-vino-vivo active:scale-95 shadow-md border-b border-brand-vino-vivo/40'
          }`}
        >
          <ShieldCheck className="w-4 h-4 text-brand-dorado stroke-[2.5]" />
          <span>GUARDAR VENTA / COBRAR</span>
        </button>

        {cart.length > 0 && onParkSale && (
          <button
            type="button"
            onClick={() => {
              const name = window.prompt("Nombre del cliente o mesa para identificar la cuenta pendiente:");
              if (name !== null) {
                onParkSale(name.trim() || "Mesa/Cliente " + (Date.now() % 1000), "");
              }
            }}
            className="w-full py-2.5 px-3 bg-white/10 hover:bg-white/15 border border-brand-dorado/30 text-brand-dorado rounded-none font-bold tracking-wider text-xs sm:text-sm uppercase transition-all flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Clock className="w-3.5 h-3.5 text-brand-dorado" />
            <span>Dejar Ticket Pendiente</span>
          </button>
        )}
      </div>

      {/* High Fidelity Checkout Dialog */}
      {showCheckoutModal && createPortal(
        <div className="fixed inset-0 bg-brand-oscuro/80 backdrop-blur-xs flex items-center justify-center z-[9999] p-4">
          <div className="bg-brand-crema max-w-md w-full rounded-none shadow-2xl border border-brand-dorado overflow-hidden animate-in fade-in zoom-in-95 duration-200 max-h-[96vh] flex flex-col">
            {/* Modal Header */}
            <div className="bg-brand-vino text-white py-2.5 px-3 flex justify-between items-center border-b border-brand-dorado/30 shrink-0">
              <div className="flex items-center gap-1.5">
                <TicketCheck className="w-4 h-4 text-brand-dorado" />
                <h3 className="font-display font-black text-xs text-brand-crema tracking-wider uppercase">COMPLETAR REGISTRO</h3>
              </div>
              <button 
                onClick={() => setShowCheckoutModal(false)}
                className="text-white/80 hover:text-white hover:bg-white/10 p-0.5 rounded-none cursor-pointer transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleCompleteSale} className="p-3 space-y-2.5 overflow-y-auto flex-grow text-xs">
              {/* Client input */}
              <div>
                <label className="block text-[9px] font-black uppercase text-brand-vino tracking-wider mb-0.5">Nombre del Cliente (Opcional)</label>
                <input
                  type="text"
                  placeholder="Cliente General, Particular, etc."
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  className="w-full bg-white border border-brand-dorado/30 rounded-none px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-brand-vino/50 text-brand-oscuro font-semibold"
                />
              </div>

              {/* Payment Method Selector */}
              <div>
                <label className="block text-[9px] font-black uppercase text-brand-vino tracking-wider mb-0.5">Método de Pago</label>
                <div className="grid grid-cols-3 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('efectivo')}
                    className={`py-1.5 px-2 rounded-none flex items-center justify-center gap-1.5 border transition-all cursor-pointer ${
                      paymentMethod === 'efectivo'
                        ? 'bg-brand-vino text-brand-dorado border-brand-vino shadow-xs font-black'
                        : 'bg-white border-brand-dorado/20 text-brand-oscuro hover:bg-brand-dorado/10'
                    }`}
                  >
                    <Wallet className="w-3.5 h-3.5" />
                    <span className="text-[10px] font-bold">Efectivo</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('tarjeta')}
                    className={`py-1.5 px-2 rounded-none flex items-center justify-center gap-1.5 border transition-all cursor-pointer ${
                      paymentMethod === 'tarjeta'
                        ? 'bg-brand-vino text-brand-dorado border-brand-vino shadow-xs font-black'
                        : 'bg-white border-brand-dorado/20 text-brand-oscuro hover:bg-brand-dorado/10'
                    }`}
                  >
                    <CreditCard className="w-3.5 h-3.5" />
                    <span className="text-[10px] font-bold">Tarjeta</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('transferencia')}
                    className={`py-1.5 px-2 rounded-none flex items-center justify-center gap-1.5 border transition-all cursor-pointer ${
                      paymentMethod === 'transferencia'
                        ? 'bg-brand-vino text-brand-dorado border-brand-vino shadow-xs font-black'
                        : 'bg-white border-brand-dorado/20 text-brand-oscuro hover:bg-brand-dorado/10'
                    }`}
                  >
                    <DollarSign className="w-3.5 h-3.5" />
                    <span className="text-[10px] font-bold">Transf.</span>
                  </button>
                </div>
              </div>

              {/* Exact numeric breakdowns */}
              <div className="bg-brand-oscuro text-white p-2.5 rounded-none space-y-1 border border-brand-dorado/40 shadow-xs">
                <div className="flex justify-between text-[9px] text-brand-gris">
                  <span>Subtotal:</span>
                  <span className="font-mono font-bold">${subtotal.toFixed(2)}</span>
                </div>
                {totalDiscount > 0 && (
                  <div className="flex justify-between text-[9px] text-brand-dorado font-bold">
                    <span>Ahorro Promociones:</span>
                    <span className="font-mono">-${totalDiscount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between items-center pt-1 border-t border-white/10">
                  <span className="text-[9px] font-black text-white/90 tracking-wider">A COBRAR NETO:</span>
                  <span className="text-sm font-mono font-black text-brand-dorado">${total.toFixed(2)}</span>
                </div>
              </div>

              {/* Cash Received calculation if paymentMethod is efectivo - Grid 2 columns layout to save huge space */}
              {paymentMethod === 'efectivo' && (
                <div className="bg-white p-2 border border-brand-dorado/30 grid grid-cols-12 gap-2.5 items-stretch">
                  <div className="col-span-7 space-y-1">
                    <label className="block text-[9px] font-black uppercase text-brand-vino tracking-wider">Monto Recibido ($)</label>
                    <div className="relative">
                      <span className="absolute left-2 top-1/2 -translate-y-1/2 font-black text-brand-cafe font-mono text-[11px]">$</span>
                      <input
                        type="number"
                        step="0.01"
                        placeholder="0.00"
                        value={receivedAmount}
                        onChange={(e) => setReceivedAmount(e.target.value)}
                        className="w-full bg-brand-crema/10 border border-brand-dorado/40 rounded-none pl-5 pr-1.5 py-0.5 text-xs font-mono font-bold focus:outline-none focus:ring-1 focus:ring-brand-vino/50 text-brand-oscuro"
                        required
                        autoFocus
                      />
                    </div>
                    {/* Shortcuts */}
                    <div className="grid grid-cols-4 gap-0.5 pt-0.5">
                      {[50, 100, 200, 500].map((amt) => (
                        <button
                          key={amt}
                          type="button"
                          onClick={() => setReceivedAmount(amt.toString())}
                          className="bg-brand-crema hover:bg-brand-dorado/20 text-brand-oscuro border border-brand-dorado/25 text-[8px] py-0.5 rounded-none font-mono font-black cursor-pointer text-center transition-colors"
                        >
                          ${amt}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="col-span-5 border-l border-brand-dorado/15 pl-2.5 flex flex-col justify-center bg-brand-crema/5">
                    <span className="font-black text-brand-oscuro uppercase text-[8px] tracking-wider block">Cambio a Entregar:</span>
                    <div className="flex-grow flex items-center justify-center pt-0.5">
                      <span className={`font-mono text-sm font-black ${changeAmount > 0 ? 'text-emerald-600' : 'text-brand-gris'}`}>
                        ${changeAmount.toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Submit / Save action button */}
              <div className="flex gap-1.5 pt-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowCheckoutModal(false)}
                  className="flex-1 py-2 px-3 bg-brand-gris/20 text-brand-oscuro font-black uppercase tracking-wider rounded-none hover:bg-brand-gris/35 transition-all cursor-pointer text-center text-[10px]"
                >
                  Regresar
                </button>
                <button
                  type="submit"
                  disabled={paymentMethod === 'efectivo' && receivedNum < total}
                  className={`flex-1 py-2 px-3 text-white font-black uppercase tracking-wider rounded-none transition-all text-[10px] shadow-xs cursor-pointer ${
                    paymentMethod === 'efectivo' && receivedNum < total
                      ? 'bg-brand-gris/40 text-brand-gris/70 cursor-not-allowed'
                      : 'bg-emerald-600 hover:bg-emerald-500'
                  }`}
                >
                  Registrar Venta
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
