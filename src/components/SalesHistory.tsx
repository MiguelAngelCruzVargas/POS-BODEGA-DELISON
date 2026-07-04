import React from 'react';
import { SaleRecord } from '../types';
import { BadgeCent, CheckSquare, Calendar, RefreshCcw, Landmark, Receipt, Sparkles } from 'lucide-react';

interface SalesHistoryProps {
  sales: SaleRecord[];
  onClearHistory: () => void;
  isFullHeight?: boolean;
}

export default function SalesHistory({ sales, onClearHistory, isFullHeight = false }: SalesHistoryProps) {
  const totalAccumulated = sales.reduce((acc, s) => acc + s.total, 0);
  const totalDiscounts = sales.reduce((acc, s) => acc + s.discountTotal, 0);

  return (
    <div className={`bg-white rounded-none shadow-sm border border-brand-dorado/20 overflow-hidden ${isFullHeight ? 'h-full flex flex-col mt-0' : 'mt-4'}`}>
      <div className="bg-brand-oscuro px-4 py-3 flex justify-between items-center border-b border-brand-dorado/30 rounded-none shrink-0">
        <div className="flex items-center gap-1.5 text-brand-dorado">
          <Receipt className="w-4.5 h-4.5 text-brand-dorado" />
          <h2 className="font-display font-extrabold text-[11px] tracking-wider uppercase text-brand-crema">
            Historial de Ventas Registradas
          </h2>
        </div>
        {sales.length > 0 && (
          <button 
            onClick={onClearHistory}
            className="text-[9px] font-black uppercase text-brand-dorado hover:text-white bg-white/5 hover:bg-white/15 px-2 py-1 rounded-none border border-brand-dorado/20 cursor-pointer transition-all"
          >
            Limpiar Historial
          </button>
        )}
      </div>

      <div className={`p-4 bg-brand-crema/20 ${isFullHeight ? 'flex-grow flex flex-col overflow-hidden min-h-0' : ''}`}>
        {/* Metric widgets - only show if not full height / not in dashboard panel */}
        {!isFullHeight && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mb-3 shrink-0">
            <div className="bg-white p-3 rounded-none border border-brand-dorado/15 flex items-center justify-between shadow-xs">
              <div>
                <span className="text-[9px] text-brand-gris uppercase font-black tracking-wider block leading-none">Total Vendido</span>
                <span className="font-mono text-lg font-extrabold text-brand-vino block mt-1">${totalAccumulated.toFixed(2)}</span>
              </div>
              <Landmark className="w-6 h-6 text-brand-dorado opacity-40" />
            </div>

            <div className="bg-white p-3 rounded-none border border-brand-dorado/15 flex items-center justify-between shadow-xs">
              <div>
                <span className="text-[9px] text-brand-gris uppercase font-black tracking-wider block leading-none">Ahorros Clientes</span>
                <span className="font-mono text-lg font-extrabold text-emerald-600 block mt-1">${totalDiscounts.toFixed(2)}</span>
              </div>
              <Sparkles className="w-6 h-6 text-emerald-400 opacity-40" />
            </div>

            <div className="bg-white p-3 rounded-none border border-brand-dorado/15 flex items-center justify-between shadow-xs">
              <div>
                <span className="text-[9px] text-brand-gris uppercase font-black tracking-wider block leading-none">Transacciones</span>
                <span className="font-mono text-lg font-extrabold text-brand-oscuro block mt-1">{sales.length} Ventas</span>
              </div>
              <CheckSquare className="w-6 h-6 text-brand-azul-claro opacity-40" />
            </div>
          </div>
        )}

        {/* History lines */}
        {sales.length === 0 ? (
          <div className="text-center py-6 text-brand-gris bg-white rounded-none border border-dashed border-brand-dorado/20 flex-grow flex flex-col justify-center items-center">
            <Calendar className="w-6 h-6 mx-auto mb-1.5 opacity-30 text-brand-cafe" />
            <p className="text-[11px] font-bold text-brand-oscuro/80">No hay ventas registradas en esta sesión simulada.</p>
          </div>
        ) : (
          <div className={`space-y-2 pr-1 ${isFullHeight ? 'flex-grow overflow-y-auto' : 'max-h-[250px] overflow-y-auto'}`}>
            {[...sales].reverse().map((sale) => (
              <div 
                key={sale.id}
                className="bg-white border border-brand-dorado/10 rounded-none p-3 shadow-xs hover:border-brand-dorado/30 transition-all duration-150"
              >
                <div className="flex justify-between items-center text-xs mb-1.5 pb-1 border-b border-brand-crema">
                  <div>
                    <span className="font-bold text-brand-vino">{sale.invoiceNumber}</span>
                    <span className="text-brand-gris text-[9px] ml-2 font-mono">{sale.timestamp}</span>
                  </div>
                  <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded-none uppercase ${
                    sale.paymentMethod === 'efectivo' 
                      ? 'bg-emerald-100 text-emerald-800' 
                      : sale.paymentMethod === 'tarjeta' 
                      ? 'bg-brand-azul-claro/10 text-brand-azul-claro' 
                      : 'bg-brand-dorado/20 text-brand-cafe'
                  }`}>
                    {sale.paymentMethod}
                  </span>
                </div>

                <div className="space-y-1">
                  {sale.items.map((it, idx) => (
                    <div key={idx} className="flex justify-between items-center text-[11px] text-brand-oscuro/90">
                      <div className="flex items-center gap-1.5">
                        <span className="text-brand-gris font-mono text-[9px]">{it.code}</span>
                        <span className="font-medium line-clamp-1 max-w-[150px] sm:max-w-xs">{it.productName}</span>
                      </div>
                      <span className="font-mono text-brand-gris text-[10px]">
                        {it.quantityPiece > 0 && `${it.quantityPiece} pza(s)`}
                        {it.quantityPiece > 0 && it.quantityBox > 0 && ' + '}
                        {it.quantityBox > 0 && `${it.quantityBox} caja(s)`}
                        {' = '}<strong className="text-brand-oscuro font-bold">${it.subtotal.toFixed(2)}</strong>
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-2 pt-1.5 border-t border-brand-crema flex justify-between items-center text-[11px] font-bold text-brand-oscuro">
                  <span className="text-[9px] text-brand-gris uppercase font-normal">Cliente: {sale.clientName}</span>
                  <div className="text-right">
                    {sale.discountTotal > 0 && (
                      <span className="block text-[9px] text-brand-vino-vivo font-normal">Descuento: -${sale.discountTotal.toFixed(2)}</span>
                    )}
                    <span className="font-mono text-brand-vino text-xs">Total: ${sale.total.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
