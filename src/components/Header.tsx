import React, { useState, useEffect } from 'react';
import { ShieldCheck, User, Calendar, Clock, Sparkles, LogOut, ToggleLeft, ToggleRight, Database } from 'lucide-react';

interface HeaderProps {
  strictMode: boolean;
  setStrictMode: (val: boolean) => void;
  currentUser: string;
}

export default function Header({ strictMode, setStrictMode, currentUser }: HeaderProps) {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatDate = (date: Date) => {
    const options: Intl.DateTimeFormatOptions = { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    };
    return date.toLocaleDateString('es-MX', options);
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('es-MX');
  };

  return (
    <header className="bg-brand-oscuro text-white shadow-xl border-b border-brand-dorado/30">
      {/* Top micro bar */}
      <div className="bg-brand-vino px-4 py-1.5 flex justify-between items-center text-xs tracking-wider border-b border-brand-dorado/20">
        <div className="flex items-center gap-1.5 text-brand-dorado font-medium">
          <Database className="w-3.5 h-3.5" />
          <span className="hidden xs:inline">BODEGAS DELICIA V2.0</span>
          <span className="xs:hidden">BD v2.0</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-1 text-white/90">
            <Calendar className="w-3.5 h-3.5 text-brand-dorado" />
            <span>{formatDate(time)}</span>
          </div>
          <div className="flex items-center gap-1 font-mono text-brand-dorado">
            <Clock className="w-3.5 h-3.5" />
            <span>{formatTime(time)}</span>
          </div>
        </div>
      </div>

      {/* Main header body */}
      <div className="px-3 py-1.5 sm:px-4 flex flex-row justify-between items-center gap-2">
        {/* Logo and title */}
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded bg-brand-vino flex items-center justify-center border border-brand-dorado shadow-inner shrink-0">
            <span className="font-display font-bold text-sm text-brand-dorado">BD</span>
          </div>
          <div>
            <h1 className="text-sm sm:text-base font-display font-semibold tracking-tight text-brand-dorado">
              Bodegas Delicia
            </h1>
            <p className="text-[8px] text-brand-gris tracking-wide">Punto de Venta Móvil & Mayorista</p>
          </div>
        </div>

        {/* User control, actions and Strict mode toggle */}
        <div className="flex items-center gap-1.5 justify-end">
          {/* User badge */}
          <div className="bg-white/5 border border-white/10 rounded px-1.5 py-0.5 flex items-center gap-1.5">
            <div className="w-5 h-5 rounded-full bg-brand-dorado/20 flex items-center justify-center border border-brand-dorado/40">
              <User className="w-2.5 h-2.5 text-brand-dorado" />
            </div>
            <div className="text-left hidden xs:block">
              <p className="text-[7px] text-brand-gris leading-none">Cajero</p>
              <p className="text-[10px] font-semibold text-white/95 leading-tight">{currentUser}</p>
            </div>
          </div>

          {/* Mode switch */}
          <button
            onClick={() => setStrictMode(!strictMode)}
            className={`flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium transition-all duration-300 border ${
              strictMode 
                ? 'bg-brand-vino-vivo/25 border-brand-vino text-red-200' 
                : 'bg-green-950/45 border-green-700 text-green-200'
            }`}
            title={strictMode ? "Cambiar a modo Administrador" : "Cambiar a modo Solo Venta"}
          >
            <ShieldCheck className={`w-3 h-3 ${strictMode ? 'text-brand-vino-vivo' : 'text-green-400'}`} />
            <div className="text-left">
              <span className="block text-[7px] leading-none opacity-85">MODO</span>
              <span className="font-semibold block text-[9px]">{strictMode ? "ESTRICTO" : "SIM / ADMIN"}</span>
            </div>
            {strictMode ? (
              <ToggleLeft className="w-3.5 h-3.5 text-brand-vino-vivo ml-0.5" />
            ) : (
              <ToggleRight className="w-3.5 h-3.5 text-green-400 ml-0.5" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
