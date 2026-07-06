import React, { useState, useRef } from 'react';
import { Product, Promotion } from '../types';
import { 
  Plus, 
  Tag, 
  Gift, 
  Settings, 
  Sparkles, 
  Check, 
  X, 
  RefreshCw, 
  Package,
  Upload, 
  Wine, 
  Store, 
  FileText, 
  Phone, 
  MapPin, 
  User, 
  Image as ImageIcon 
} from 'lucide-react';
import { CATEGORIES } from '../data/mockData';
import ConfirmDialog from './ConfirmDialog';

interface AdminPanelProps {
  products: Product[];
  promotions: Promotion[];
  onAddProduct: (newProd: Product) => void;
  onAddPromotion: (newPromo: Promotion) => void;
  onTogglePromotion: (id: string) => void;
  onResetDatabase: () => void;
  
  // Ticket customization states & functions
  ticketBusinessName: string;
  setTicketBusinessName: (val: string) => void;
  ticketExpeditedIn: string;
  setTicketExpeditedIn: (val: string) => void;
  ticketAddress: string;
  setTicketAddress: (val: string) => void;
  ticketPhone: string;
  setTicketPhone: (val: string) => void;
  ticketRFC: string;
  setTicketRFC: (val: string) => void;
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

export default function AdminPanel({
  products,
  promotions,
  onAddProduct,
  onAddPromotion,
  onTogglePromotion,
  onResetDatabase,
  ticketBusinessName,
  setTicketBusinessName,
  ticketExpeditedIn,
  setTicketExpeditedIn,
  ticketAddress,
  setTicketAddress,
  ticketPhone,
  setTicketPhone,
  ticketRFC,
  setTicketRFC,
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
  setPrinterPort,
}: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<'products' | 'promotions' | 'ticket_config'>('products');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  // Product Form state
  const [pName, setPName] = useState('');
  const [pCode, setPCode] = useState('');
  const [pCategory, setPCategory] = useState('vinos');
  const [pPricePiece, setPPricePiece] = useState('50');
  const [pPriceBox, setPPriceBox] = useState('500');
  const [pBoxQty, setPBoxQty] = useState('12');
  const [pStock, setPStock] = useState('50');

  // Promotion Form state
  const [promoName, setPromoName] = useState('');
  const [promoDesc, setPromoDesc] = useState('');
  const [promoType, setPromoType] = useState<'seasonal' | 'special_combo' | 'bulk_discount'>('seasonal');
  const [promoDiscount, setPromoDiscount] = useState('10');
  const [promoCategory, setPromoCategory] = useState('vinos');

  const [notif, setNotif] = useState('');

  const handleCreateProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pName || !pCode) return;

    const newProd: Product = {
      id: `prod-${Date.now()}`,
      code: pCode.toUpperCase().trim(),
      name: pName.toUpperCase().trim(),
      category: pCategory,
      pricePiece: parseFloat(pPricePiece) || 0,
      priceBox: parseFloat(pPriceBox) || 0,
      boxQuantity: parseInt(pBoxQty) || 12,
      stockPiece: parseInt(pStock) || 0,
      stockBox: Math.floor((parseInt(pStock) || 0) / (parseInt(pBoxQty) || 12)),
      colorTheme: CATEGORIES.find(c => c.id === pCategory)?.color || '#1f1939',
    };

    onAddProduct(newProd);
    setPName('');
    setPCode('');
    setNotif('Producto agregado correctamente.');
    setTimeout(() => setNotif(''), 3000);
  };

  const handleCreatePromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoName || !promoDesc) return;

    const newPromo: Promotion = {
      id: `promo-${Date.now()}`,
      name: promoName.trim(),
      description: promoDesc.trim(),
      type: promoType,
      discountPercentage: parseFloat(promoDiscount) || 10,
      targetCategory: promoCategory,
      isActive: true,
      bannerColor: CATEGORIES.find(c => c.id === promoCategory)?.color || '#831f16',
    };

    onAddPromotion(newPromo);
    setPromoName('');
    setPromoDesc('');
    setNotif('Promoción creada correctamente.');
    setTimeout(() => setNotif(''), 3000);
  };

  return (
    <div className="bg-white rounded-none shadow-sm border border-brand-dorado/20 overflow-hidden">
      {/* Title block */}
      <div className="bg-brand-vino px-3 py-1.5 flex justify-between items-center border-b border-brand-dorado/30 rounded-none">
        <div className="flex items-center gap-1.5">
          <Settings className="w-4.5 h-4.5 text-brand-dorado" />
          <h2 className="font-display font-extrabold text-[11px] tracking-wider uppercase text-brand-crema">
            PANEL DE ADMINISTRACIÓN Y SIMULACIÓN
          </h2>
        </div>
        <button
          onClick={() => setConfirmReset(true)}
          className="text-[9px] font-black uppercase text-brand-dorado hover:text-white bg-white/10 hover:bg-white/25 px-2 py-0.5 rounded-none transition-all flex items-center gap-1 cursor-pointer"
        >
          <RefreshCw className="w-2.5 h-2.5" /> Restaurar Base de Datos
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-brand-crema bg-brand-crema/20 text-[10px]">
        <button
          onClick={() => setActiveTab('products')}
          className={`flex-grow py-1.5 text-center font-extrabold transition-all border-b-2 cursor-pointer ${
            activeTab === 'products'
              ? 'border-brand-vino text-brand-vino bg-white'
              : 'border-transparent text-brand-gris hover:text-brand-oscuro'
          }`}
        >
          📦 REGISTRAR PRODUCTOS
        </button>
        <button
          onClick={() => setActiveTab('promotions')}
          className={`flex-grow py-1.5 text-center font-extrabold transition-all border-b-2 cursor-pointer ${
            activeTab === 'promotions'
              ? 'border-brand-vino text-brand-vino bg-white'
              : 'border-transparent text-brand-gris hover:text-brand-oscuro'
          }`}
        >
          🏷️ CREAR PROMOCIONES
        </button>
        <button
          onClick={() => setActiveTab('ticket_config')}
          className={`flex-grow py-1.5 text-center font-extrabold transition-all border-b-2 cursor-pointer ${
            activeTab === 'ticket_config'
              ? 'border-brand-vino text-brand-vino bg-white'
              : 'border-transparent text-brand-gris hover:text-brand-oscuro'
          }`}
        >
          🎨 DISEÑO DE TICKET Y LOGO
        </button>
      </div>

      {notif && (
        <div className="bg-emerald-50 border-y border-emerald-200 text-emerald-800 text-center py-1.5 text-xs font-bold">
          {notif}
        </div>
      )}

      {/* Body content */}
      <div className="p-2.5 bg-brand-crema/10">
        {activeTab === 'products' && (
          <form onSubmit={handleCreateProduct} className="space-y-2">
            <h3 className="text-[10px] font-black text-brand-vino uppercase tracking-widest mb-1">
              Agregar Nuevo Producto a Bodegas Delicia
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div>
                <label className="block text-[8px] font-black text-brand-oscuro uppercase tracking-wider mb-0.5">Código de barras / clave</label>
                <input
                  type="text"
                  placeholder="Ej: V-105"
                  value={pCode}
                  onChange={(e) => setPCode(e.target.value)}
                  className="w-full bg-white border border-brand-dorado/30 rounded-none px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-brand-vino/50 font-mono"
                  required
                />
              </div>

              <div>
                <label className="block text-[8px] font-black text-brand-oscuro uppercase tracking-wider mb-0.5">Nombre del Producto</label>
                <input
                  type="text"
                  placeholder="Ej: VINO TINTO CABERNET 250 ML"
                  value={pName}
                  onChange={(e) => setPName(e.target.value)}
                  className="w-full bg-white border border-brand-dorado/30 rounded-none px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-brand-vino/50"
                  required
                />
              </div>

              <div>
                <label className="block text-[8px] font-black text-brand-oscuro uppercase tracking-wider mb-0.5">Categoría</label>
                <select
                  value={pCategory}
                  onChange={(e) => setPCategory(e.target.value)}
                  className="w-full bg-white border border-brand-dorado/30 rounded-none px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-brand-vino/50"
                >
                  {CATEGORIES.filter(c => c.id !== 'all').map((cat) => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[8px] font-black text-brand-oscuro uppercase tracking-wider mb-0.5">Precio por Pieza ($)</label>
                <input
                  type="number"
                  step="0.01"
                  value={pPricePiece}
                  onChange={(e) => setPPricePiece(e.target.value)}
                  className="w-full bg-white border border-brand-dorado/30 rounded-none px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-brand-vino/50"
                />
              </div>

              <div>
                <label className="block text-[8px] font-black text-brand-oscuro uppercase tracking-wider mb-0.5">Precio por Caja ($)</label>
                <input
                  type="number"
                  step="0.01"
                  value={pPriceBox}
                  onChange={(e) => setPPriceBox(e.target.value)}
                  className="w-full bg-white border border-brand-dorado/30 rounded-none px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-brand-vino/50"
                />
              </div>

              <div>
                <label className="block text-[8px] font-black text-brand-oscuro uppercase tracking-wider mb-0.5">Piezas por Caja</label>
                <input
                  type="number"
                  value={pBoxQty}
                  onChange={(e) => setPBoxQty(e.target.value)}
                  className="w-full bg-white border border-brand-dorado/30 rounded-none px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-brand-vino/50"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[8px] font-black text-brand-oscuro uppercase tracking-wider mb-0.5">Inventario Inicial (Piezas)</label>
                <input
                  type="number"
                  value={pStock}
                  onChange={(e) => setPStock(e.target.value)}
                  className="w-full bg-white border border-brand-dorado/30 rounded-none px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-brand-vino/50"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-1.5 px-3 bg-brand-vino hover:bg-brand-vino-vivo text-white text-xs font-black uppercase tracking-wider rounded-none transition duration-150 flex items-center justify-center gap-1.5 cursor-pointer border-b border-brand-vino-vivo shadow-sm"
            >
              <Plus className="w-3.5 h-3.5 text-brand-dorado" /> Registrar Producto en Inventario
            </button>
          </form>
        )}

        {activeTab === 'promotions' && (
          <form onSubmit={handleCreatePromo} className="space-y-2">
            <h3 className="text-[10px] font-black text-brand-vino uppercase tracking-widest mb-1">
              Crear Nueva Promoción Comercial / Temporada
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div className="sm:col-span-2">
                <label className="block text-[8px] font-black text-brand-oscuro uppercase tracking-wider mb-0.5">Nombre de la Promoción</label>
                <input
                  type="text"
                  placeholder="Ej: Oferta de Invierno, Combo Sidras, Descuento Especial Licores"
                  value={promoName}
                  onChange={(e) => setPromoName(e.target.value)}
                  className="w-full bg-white border border-brand-dorado/30 rounded-none px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-brand-vino/50"
                  required
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[8px] font-black text-brand-oscuro uppercase tracking-wider mb-0.5">Descripción corta</label>
                <input
                  type="text"
                  placeholder="Ej: 10% de descuento en todos los licores por pieza"
                  value={promoDesc}
                  onChange={(e) => setPromoDesc(e.target.value)}
                  className="w-full bg-white border border-brand-dorado/30 rounded-none px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-brand-vino/50"
                  required
                />
              </div>

              <div>
                <label className="block text-[8px] font-black text-brand-oscuro uppercase tracking-wider mb-0.5">Tipo de Promoción</label>
                <select
                  value={promoType}
                  onChange={(e) => setPromoType(e.target.value as any)}
                  className="w-full bg-white border border-brand-dorado/30 rounded-none px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-brand-vino/50"
                >
                  <option value="seasonal">Descuento de Temporada</option>
                  <option value="special_combo">Combo Especial</option>
                  <option value="bulk_discount">Descuento Mayoreo (por Caja)</option>
                </select>
              </div>

              <div>
                <label className="block text-[8px] font-black text-brand-oscuro uppercase tracking-wider mb-0.5">Porcentaje de Descuento (%)</label>
                <input
                  type="number"
                  min="1"
                  max="100"
                  value={promoDiscount}
                  onChange={(e) => setPromoDiscount(e.target.value)}
                  className="w-full bg-white border border-brand-dorado/30 rounded-none px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-brand-vino/50"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[8px] font-black text-brand-oscuro uppercase tracking-wider mb-0.5">Categoría Destino</label>
                <select
                  value={promoCategory}
                  onChange={(e) => setPromoCategory(e.target.value)}
                  className="w-full bg-white border border-brand-dorado/30 rounded-none px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-brand-vino/50"
                >
                  {CATEGORIES.filter(c => c.id !== 'all').map((cat) => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-1.5 px-3 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black uppercase tracking-wider rounded-none transition duration-150 flex items-center justify-center gap-1.5 cursor-pointer border-b border-emerald-800 shadow-sm"
            >
              <Tag className="w-3.5 h-3.5 text-emerald-100" /> Crear y Activar Promoción
            </button>
          </form>
        )}

        {activeTab === 'ticket_config' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Form column (col-span-7) */}
            <div className="lg:col-span-7 space-y-3">
              <h3 className="text-[11px] font-black text-brand-vino uppercase tracking-widest border-b border-brand-dorado/20 pb-1">
                Personalización de Datos del Ticket Fiscal
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div className="sm:col-span-2">
                  <label className="block text-[8px] font-black text-brand-oscuro uppercase tracking-wider mb-0.5">Nombre de la Empresa</label>
                  <input
                    type="text"
                    value={ticketBusinessName}
                    onChange={(e) => setTicketBusinessName(e.target.value.toUpperCase())}
                    className="w-full bg-white border border-brand-dorado/30 rounded-none px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-brand-vino/50 font-bold text-brand-oscuro"
                  />
                </div>

                <div>
                  <label className="block text-[8px] font-black text-brand-oscuro uppercase tracking-wider mb-0.5">Expedido En</label>
                  <input
                    type="text"
                    value={ticketExpeditedIn}
                    onChange={(e) => setTicketExpeditedIn(e.target.value.toUpperCase())}
                    className="w-full bg-white border border-brand-dorado/30 rounded-none px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-brand-vino/50 font-bold text-brand-oscuro"
                  />
                </div>

                <div>
                  <label className="block text-[8px] font-black text-brand-oscuro uppercase tracking-wider mb-0.5">RFC</label>
                  <input
                    type="text"
                    value={ticketRFC}
                    onChange={(e) => setTicketRFC(e.target.value.toUpperCase())}
                    className="w-full bg-white border border-brand-dorado/30 rounded-none px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-brand-vino/50 font-mono text-brand-oscuro"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[8px] font-black text-brand-oscuro uppercase tracking-wider mb-0.5">Dirección de Sucursal</label>
                  <input
                    type="text"
                    value={ticketAddress}
                    onChange={(e) => setTicketAddress(e.target.value.toUpperCase())}
                    className="w-full bg-white border border-brand-dorado/30 rounded-none px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-brand-vino/50 text-brand-oscuro"
                  />
                </div>

                <div>
                  <label className="block text-[8px] font-black text-brand-oscuro uppercase tracking-wider mb-0.5">Teléfono de Contacto</label>
                  <input
                    type="text"
                    value={ticketPhone}
                    onChange={(e) => setTicketPhone(e.target.value)}
                    className="w-full bg-white border border-brand-dorado/30 rounded-none px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-brand-vino/50 text-brand-oscuro"
                  />
                </div>

                <div>
                  <label className="block text-[8px] font-black text-brand-oscuro uppercase tracking-wider mb-0.5">Cajero / Le Atendió</label>
                  <input
                    type="text"
                    value={ticketAttendant}
                    onChange={(e) => setTicketAttendant(e.target.value)}
                    className="w-full bg-white border border-brand-dorado/30 rounded-none px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-brand-vino/50 font-bold text-brand-oscuro"
                  />
                </div>

                <div>
                  <label className="block text-[8px] font-black text-brand-oscuro uppercase tracking-wider mb-0.5">Ancho de Papel (Ticket)</label>
                  <select
                    value={ticketPaperSize}
                    onChange={(e) => setTicketPaperSize(e.target.value)}
                    className="w-full bg-white border border-brand-dorado/30 rounded-none px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-brand-vino/50 font-bold text-brand-oscuro cursor-pointer"
                  >
                    <option value="80mm">80 mm (Estándar Epson)</option>
                    <option value="58mm">58 mm (Compacto Térmico)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[8px] font-black text-brand-oscuro uppercase tracking-wider mb-0.5">Conexión de Impresora</label>
                  <select
                    value={printerConnectionType}
                    onChange={(e) => setPrinterConnectionType(e.target.value)}
                    className="w-full bg-white border border-brand-dorado/30 rounded-none px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-brand-vino/50 font-bold text-brand-oscuro cursor-pointer"
                  >
                    <option value="browser">Diálogo del Sistema (Browser Print)</option>
                    <option value="network">Impresora de Red (Wi-Fi/Ethernet IP)</option>
                    <option value="bluetooth">Impresora Bluetooth (Vía BLE/SPP)</option>
                  </select>
                </div>

                {printerConnectionType === 'network' && (
                  <>
                    <div>
                      <label className="block text-[8px] font-black text-brand-oscuro uppercase tracking-wider mb-0.5">Dirección IP Impresora</label>
                      <input
                        type="text"
                        value={printerIpAddress}
                        onChange={(e) => setPrinterIpAddress(e.target.value)}
                        placeholder="192.168.1.100"
                        className="w-full bg-white border border-brand-dorado/30 rounded-none px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-brand-vino/50 font-mono text-brand-oscuro"
                      />
                    </div>
                    <div>
                      <label className="block text-[8px] font-black text-brand-oscuro uppercase tracking-wider mb-0.5">Puerto de Red</label>
                      <input
                        type="text"
                        value={printerPort}
                        onChange={(e) => setPrinterPort(e.target.value)}
                        placeholder="9100"
                        className="w-full bg-white border border-brand-dorado/30 rounded-none px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-brand-vino/50 font-mono text-brand-oscuro"
                      />
                    </div>
                  </>
                )}

                <div className="sm:col-span-2">
                  <label className="block text-[8px] font-black text-brand-oscuro uppercase tracking-wider mb-0.5">Mensaje de Despedida (Pie)</label>
                  <input
                    type="text"
                    value={ticketFooterMessage}
                    onChange={(e) => setTicketFooterMessage(e.target.value)}
                    className="w-full bg-white border border-brand-dorado/30 rounded-none px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-brand-vino/50 text-brand-oscuro"
                  />
                </div>
              </div>

              {/* Logo Select Form */}
              <div className="border border-brand-dorado/20 bg-white p-2.5 space-y-2">
                <span className="block text-[9px] font-black text-brand-vino uppercase tracking-widest">
                  Logotipo Comercial del Ticket
                </span>
                
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 text-[9px] font-extrabold uppercase">
                  <button
                    type="button"
                    onClick={() => setTicketLogo('wine-bottle')}
                    className={`p-1.5 border transition-all flex flex-col items-center justify-center gap-1 cursor-pointer ${
                      ticketLogo === 'wine-bottle'
                        ? 'bg-brand-vino text-brand-dorado border-brand-dorado'
                        : 'bg-brand-crema/20 text-brand-gris border-brand-dorado/20 hover:text-brand-oscuro'
                    }`}
                  >
                    <Wine className="w-4 h-4" />
                    <span>Botella</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setTicketLogo('store')}
                    className={`p-1.5 border transition-all flex flex-col items-center justify-center gap-1 cursor-pointer ${
                      ticketLogo === 'store'
                        ? 'bg-brand-vino text-brand-dorado border-brand-dorado'
                        : 'bg-brand-crema/20 text-brand-gris border-brand-dorado/20 hover:text-brand-oscuro'
                    }`}
                  >
                    <Store className="w-4 h-4" />
                    <span>Tienda</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setTicketLogo('sparkles')}
                    className={`p-1.5 border transition-all flex flex-col items-center justify-center gap-1 cursor-pointer ${
                      ticketLogo === 'sparkles'
                        ? 'bg-brand-vino text-brand-dorado border-brand-dorado'
                        : 'bg-brand-crema/20 text-brand-gris border-brand-dorado/20 hover:text-brand-oscuro'
                    }`}
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>Gourmet</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setTicketLogo('file-text')}
                    className={`p-1.5 border transition-all flex flex-col items-center justify-center gap-1 cursor-pointer ${
                      ticketLogo === 'file-text'
                        ? 'bg-brand-vino text-brand-dorado border-brand-dorado'
                        : 'bg-brand-crema/20 text-brand-gris border-brand-dorado/20 hover:text-brand-oscuro'
                    }`}
                  >
                    <FileText className="w-4 h-4" />
                    <span>Clásico</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setTicketLogo('none')}
                    className={`p-1.5 border transition-all flex flex-col items-center justify-center gap-1 cursor-pointer ${
                      ticketLogo === 'none'
                        ? 'bg-brand-vino text-brand-dorado border-brand-dorado'
                        : 'bg-brand-crema/20 text-brand-gris border-brand-dorado/20 hover:text-brand-oscuro'
                    }`}
                  >
                    <X className="w-4 h-4" />
                    <span>Sin Logo</span>
                  </button>
                </div>

                <div className="pt-2 border-t border-brand-dorado/10 space-y-1.5">
                  <span className="block text-[8px] font-black text-brand-oscuro uppercase tracking-wider">O carga tu propio Logotipo (imagen de tu bodega):</span>
                  <div className="flex gap-2 items-center">
                    <input 
                      type="file" 
                      ref={fileInputRef}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onloadend = () => {
                            if (typeof reader.result === 'string') {
                              setTicketLogo(reader.result);
                            }
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                      accept="image/*"
                      className="hidden" 
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="px-3 py-1.5 bg-brand-cafe hover:bg-brand-cafe/85 text-white text-[9px] font-black uppercase tracking-wider flex items-center gap-1.5 cursor-pointer transition-all border border-brand-cafe"
                    >
                      <Upload className="w-3.5 h-3.5 text-brand-dorado" /> Subir Logo Personalizado
                    </button>
                    {ticketLogo && !['wine-bottle', 'store', 'sparkles', 'file-text', 'none'].includes(ticketLogo) ? (
                      <div className="flex items-center gap-1.5">
                        <span className="text-[9px] text-emerald-700 font-bold flex items-center gap-0.5">
                          <Check className="w-3 h-3" /> Imagen de Logo Cargada
                        </span>
                        <button
                          type="button"
                          onClick={() => setTicketLogo('wine-bottle')}
                          className="text-[9px] text-red-600 underline hover:text-red-800 font-bold"
                        >
                          Quitar
                        </button>
                      </div>
                    ) : (
                      <span className="text-[8px] text-brand-gris italic">Formatos: PNG, JPG, GIF o WebP</span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Ticket live preview column (col-span-5) */}
            <div className="lg:col-span-5 flex flex-col justify-start">
              <span className="block text-[9px] font-black text-brand-vino uppercase tracking-widest text-center mb-1.5">
                Vista Previa del Ticket (Físico)
              </span>

              {/* Realistic thermal ticket paper container */}
              <div className={`bg-[#fdfdfc] border border-gray-300 text-gray-800 font-mono relative shadow-md leading-normal tracking-wide mx-auto w-full transition-all ${
                ticketPaperSize === '58mm'
                  ? 'max-w-[200px] text-[8px] p-3'
                  : 'max-w-[260px] text-[9px] p-4'
              }`}>
                {/* Dotted edge look at top and bottom */}
                <div className="absolute top-0 left-0 right-0 h-1 bg-[radial-gradient(#ddd_2px,transparent_2px)] bg-[length:6px_6px] opacity-70"></div>
                
                {/* Logo section */}
                <div className="text-center space-y-1 pb-2 border-b border-dashed border-gray-300">
                  {ticketLogo === 'wine-bottle' && <Wine className="w-6 h-6 mx-auto text-gray-700" />}
                  {ticketLogo === 'store' && <Store className="w-6 h-6 mx-auto text-gray-700" />}
                  {ticketLogo === 'sparkles' && <Sparkles className="w-6 h-6 mx-auto text-gray-700" />}
                  {ticketLogo === 'file-text' && <FileText className="w-6 h-6 mx-auto text-gray-700" />}
                  {ticketLogo && !['wine-bottle', 'store', 'sparkles', 'file-text', 'none'].includes(ticketLogo) && (
                    <img src={ticketLogo} className="mx-auto h-12 w-auto object-contain max-w-[80px]" alt="Ticket Logo" referrerPolicy="no-referrer" />
                  )}
                  
                  <h4 className="font-bold text-[10px] text-gray-950 uppercase leading-tight tracking-tight mt-1">
                    {ticketBusinessName || 'BODEGAS DELICIA'}
                  </h4>
                  <p className="text-[8px] text-gray-600 leading-tight">
                    {ticketAddress || '3A DE GALEANA NO.5 COL. CENTRO.'}
                  </p>
                  <p className="text-[8px] text-gray-500 flex flex-col leading-tight mt-0.5">
                    <span>{ticketExpeditedIn || 'ZACATLAN, PUEBLA'}</span>
                    <span>TEL: {ticketPhone || '797-975-13-35'}</span>
                    <span>RFC: {ticketRFC || 'BDE040218CE4'}</span>
                  </p>
                </div>

                {/* Metadata items */}
                <div className="py-2 text-[8px] text-gray-600 space-y-0.5 border-b border-dashed border-gray-300">
                  <div className="flex justify-between">
                    <span>TICKET NÚMERO:</span>
                    <span className="font-bold text-gray-950">BD-12345</span>
                  </div>
                  <div className="flex justify-between">
                    <span>FECHA:</span>
                    <span>04/07/2026 14:00</span>
                  </div>
                  <div className="flex justify-between">
                    <span>LE ATENDIÓ:</span>
                    <span className="font-bold text-gray-950 uppercase">{ticketAttendant || 'Anasol'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>CLIENTE:</span>
                    <span className="font-bold">CLIENTE GENERAL</span>
                  </div>
                </div>

                {/* Columns Header */}
                <div className="py-1.5 border-b border-dashed border-gray-300 flex text-[8px] font-bold text-gray-950">
                  <span className="w-8 shrink-0">CANT.</span>
                  <span className="flex-grow">DESCRIPCIÓN</span>
                  <span className="w-10 text-right shrink-0">IMPORT.</span>
                </div>

                {/* Simulated list items */}
                <div className="py-2 space-y-1 border-b border-dashed border-gray-300 text-[8px] text-gray-700">
                  <div>
                    <div className="flex">
                      <span className="w-8 shrink-0 font-bold">1/0</span>
                      <span className="flex-grow">VINO TINTO CABERNET 750ML</span>
                      <span className="w-10 text-right shrink-0 font-bold font-mono">$120.00</span>
                    </div>
                  </div>
                  <div>
                    <div className="flex">
                      <span className="w-8 shrink-0 font-bold">0/2</span>
                      <span className="flex-grow">ROMPOPE DE ALMENDRA 250ML</span>
                      <span className="w-10 text-right shrink-0 font-bold font-mono">$90.00</span>
                    </div>
                    <div className="pl-8 text-[7px] text-gray-500 italic">Promo: -10% Descuento Especial</div>
                  </div>
                </div>

                {/* Calculations summary */}
                <div className="py-2 space-y-0.5 text-[8.5px] text-gray-800">
                  <div className="flex justify-between">
                    <span>SUBTOTAL:</span>
                    <span className="font-mono font-bold">$210.00</span>
                  </div>
                  <div className="flex justify-between text-red-700">
                    <span>DESCUENTO:</span>
                    <span className="font-mono font-bold">-$9.00</span>
                  </div>
                  <div className="flex justify-between">
                    <span>IVA:</span>
                    <span className="font-bold">INCLUIDO</span>
                  </div>
                  <div className="flex justify-between text-[11px] font-black text-gray-950 border-t border-dotted border-gray-400 pt-1 mt-1">
                    <span>TOTAL COMPRA:</span>
                    <span className="font-mono">$201.00</span>
                  </div>
                </div>

                {/* Payment values */}
                <div className="py-1 border-t border-dashed border-gray-300 text-[8px] text-gray-600 space-y-0.5">
                  <div className="flex justify-between">
                    <span>MÉTODO DE PAGO:</span>
                    <span className="font-bold uppercase">EFECTIVO</span>
                  </div>
                  <div className="flex justify-between">
                    <span>IMPORTE RECIBIDO:</span>
                    <span className="font-mono font-bold">$300.00</span>
                  </div>
                  <div className="flex justify-between">
                    <span>CAMBIO ENTREGADO:</span>
                    <span className="font-mono font-bold text-emerald-800">$99.00</span>
                  </div>
                </div>

                {/* Slashed Barcode pattern */}
                <div className="py-3 flex flex-col items-center justify-center space-y-1">
                  <div className="h-6 w-full max-w-[140px] bg-[repeating-linear-gradient(90deg,#111,#111_2px,transparent_2px,transparent_5px)] opacity-85"></div>
                  <span className="text-[6.5px] tracking-[4px] text-gray-500 font-bold">040218CE412345</span>
                </div>

                {/* Custom Greeting text */}
                <div className="text-center pt-1.5 border-t border-dashed border-gray-300 text-[8.5px] font-bold text-gray-950 uppercase leading-tight">
                  {ticketFooterMessage || '¡Gracias por su Compra! ¡Vuelva Pronto!'}
                </div>

                {/* Dotted Tear Look at bottom */}
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-[radial-gradient(#ddd_2px,transparent_2px)] bg-[length:6px_6px] opacity-70"></div>
              </div>
            </div>
          </div>
        )}

        {/* Existing Promotions List for editing/management */}
        {activeTab === 'promotions' && (
          <div className="mt-2.5 pt-2 border-t border-brand-dorado/20">
            <h4 className="text-[10px] font-black text-brand-vino uppercase tracking-widest mb-1.5 flex items-center gap-1.5">
              <Gift className="w-3.5 h-3.5 text-brand-dorado" /> Listado de Promociones Configuradas
            </h4>
            <div className="space-y-1">
              {promotions.map((promo) => (
                <div 
                  key={promo.id}
                  className="bg-white border border-brand-dorado/15 rounded-none p-2 flex items-center justify-between shadow-xs"
                >
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[8px] font-black uppercase tracking-widest px-1 py-0.2 bg-brand-crema text-brand-vino rounded-none">
                        {promo.type === 'seasonal' ? 'Temporada' : promo.type === 'bulk_discount' ? 'Mayoreo' : 'Combo'}
                      </span>
                      <span className="font-extrabold text-[11px] text-brand-oscuro">{promo.name}</span>
                    </div>
                    <p className="text-[10px] text-brand-gris mt-0.5">{promo.description}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onTogglePromotion(promo.id)}
                    className={`px-2 py-0.5 rounded-none text-[9px] font-black uppercase transition-all cursor-pointer ${
                      promo.isActive
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-300 shadow-xs'
                        : 'bg-red-50 text-red-700 border border-red-200'
                    }`}
                  >
                    {promo.isActive ? 'Activo' : 'Inactivo'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={confirmReset}
        title="Restaurar Base de Datos"
        message="¿Estás seguro de que deseas limpiar la base de datos local? Se borrará el catálogo y ventas de la sesión. Esta acción no se puede deshacer."
        variant="danger"
        confirmLabel="Restaurar"
        onConfirm={onResetDatabase}
        onCancel={() => setConfirmReset(false)}
      />
    </div>
  );
}
