import React, { useEffect } from 'react';
import { CheckCircle, Wine, Store, Sparkles, FileText } from 'lucide-react';
import { SaleRecord } from '../types';

interface ReceiptModalProps {
  receiptSuccess: SaleRecord;
  setReceiptSuccess: (sale: SaleRecord | null) => void;
  ticketBusinessName: string;
  ticketExpeditedIn: string;
  ticketRFC: string;
  ticketAddress: string;
  ticketPhone: string;
  ticketAttendant: string;
  ticketFooterMessage: string;
  ticketLogo: string;
  ticketPaperSize: string;
  printerConnectionType: string;
  printerIpAddress: string;
  printerPort: string;
}

export default function ReceiptModal({
  receiptSuccess,
  setReceiptSuccess,
  ticketBusinessName,
  ticketExpeditedIn,
  ticketRFC,
  ticketAddress,
  ticketPhone,
  ticketAttendant,
  ticketFooterMessage,
  ticketLogo,
  ticketPaperSize,
  printerConnectionType,
  printerIpAddress,
  printerPort
}: ReceiptModalProps) {
  
  useEffect(() => {
    const originalStyle = window.getComputedStyle(document.body).overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = originalStyle;
    };
  }, []);

  return (
    <div className="fixed inset-0 bg-brand-oscuro/95 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-[#e2e8f0]/45 border border-[#94a3b8]/30 max-w-sm w-full rounded-none shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 max-h-[95vh] flex flex-col">
        <div className="bg-emerald-600 text-white p-3 landscape:p-1.5 text-center shrink-0 border-b-2 border-emerald-700">
          <div className="w-10 h-10 landscape:w-6 landscape:h-6 bg-white/15 rounded-none flex items-center justify-center mx-auto mb-1.5 landscape:mb-0.5 shadow-inner">
            <CheckCircle className="w-6 h-6 landscape:w-4 landscape:h-4 text-emerald-100" />
          </div>
          <h3 className="font-display font-black text-xs landscape:text-[10px] uppercase tracking-widest text-white">¡Venta Registrada Exitosamente!</h3>
          <p className="text-[10px] landscape:text-[9px] text-emerald-200 font-mono mt-0.5 tracking-wider">{receiptSuccess.invoiceNumber}</p>
        </div>

        {/* Scrollable container for realistic ticket */}
        <div className="p-4 landscape:p-2 overflow-y-auto flex-grow bg-brand-oscuro/20 flex flex-col items-center">
          {/* Actual Printable Thermal Ticket on paper look */}
          <div 
            id="printable-ticket" 
            className={`bg-[#fdfdfc] text-gray-900 font-mono relative shadow-lg leading-normal tracking-wide w-full border border-gray-300 mx-auto transition-all ${
              ticketPaperSize === '58mm'
                ? 'max-w-[210px] text-[8px] p-3.5 ticket-58mm'
                : 'max-w-[270px] text-[9px] p-5 ticket-80mm'
            }`}
          >
            {/* Dotted edge look at top and bottom */}
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-[radial-gradient(#ccc_2px,transparent_2px)] bg-[length:6px_6px] opacity-80 print:hidden"></div>
            
            {/* Logo section */}
            <div className="text-center space-y-1 pb-2.5 border-b border-dashed border-gray-300">
              {ticketLogo === 'wine-bottle' && <Wine className="w-7 h-7 mx-auto text-gray-850" />}
              {ticketLogo === 'store' && <Store className="w-7 h-7 mx-auto text-gray-850" />}
              {ticketLogo === 'sparkles' && <Sparkles className="w-7 h-7 mx-auto text-gray-850" />}
              {ticketLogo === 'file-text' && <FileText className="w-7 h-7 mx-auto text-gray-850" />}
              {ticketLogo && !['wine-bottle', 'store', 'sparkles', 'file-text', 'none'].includes(ticketLogo) && (
                <img src={ticketLogo} className="mx-auto h-12 w-auto object-contain max-w-[100px] mb-1" alt="Ticket Logo" referrerPolicy="no-referrer" />
              )}
              
              <h4 className="font-bold text-[11px] text-gray-950 uppercase leading-tight tracking-tight">
                {ticketBusinessName || 'BODEGAS DELICIA'}
              </h4>
              <p className="text-[8px] text-gray-700 leading-tight">
                {ticketAddress || '3A DE GALEANA NO.5 COL. CENTRO.'}
              </p>
              <p className="text-[8px] text-gray-600 flex flex-col leading-tight mt-0.5">
                <span>{ticketExpeditedIn || 'ZACATLAN, PUEBLA'}</span>
                <span>TEL: {ticketPhone || '797-975-13-35'}</span>
                <span>RFC: {ticketRFC || 'BDE040218CE4'}</span>
              </p>
            </div>

            {/* Metadata items */}
            <div className="py-2.5 text-[8px] text-gray-700 space-y-0.5 border-b border-dashed border-gray-300">
              <div className="flex justify-between">
                <span>TICKET NÚMERO:</span>
                <span className="font-bold text-gray-950">{receiptSuccess.invoiceNumber}</span>
              </div>
              <div className="flex justify-between">
                <span>FECHA:</span>
                <span>{receiptSuccess.timestamp}</span>
              </div>
              <div className="flex justify-between">
                <span>LE ATENDIÓ:</span>
                <span className="font-bold text-gray-950 uppercase">{ticketAttendant}</span>
              </div>
              <div className="flex justify-between">
                <span>CLIENTE:</span>
                <span className="font-bold text-gray-950 uppercase">{receiptSuccess.clientName || 'CLIENTE GENERAL'}</span>
              </div>
            </div>

            {/* Columns Header */}
            <div className="py-1.5 border-b border-dashed border-gray-300 flex text-[8.5px] font-bold text-gray-950">
              <span className="w-10 shrink-0">CANT.</span>
              <span className="flex-grow">DESCRIPCIÓN</span>
              <span className="w-12 text-right shrink-0">IMPORT.</span>
            </div>

            {/* Simulated list items */}
            <div className="py-2 border-b border-dashed border-gray-300 text-[8px] text-gray-850 space-y-2">
              {receiptSuccess.items.map((it, idx) => {
                const parts: string[] = [];
                if (it.quantityPiece > 0) parts.push(`${it.quantityPiece} PZA`);
                if (it.quantityBox > 0) parts.push(`${it.quantityBox} CJ`);
                const qtyStr = parts.join(' / ');

                return (
                  <div key={idx}>
                    <div className="flex items-start">
                      <span className="w-10 shrink-0 font-bold">{qtyStr}</span>
                      <span className="flex-grow uppercase text-gray-900 leading-snug">{it.productName}</span>
                      <span className="w-12 text-right shrink-0 font-bold font-mono text-gray-950">${it.subtotal.toFixed(2)}</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Calculations summary */}
            <div className="py-2.5 space-y-1 text-[8.5px] text-gray-800">
              <div className="flex justify-between">
                <span>SUBTOTAL:</span>
                <span className="font-mono font-bold">${receiptSuccess.subtotal.toFixed(2)}</span>
              </div>
              {receiptSuccess.discountTotal > 0 && (
                <div className="flex justify-between text-red-700">
                  <span>AHORRO PROMO:</span>
                  <span className="font-mono font-bold">-${receiptSuccess.discountTotal.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>IVA:</span>
                <span className="font-bold">INCLUIDO</span>
              </div>
              <div className="flex justify-between text-[11px] font-black text-gray-950 border-t border-dotted border-gray-400 pt-1.5 mt-1.5">
                <span>TOTAL COMPRA:</span>
                <span className="font-mono">${receiptSuccess.total.toFixed(2)}</span>
              </div>
            </div>

            {/* Payment values */}
            <div className="py-2 border-t border-dashed border-gray-300 text-[8px] text-gray-700 space-y-0.5">
              <div className="flex justify-between">
                <span>MÉTODO DE PAGO:</span>
                <span className="font-bold uppercase">{receiptSuccess.paymentMethod}</span>
              </div>
              {receiptSuccess.paymentMethod === 'efectivo' && (
                <>
                  <div className="flex justify-between">
                    <span>IMPORTE RECIBIDO:</span>
                    <span className="font-mono font-bold">${(receiptSuccess.receivedAmount || 0).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>CAMBIO ENTREGADO:</span>
                    <span className="font-mono font-bold text-emerald-800">${(receiptSuccess.changeAmount || 0).toFixed(2)}</span>
                  </div>
                </>
              )}
            </div>

            {/* Barcode representation */}
            <div className="py-3 flex flex-col items-center justify-center space-y-1">
              <div className="h-7 w-full max-w-[150px] bg-[repeating-linear-gradient(90deg,#000,#000_2px,transparent_2px,transparent_5px)] opacity-90"></div>
              <span className="text-[6px] tracking-[4px] text-gray-500 font-bold">{receiptSuccess.invoiceNumber.replace(/[^a-zA-Z0-9]/g, '') || '040218CE4'}</span>
            </div>

            {/* Custom Greeting text */}
            <div className="text-center pt-2 border-t border-dashed border-gray-300 text-[8.5px] font-black text-gray-950 uppercase leading-snug">
              {ticketFooterMessage || '¡Gracias por su Compra! ¡Vuelva Pronto!'}
            </div>

            {/* Dotted Tear Look at bottom */}
            <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-[radial-gradient(#ccc_2px,transparent_2px)] bg-[length:6px_6px] opacity-80 print:hidden"></div>
          </div>
        </div>

        <div className="bg-brand-crema px-4 py-3 landscape:py-1.5 flex gap-2 shrink-0 border-t border-brand-dorado/20">
          <button
            type="button"
            onClick={() => {
              if (printerConnectionType === 'network') {
                alert(`[ESC/POS] Imprimiendo vía RED/Wi-Fi a la IP: ${printerIpAddress}:${printerPort}`);
              } else if (printerConnectionType === 'bluetooth') {
                alert(`[ESC/POS] Imprimiendo vía BLUETOOTH a la impresora térmica vinculada.`);
              } else {
                window.print();
              }
            }}
            className="flex-1 py-2 landscape:py-1 bg-brand-vino hover:bg-brand-vino-vivo text-white rounded-none text-xs font-black uppercase tracking-wider transition-all cursor-pointer text-center border-b border-brand-vino-vivo shadow-xs"
          >
            Imprimir Ticket
          </button>
          <button
            type="button"
            onClick={() => setReceiptSuccess(null)}
            className="flex-1 py-2 landscape:py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded-none text-xs font-black uppercase tracking-wider transition-all cursor-pointer text-center border-b border-emerald-800 shadow-xs"
          >
            Aceptar
          </button>
        </div>
      </div>
    </div>
  );
}
