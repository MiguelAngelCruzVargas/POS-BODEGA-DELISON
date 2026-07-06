import React, { useState, useEffect } from 'react';
import { Landmark, ArrowRight, Loader2, X, AlertTriangle, CheckCircle } from 'lucide-react';
import { apiClient } from '../utils/apiClient';

interface CashCloseModalProps {
  open: boolean;
  cashSessionId: number;
  openingCash: number;
  onClose: () => void;
  onConfirmClose: (actualCash: number, notes: string) => Promise<boolean>;
}

export default function CashCloseModal({
  open,
  cashSessionId,
  openingCash,
  onClose,
  onConfirmClose
}: CashCloseModalProps) {
  const [actualCash, setActualCash] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [cashSales, setCashSales] = useState<number>(0);
  const [isLoadingData, setIsLoadingData] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Fetch cumulative cash sales for this session on mount/open
  useEffect(() => {
    if (open && cashSessionId) {
      const fetchSessionSales = async () => {
        setIsLoadingData(true);
        setErrorMsg(null);
        try {
          // Fetch all sales and filter by session + payment method (or let api calculate it)
          const dbSales = await apiClient.get<any[]>('sales');
          const sum = dbSales
            .filter((s: any) => s.cash_session_id === cashSessionId && s.payment_method === 'efectivo')
            .reduce((total: number, s: any) => total + parseFloat(s.total), 0);
          setCashSales(sum);
        } catch (err: any) {
          console.error('Error fetching session sales:', err);
          setErrorMsg('No se pudieron obtener las ventas acumuladas de la sesión.');
        } finally {
          setIsLoadingData(false);
        }
      };
      fetchSessionSales();
    }
  }, [open, cashSessionId]);

  if (!open) return null;

  const openingCashNum = parseFloat(String(openingCash)) || 0;
  const expectedCash = openingCashNum + cashSales;
  const actualCashVal = parseFloat(actualCash);
  const difference = isNaN(actualCashVal) ? 0 : actualCashVal - expectedCash;
  const hasDifference = Math.abs(difference) > 0.01;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (isNaN(actualCashVal) || actualCashVal < 0) {
      setErrorMsg('Por favor, ingresa una cantidad de efectivo físico válida.');
      return;
    }

    if (hasDifference && !notes.trim()) {
      setErrorMsg('Es obligatorio explicar el motivo del faltante o sobrante de efectivo en caja.');
      return;
    }

    setIsSubmitting(true);
    const success = await onConfirmClose(actualCashVal, notes);
    setIsSubmitting(false);

    if (!success) {
      setErrorMsg('Ocurrió un error al cerrar el turno en el servidor. Intenta de nuevo.');
    }
  };

  return (
    <div className="fixed inset-0 z-[999] flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-fade-in">
      <div className="bg-[#f5f0ea] border border-[#c5a880]/30 rounded-3xl w-full max-w-lg shadow-2xl p-6 sm:p-8 flex flex-col space-y-5 relative overflow-hidden animate-scale-up">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          disabled={isSubmitting}
          className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-[#1b2a47]/5 text-[#1b2a47]/60 hover:text-[#1b2a47] transition-all cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3 border-b border-[#c5a880]/20 pb-3">
          <div className="w-10 h-10 rounded-full bg-[#1b2a47]/5 border border-[#1b2a47]/10 flex items-center justify-center text-[#1b2a47]">
            <Landmark className="w-5 h-5 stroke-[1.5]" />
          </div>
          <div>
            <h2 className="text-base font-black text-[#1b2a47] uppercase tracking-wider">Cierre y Arqueo de Caja</h2>
            <p className="text-[10px] text-[#8a8c9d] font-sans">
              Turno #{cashSessionId} • Valida las ventas de tu turno de caja
            </p>
          </div>
        </div>

        {errorMsg && (
          <div className="bg-red-500/10 border border-red-500/35 rounded-xl px-4 py-2.5 text-[11px] text-red-700 font-semibold text-center leading-relaxed">
            {errorMsg}
          </div>
        )}

        {isLoadingData ? (
          <div className="flex flex-col items-center justify-center py-10 space-y-2">
            <Loader2 className="w-8 h-8 animate-spin text-[#8c6f4f]" />
            <span className="text-xs text-[#8a8c9d] font-sans">Cargando arqueo de caja...</span>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* Financial Grid */}
            <div className="grid grid-cols-3 gap-3 bg-white/50 border border-[#c5a880]/15 rounded-2xl p-4">
              <div className="text-center space-y-1">
                <span className="block text-[8px] font-black uppercase text-[#8a8c9d] tracking-wider">Fondo Inicial</span>
                <span className="block font-mono font-bold text-sm text-[#1b2a47]">${openingCashNum.toFixed(2)}</span>
              </div>
              <div className="text-center space-y-1 border-x border-[#c5a880]/20">
                <span className="block text-[8px] font-black uppercase text-[#8a8c9d] tracking-wider">Ventas Efectivo</span>
                <span className="block font-mono font-bold text-sm text-green-700">+${cashSales.toFixed(2)}</span>
              </div>
              <div className="text-center space-y-1">
                <span className="block text-[8px] font-black uppercase text-[#8a8c9d] tracking-wider">Esperado en Caja</span>
                <span className="block font-mono font-black text-sm text-[#1b2a47]">${expectedCash.toFixed(2)}</span>
              </div>
            </div>

            {/* Input Cash Counter */}
            <div className="space-y-1">
              <label className="block text-[8px] font-black uppercase text-[#1b2a47] tracking-widest pl-1">
                Efectivo Físico Real en Caja
              </label>
              <div className="relative rounded-2xl bg-white border border-[#c5a880]/40 shadow-xs focus-within:ring-1 focus-within:ring-[#1b2a47] focus-within:border-[#1b2a47] transition-all">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 font-mono font-bold text-sm text-[#1b2a47]/65">$</span>
                <input
                  required
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="Digita el total contado..."
                  value={actualCash}
                  onChange={(e) => setActualCash(e.target.value)}
                  className="w-full pl-8 pr-4 py-3 bg-transparent border-none rounded-2xl text-sm font-mono font-bold text-[#1b2a47] outline-none"
                />
              </div>
            </div>

            {/* Difference indicator bar */}
            {!isNaN(actualCashVal) && (
              <div className={`rounded-2xl border p-3 flex items-center justify-between transition-all ${
                hasDifference
                  ? 'bg-amber-500/10 border-amber-500/30 text-amber-800'
                  : 'bg-green-500/10 border-green-500/30 text-green-800'
              }`}>
                <div className="flex items-center gap-2">
                  {hasDifference ? (
                    <AlertTriangle className="w-4 h-4 text-amber-600 animate-pulse" />
                  ) : (
                    <CheckCircle className="w-4 h-4 text-green-600" />
                  )}
                  <span className="text-[11px] font-bold">
                    {hasDifference
                      ? `Diferencia detectada: ${difference < 0 ? 'Faltan' : 'Sobran'} $${Math.abs(difference).toFixed(2)}`
                      : '¡Efectivo verificado correctamente! Sin diferencias.'
                    }
                  </span>
                </div>
                <span className="font-mono font-black text-xs">
                  ${difference >= 0 ? '+' : ''}{difference.toFixed(2)}
                </span>
              </div>
            )}

            {/* Explanation box (Strictly visible & required if there is a difference) */}
            {hasDifference && (
              <div className="space-y-1 animate-in fade-in slide-in-from-top-2">
                <label className="block text-[8px] font-black uppercase text-amber-800 tracking-widest pl-1">
                  Explicación de la Diferencia (Obligatorio)
                </label>
                <textarea
                  required
                  rows={2}
                  placeholder="Explica detalladamente por qué hay esta diferencia de efectivo..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full p-3 bg-white border border-amber-500/40 rounded-2xl text-xs font-sans text-[#1b2a47] outline-none focus:ring-1 focus:ring-amber-500 focus:border-amber-500 resize-none"
                />
              </div>
            )}

            {/* Action buttons */}
            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={onClose}
                className="w-1/2 py-3 bg-white border border-[#c5a880]/30 hover:bg-[#c5a880]/5 text-[#1b2a47] rounded-full font-bold text-xs shadow-xs transition-all cursor-pointer text-center"
              >
                Volver al POS
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-1/2 py-3 bg-gradient-to-r from-[#8c6f4f] via-[#7a5c3e] to-[#5c4033] hover:from-[#7a5c3e] hover:to-[#4a3025] disabled:opacity-60 disabled:cursor-not-allowed text-white rounded-full font-bold text-xs shadow-md border border-[#c5a880]/30 transition-all active:scale-[0.98] cursor-pointer flex items-center justify-center gap-1.5 animate-pulse"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Cerrando...</span>
                  </>
                ) : (
                  <>
                    <span>Confirmar Cierre</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
            
          </form>
        )}

      </div>
    </div>
  );
}
