import React from 'react';
import { AlertCircle } from 'lucide-react';
import { Product, Promotion } from '../types';
import AdminPanel from './AdminPanel';

interface ConfiguracionViewProps {
  strictMode: boolean;
  setStrictMode: (strict: boolean) => void;
  products: Product[];
  promotions: Promotion[];
  handleAddProduct: (product: Product) => void;
  handleAddPromotion: (promo: Promotion) => void;
  handleTogglePromo: (id: string) => void;
  handleResetDatabase: () => void;
  ticketBusinessName: string;
  setTicketBusinessName: (val: string) => void;
  ticketExpeditedIn: string;
  setTicketExpeditedIn: (val: string) => void;
  ticketRFC: string;
  setTicketRFC: (val: string) => void;
  ticketAddress: string;
  setTicketAddress: (val: string) => void;
  ticketPhone: string;
  setTicketPhone: (val: string) => void;
  ticketAttendant: string;
  setTicketAttendant: (val: string) => void;
  ticketFooterMessage: string;
  setTicketFooterMessage: (val: string) => void;
  ticketLogo: string;
  setTicketLogo: (val: string) => void;
  ticketPaperSize: string;
  setTicketPaperSize: (val: string) => void;
  printerConnectionType: string;
  setPrinterConnectionType: (val: string) => void;
  printerIpAddress: string;
  setPrinterIpAddress: (val: string) => void;
  printerPort: string;
  setPrinterPort: (val: string) => void;
}

export default function ConfiguracionView({
  strictMode,
  setStrictMode,
  products,
  promotions,
  handleAddProduct,
  handleAddPromotion,
  handleTogglePromo,
  handleResetDatabase,
  ticketBusinessName,
  setTicketBusinessName,
  ticketExpeditedIn,
  setTicketExpeditedIn,
  ticketRFC,
  setTicketRFC,
  ticketAddress,
  setTicketAddress,
  ticketPhone,
  setTicketPhone,
  ticketAttendant,
  setTicketAttendant,
  ticketFooterMessage,
  setTicketFooterMessage,
  ticketLogo,
  setTicketLogo,
  ticketPaperSize,
  setTicketPaperSize,
  printerConnectionType,
  setPrinterConnectionType,
  printerIpAddress,
  setPrinterIpAddress,
  printerPort,
  setPrinterPort
}: ConfiguracionViewProps) {
  return (
    <div className="space-y-2">
      <div className="bg-white p-2 rounded-none border border-brand-dorado/20 text-center text-[11px] text-brand-gris shadow-xs flex flex-col sm:flex-row justify-between items-center gap-2">
        <span className="font-semibold text-brand-oscuro">🔐 Panel de Seguridad y Parámetros del Sistema de Bodegas Delicia</span>
        <button
          onClick={() => setStrictMode(!strictMode)}
          className={`px-2 py-1 rounded-none text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer ${
            strictMode 
              ? 'bg-brand-vino text-brand-dorado border-b border-brand-vino-vivo/50' 
              : 'bg-emerald-600 text-white border-b border-emerald-700/50'
          }`}
        >
          {strictMode ? "🔒 Activar Modo Completo" : "🔓 Desactivar Modo Venta Estricta"}
        </button>
      </div>

      {!strictMode ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-2">
          <div className="lg:col-span-12">
            {/* Admin Management panel */}
            <AdminPanel 
              products={products}
              promotions={promotions}
              onAddProduct={handleAddProduct}
              onAddPromotion={handleAddPromotion}
              onTogglePromotion={handleTogglePromo}
              onResetDatabase={handleResetDatabase}
              ticketBusinessName={ticketBusinessName}
              setTicketBusinessName={setTicketBusinessName}
              ticketExpeditedIn={ticketExpeditedIn}
              setTicketExpeditedIn={setTicketExpeditedIn}
              ticketRFC={ticketRFC}
              setTicketRFC={setTicketRFC}
              ticketAddress={ticketAddress}
              setTicketAddress={setTicketAddress}
              ticketPhone={ticketPhone}
              setTicketPhone={setTicketPhone}
              ticketAttendant={ticketAttendant}
              setTicketAttendant={setTicketAttendant}
              ticketFooterMessage={ticketFooterMessage}
              setTicketFooterMessage={setTicketFooterMessage}
              ticketLogo={ticketLogo}
              setTicketLogo={setTicketLogo}
              ticketPaperSize={ticketPaperSize}
              setTicketPaperSize={setTicketPaperSize}
              printerConnectionType={printerConnectionType}
              setPrinterConnectionType={setPrinterConnectionType}
              printerIpAddress={printerIpAddress}
              setPrinterIpAddress={setPrinterIpAddress}
              printerPort={printerPort}
              setPrinterPort={setPrinterPort}
            />
          </div>
        </div>
      ) : (
        <div className="bg-white p-4 rounded-none border border-brand-dorado/20 text-center space-y-2 shadow-xs">
          <AlertCircle className="w-8 h-8 text-brand-vino mx-auto animate-pulse" />
          <h4 className="text-xs font-extrabold text-brand-oscuro">Modo Venta Estricta Activo</h4>
          <p className="text-[11px] text-brand-gris max-w-md mx-auto leading-relaxed">
            Por seguridad, la modificación de promociones, creación de licores nuevos y restauración de bases de datos requiere privilegios. Haz clic en el botón superior para alternar modos.
          </p>
        </div>
      )}
    </div>
  );
}
