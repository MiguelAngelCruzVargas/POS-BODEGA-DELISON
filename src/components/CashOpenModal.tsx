import React, { useState } from 'react';
import { Landmark, ArrowRight, Loader2, X } from 'lucide-react';

interface CashOpenModalProps {
  open: boolean;
  cashierName: string;
  onOpenCash: (openingCash: number) => Promise<boolean>;
  onClose: () => void;
  showCloseButton?: boolean;
}

/**
 * CashOpenModal
 * Pide obligatoriamente registrar el fondo de caja inicial al iniciar turno.
 * Diseño premium adaptado a tablets y PC (colores DELISON: azul marino, dorado, crema).
 */
export default function CashOpenModal({ open, cashierName, onOpenCash, onClose, showCloseButton = true }: CashOpenModalProps) {
  const [openingCash, setOpeningCash] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const cashValue = parseFloat(openingCash);
    if (isNaN(cashValue) || cashValue < 0) {
      setErrorMsg('Por favor, ingresa un monto válido (mayor o igual a 0).');
      return;
    }

    setIsLoading(true);
    const success = await onOpenCash(cashValue);
    setIsLoading(false);

    if (!success) {
      setErrorMsg('No se pudo abrir el turno de caja. Intenta de nuevo.');
    }
  };

  return (
    <div className="fixed inset-0 z-[999] flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-fade-in">
      <div className="bg-[#f5f0ea] border border-[#c5a880]/30 rounded-3xl w-full max-w-md shadow-2xl p-6 sm:p-8 flex flex-col space-y-6 relative overflow-hidden animate-scale-up">
        
        {/* Subtle decorative background detail */}
        <div className="absolute top-0 right-0 w-24 h-24 bg-[#c5a880]/5 rounded-bl-full pointer-events-none" />

        {/* Close/Cancel Button */}
        {showCloseButton && (
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-[#1b2a47]/5 text-[#1b2a47]/60 hover:text-[#1b2a47] transition-all cursor-pointer z-20"
          >
            <X className="w-5 h-5" />
          </button>
        )}

        {/* Modal Header */}
        <div className="flex flex-col items-center text-center space-y-3 pt-2">
          <div className="w-16 h-16 rounded-full bg-[#1b2a47]/5 border border-[#1b2a47]/10 flex items-center justify-center text-[#1b2a47] shadow-xs">
            <Landmark className="w-8 h-8 stroke-[1.5]" />
          </div>
          <div className="space-y-1">
            <h2 className="text-lg font-black text-[#1b2a47] uppercase tracking-wider">Apertura de Caja</h2>
            <p className="text-xs text-[#8a8c9d] font-sans">
              Hola, <span className="font-bold text-[#1b2a47]">{cashierName}</span>. Registra tu fondo inicial para comenzar el turno.
            </p>
          </div>
        </div>

        {/* Error notification */}
        {errorMsg && (
          <div className="bg-red-500/10 border border-red-500/35 rounded-xl px-4 py-2.5 text-[11px] text-red-700 font-semibold text-center leading-relaxed">
            {errorMsg}
          </div>
        )}

        {/* Input Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="block text-[8px] font-black uppercase text-[#1b2a47] tracking-widest pl-1">
              Efectivo Inicial en Caja (Fondo)
            </label>
            <div className="relative rounded-2xl bg-white border border-[#c5a880]/40 shadow-xs focus-within:ring-1 focus-within:ring-[#1b2a47] focus-within:border-[#1b2a47] transition-all">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 font-mono font-bold text-sm text-[#1b2a47]/65">$</span>
              <input
                required
                type="number"
                step="0.01"
                min="0"
                autoFocus
                placeholder="0.00"
                value={openingCash}
                onChange={(e) => setOpeningCash(e.target.value)}
                className="w-full pl-8 pr-4 py-3.5 bg-transparent border-none rounded-2xl text-base font-mono font-bold text-[#1b2a47] outline-none"
              />
            </div>
            <span className="block text-[9px] text-[#8a8c9d] pl-1 font-sans">
              Ingresa el dinero en monedas y billetes con el que inicias.
            </span>
          </div>

          {/* Action button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-4 bg-gradient-to-r from-[#8c6f4f] via-[#7a5c3e] to-[#5c4033] hover:from-[#7a5c3e] hover:to-[#4a3025] disabled:opacity-60 disabled:cursor-not-allowed text-white rounded-full font-bold text-xs shadow-md border border-[#c5a880]/30 transition-all active:scale-[0.98] cursor-pointer flex items-center justify-center gap-1.5"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Registrando Apertura...</span>
              </>
            ) : (
              <>
                <span>Iniciar Turno de Caja</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

      </div>
    </div>
  );
}
