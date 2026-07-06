import React, { useState } from 'react';
import { Clock, Trash2 } from 'lucide-react';
import { PendingTicket, CartItem } from '../types';
import ConfirmDialog from './ConfirmDialog';

interface PendientesViewProps {
  pendingTickets: PendingTicket[];
  handleDeletePendingTicket: (id: string) => void;
  setCart: (cart: CartItem[]) => void;
  setActiveView: (view: 'dashboard' | 'venta' | 'reportes' | 'inventario' | 'clientes' | 'configuracion' | 'pendientes') => void;
  showError: (msg: string) => void;
}

export default function PendientesView({
  pendingTickets,
  handleDeletePendingTicket,
  setCart,
  setActiveView,
  showError
}: PendientesViewProps) {
  const [confirmDelete, setConfirmDelete] = useState<{ open: boolean; ticketId: string | null }>({ open: false, ticketId: null });

  return (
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
                    type="button"
                    onClick={() => {
                      // Load into active cart!
                      // Load into active cart!
                      setCart(t.cart);
                      // Remove from pending
                      handleDeletePendingTicket(t.id);
                      // Switch view
                      setActiveView('venta');
                      showError(`¡Ticket de "${t.clientName}" cargado en la caja!`);
                    }}
                    className="flex-grow py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded-none text-[10px] font-black uppercase tracking-wider transition-colors cursor-pointer text-center"
                  >
                    Cargar en Caja
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete({ open: true, ticketId: t.id })}
                    className="px-1.5 py-1 bg-red-50 hover:bg-red-100 text-red-600 rounded-none transition-colors cursor-pointer flex items-center justify-center"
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

      <ConfirmDialog
        open={confirmDelete.open}
        title="Eliminar Ticket"
        message="¿Estás seguro de que deseas eliminar este ticket en espera? Esta acción no se puede deshacer."
        variant="danger"
        confirmLabel="Eliminar"
        onConfirm={() => {
          if (confirmDelete.ticketId) handleDeletePendingTicket(confirmDelete.ticketId);
        }}
        onCancel={() => setConfirmDelete({ open: false, ticketId: null })}
      />
    </div>
  );
}
