import React, { useEffect } from 'react';
import { AlertTriangle, Info, ShieldAlert, X } from 'lucide-react';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'danger' | 'warning' | 'info';
  onConfirm: () => void;
  onCancel: () => void;
}

export default function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Confirmar',
  cancelLabel = 'Cancelar',
  variant = 'danger',
  onConfirm,
  onCancel
}: ConfirmDialogProps) {

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    document.addEventListener('keydown', handleKeyDown);
    const originalStyle = window.getComputedStyle(document.body).overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = originalStyle;
    };
  }, [open, onCancel]);

  if (!open) return null;

  const variantStyles = {
    danger: {
      icon: <ShieldAlert className="w-8 h-8 text-red-500" />,
      confirmBtn: 'bg-red-600 hover:bg-red-500 text-white border-red-700',
      headerBg: 'bg-red-600',
      ring: 'ring-red-500/20'
    },
    warning: {
      icon: <AlertTriangle className="w-8 h-8 text-amber-500" />,
      confirmBtn: 'bg-amber-600 hover:bg-amber-500 text-white border-amber-700',
      headerBg: 'bg-amber-600',
      ring: 'ring-amber-500/20'
    },
    info: {
      icon: <Info className="w-8 h-8 text-brand-azul-claro" />,
      confirmBtn: 'bg-brand-vino hover:bg-brand-vino-vivo text-white border-brand-vino',
      headerBg: 'bg-brand-vino',
      ring: 'ring-brand-azul-claro/20'
    }
  };

  const v = variantStyles[variant];

  return (
    <div
      className="fixed inset-0 bg-brand-oscuro/85 backdrop-blur-xs flex items-center justify-center z-[60] p-4 animate-in fade-in duration-200"
      onClick={onCancel}
    >
      <div
        className={`bg-white max-w-sm w-full rounded-none shadow-2xl border border-brand-dorado overflow-hidden animate-in zoom-in-95 fade-in duration-200 ring-1 ${v.ring}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className={`${v.headerBg} px-4 py-2.5 flex items-center justify-between`}>
          <h3 className="text-white font-display font-bold text-sm tracking-wide">{title}</h3>
          <button
            onClick={onCancel}
            className="text-white/70 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="bg-brand-crema px-6 py-6 flex flex-col items-center text-center gap-3">
          <div className="bg-white rounded-full p-3 ring-1 ring-brand-dorado/30 shadow-sm">
            {v.icon}
          </div>
          <p className="text-brand-oscuro text-xs font-medium leading-relaxed">{message}</p>
        </div>

        {/* Footer */}
        <div className="bg-white px-4 py-3 flex items-center justify-end gap-2 border-t border-brand-dorado/20">
          <button
            onClick={onCancel}
            className="px-4 py-2 bg-brand-crema hover:bg-brand-crema/70 border border-brand-dorado/30 text-brand-oscuro rounded-none text-[10px] font-black uppercase tracking-wider transition-colors cursor-pointer"
          >
            {cancelLabel}
          </button>
          <button
            onClick={() => { onConfirm(); onCancel(); }}
            className={`px-4 py-2 rounded-none text-[10px] font-black uppercase tracking-wider transition-colors cursor-pointer border ${v.confirmBtn}`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
