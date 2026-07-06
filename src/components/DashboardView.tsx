import React from 'react';
import { ShoppingCart, PieChart, ListChecks, Users, Settings, Clock } from 'lucide-react';
import { CartItem, Product } from '../types';

interface DashboardViewProps {
  setActiveView: (view: 'dashboard' | 'venta' | 'reportes' | 'inventario' | 'clientes' | 'configuracion' | 'pendientes') => void;
  strictMode: boolean;
  cart: CartItem[];
  pendingTicketsCount: number;
  products: Product[];
  showError: (msg: string) => void;
  hasActiveCashSession: boolean;
}

export default function DashboardView({
  setActiveView,
  strictMode,
  cart,
  pendingTicketsCount,
  products,
  showError,
  hasActiveCashSession
}: DashboardViewProps) {
  const cartItemsCount = cart.reduce((sum, item) => sum + item.quantityPiece + item.quantityBox, 0);
  const hasLowStock = products.some(p => p.stockPiece < 15);

  return (
    <div className="space-y-6 landscape:space-y-2 mt-0 px-2 sm:px-6 py-4 landscape:py-2">
      <div className="grid grid-cols-2 landscape:grid-cols-3 gap-4 sm:gap-6 landscape:gap-4 max-w-3xl mx-auto">
        
        {/* Card 1: Venta */}
        <button
          onClick={() => setActiveView('venta')}
          className="group bg-[#1ebd94] rounded-[2rem] landscape:rounded-[1.5rem] p-6 sm:p-10 landscape:p-4 flex flex-col items-center justify-center text-white transition-all duration-300 hover:scale-[1.03] active:scale-95 hover:brightness-[1.05] shadow-lg hover:shadow-xl cursor-pointer aspect-square relative"
        >
          <ShoppingCart className="w-16 h-16 sm:w-20 sm:h-20 landscape:w-12 landscape:h-12 text-white stroke-[1.2] drop-shadow-sm group-hover:scale-105 transition-transform" />
          <span className="font-sans font-semibold text-white text-base sm:text-xl landscape:text-sm tracking-wide mt-4 landscape:mt-2">Venta</span>
          {cartItemsCount > 0 && (
            <span className="absolute top-4 right-4 bg-brand-dorado text-brand-vino font-black text-xs px-2.5 py-1 rounded-full shadow-md animate-pulse">
              {cartItemsCount} items
            </span>
          )}
          {!hasActiveCashSession && (
            <span className="absolute top-4 left-4 bg-red-600 border border-red-400/50 text-white font-black text-[7px] sm:text-[9px] uppercase tracking-widest px-2.5 py-0.5 rounded-none shadow-md flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse"></span>
              Caja Cerrada
            </span>
          )}
        </button>

        {/* Card 2: Reportes */}
        <button
          onClick={() => {
            if (strictMode) {
              showError("Acceso denegado: El módulo de Reportes está bloqueado para cajeros.");
              return;
            }
            setActiveView('reportes');
          }}
          className={`group rounded-[2rem] landscape:rounded-[1.5rem] p-6 sm:p-10 landscape:p-4 flex flex-col items-center justify-center text-white transition-all duration-300 active:scale-95 shadow-lg aspect-square relative ${
            strictMode 
              ? 'bg-[#1d70e2]/30 border-2 border-dashed border-[#1d70e2]/40 opacity-60 cursor-not-allowed' 
              : 'bg-[#1d70e2] hover:scale-[1.03] hover:brightness-[1.05] hover:shadow-xl cursor-pointer'
          }`}
        >
          <PieChart className={`w-16 h-16 sm:w-20 sm:h-20 landscape:w-12 landscape:h-12 stroke-[1.2] drop-shadow-sm ${strictMode ? 'text-blue-300 opacity-50' : 'text-white group-hover:scale-105 transition-transform'}`} />
          <span className={`font-sans font-semibold text-base sm:text-xl landscape:text-sm tracking-wide mt-4 landscape:mt-2 ${strictMode ? 'text-blue-200' : 'text-white'}`}>Reportes</span>
          {strictMode && (
            <span className="absolute bottom-3 bg-red-600/90 border border-red-400/60 text-white text-[9px] font-black uppercase tracking-widest px-3 py-1 shadow-lg">
              BLOQUEADO
            </span>
          )}
        </button>

        {/* Card 3: Inventario */}
        <button
          onClick={() => setActiveView('inventario')}
          className="group bg-[#ea4335] rounded-[2rem] landscape:rounded-[1.5rem] p-6 sm:p-10 landscape:p-4 flex flex-col items-center justify-center text-white transition-all duration-300 hover:scale-[1.03] active:scale-95 hover:brightness-[1.05] shadow-lg hover:shadow-xl cursor-pointer aspect-square relative"
        >
          <ListChecks className="w-16 h-16 sm:w-20 sm:h-20 landscape:w-12 landscape:h-12 text-white stroke-[1.2] drop-shadow-sm group-hover:scale-105 transition-transform" />
          <span className="font-sans font-semibold text-white text-base sm:text-xl landscape:text-sm tracking-wide mt-4 landscape:mt-2">Inventario</span>
          {hasLowStock && (
            <span className="absolute top-4 right-4 bg-yellow-400 w-3.5 h-3.5 rounded-full border-2 border-white shadow-md animate-ping"></span>
          )}
          {strictMode && (
            <span className="absolute bottom-3 bg-amber-600/90 border border-amber-400/60 text-white text-[9px] font-black uppercase tracking-widest px-3 py-1 shadow-lg">
              Solo Lectura
            </span>
          )}
        </button>

        {/* Card 4: Clientes */}
        <button
          onClick={() => setActiveView('clientes')}
          className="group bg-[#8c65d3] rounded-[2rem] landscape:rounded-[1.5rem] p-6 sm:p-10 landscape:p-4 flex flex-col items-center justify-center text-white transition-all duration-300 hover:scale-[1.03] active:scale-95 hover:brightness-[1.05] shadow-lg hover:shadow-xl cursor-pointer aspect-square"
        >
          <Users className="w-16 h-16 sm:w-20 sm:h-20 landscape:w-12 landscape:h-12 text-white stroke-[1.2] drop-shadow-sm group-hover:scale-105 transition-transform" />
          <span className="font-sans font-semibold text-white text-base sm:text-xl landscape:text-sm tracking-wide mt-4 landscape:mt-2">Clientes</span>
        </button>

        {/* Card 5: Configuración */}
        <button
          onClick={() => {
            if (strictMode) {
              showError("Acceso denegado: El módulo de Configuración está bloqueado para cajeros.");
              return;
            }
            setActiveView('configuracion');
          }}
          className={`group rounded-[2rem] landscape:rounded-[1.5rem] p-6 sm:p-10 landscape:p-4 flex flex-col items-center justify-center text-white transition-all duration-300 active:scale-95 shadow-lg aspect-square relative ${
            strictMode 
              ? 'bg-[#96a3b2]/30 border-2 border-dashed border-[#96a3b2]/40 opacity-60 cursor-not-allowed' 
              : 'bg-[#96a3b2] hover:scale-[1.03] hover:brightness-[1.05] hover:shadow-xl cursor-pointer'
          }`}
        >
          {strictMode ? (
            <Settings className="w-16 h-16 sm:w-20 sm:h-20 landscape:w-12 landscape:h-12 text-slate-300 opacity-50" />
          ) : (
            <Settings className="w-16 h-16 sm:w-20 sm:h-20 landscape:w-12 landscape:h-12 text-white stroke-[1.2] drop-shadow-sm group-hover:rotate-45 transition-transform duration-500" />
          )}
          <span className={`font-sans font-semibold text-white text-base sm:text-xl landscape:text-sm tracking-wide mt-4 landscape:mt-2 ${strictMode ? 'text-slate-200' : 'text-white'}`}>Configuración</span>
          {strictMode && (
            <span className="absolute bottom-3 bg-red-600/90 border border-red-400/60 text-white text-[9px] font-black uppercase tracking-widest px-3 py-1 shadow-lg">
              BLOQUEADO
            </span>
          )}
        </button>

        {/* Card 6: Pendientes */}
        <button
          onClick={() => setActiveView('pendientes')}
          className="group bg-[#f5b041] rounded-[2rem] landscape:rounded-[1.5rem] p-6 sm:p-10 landscape:p-4 flex flex-col items-center justify-center text-white transition-all duration-300 hover:scale-[1.03] active:scale-95 hover:brightness-[1.05] shadow-lg hover:shadow-xl cursor-pointer aspect-square relative"
        >
          <Clock className="w-16 h-16 sm:w-20 sm:h-20 landscape:w-12 landscape:h-12 text-white stroke-[1.2] drop-shadow-sm group-hover:scale-105 transition-transform" />
          <span className="font-sans font-semibold text-white text-base sm:text-xl landscape:text-sm tracking-wide mt-4 landscape:mt-2">Pendientes</span>
          {pendingTicketsCount > 0 && (
            <span className="absolute top-4 right-4 bg-brand-vino text-white font-black text-xs w-6 h-6 rounded-full flex items-center justify-center border-2 border-white shadow-md animate-bounce">
              {pendingTicketsCount}
            </span>
          )}
        </button>

      </div>
    </div>
  );
}
