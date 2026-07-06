import React, { useState, useEffect } from 'react';
import { User, Calendar, Clock, LogOut, Database } from 'lucide-react';
import ConfirmDialog from './ConfirmDialog';

interface HeaderProps {
  strictMode: boolean;
  setStrictMode: (val: boolean) => void;
  currentUser: string;
  handleLogout: () => void;
}

export default function Header({ strictMode, setStrictMode, currentUser, handleLogout }: HeaderProps) {
  const [time, setTime] = useState(new Date());
  const [confirmLogout, setConfirmLogout] = useState(false);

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

        {/* User control and actions */}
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

          {/* Logout Button */}
          <button
            onClick={() => setConfirmLogout(true)}
            className="p-1.5 bg-red-950/20 border border-red-900/30 text-red-400 hover:bg-red-950/30 rounded transition-colors cursor-pointer flex items-center justify-center"
            title="Cerrar Sesión de Caja"
          >
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <ConfirmDialog
        open={confirmLogout}
        title="Cerrar Sesión"
        message="¿Estás seguro de que deseas cerrar sesión? Se perderá el estado actual de la caja."
        variant="warning"
        confirmLabel="Cerrar Sesión"
        onConfirm={handleLogout}
        onCancel={() => setConfirmLogout(false)}
      />
    </header>
  );
}
