import React, { useState } from 'react';
import { Package, Tag, AlertTriangle, Database, X, PlusCircle, Search, Percent, Trash2 } from 'lucide-react';
import { Product, Promotion } from '../types';
import { CATEGORIES } from '../data/mockData';
import ConfirmDialog from './ConfirmDialog';

interface InventarioViewProps {
  products: Product[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
  promotions: Promotion[];
  setPromotions: React.Dispatch<React.SetStateAction<Promotion[]>>;
  strictMode: boolean;
  showError: (msg: string) => void;
  inventoryFilter: 'all' | 'low' | 'empty';
  setInventoryFilter: (filter: 'all' | 'low' | 'empty') => void;
  inventoryCategoryFilter: string;
  setInventoryCategoryFilter: (category: string) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  showRegisterForm: boolean;
  setShowRegisterForm: (show: boolean) => void;
  showPromoRegisterForm: boolean;
  setShowPromoRegisterForm: (show: boolean) => void;
  handleTogglePromo: (id: string) => void;
  inventorySubView: 'stock' | 'promotions';
  setInventorySubView: (subView: 'stock' | 'promotions') => void;
}

export default function InventarioView({
  products,
  setProducts,
  promotions,
  setPromotions,
  strictMode,
  showError,
  inventoryFilter,
  setInventoryFilter,
  inventoryCategoryFilter,
  setInventoryCategoryFilter,
  searchQuery,
  setSearchQuery,
  showRegisterForm,
  setShowRegisterForm,
  showPromoRegisterForm,
  setShowPromoRegisterForm,
  handleTogglePromo,
  inventorySubView,
  setInventorySubView
}: InventarioViewProps) {
  const [confirmDeletePromo, setConfirmDeletePromo] = useState<{ open: boolean; promoId: string | null; promoName: string }>({
    open: false, promoId: null, promoName: ''
  });
  
  const filteredProductsByCategory = products.filter(p => 
    inventoryCategoryFilter === 'all' || p.category.toLowerCase() === inventoryCategoryFilter.toLowerCase()
  );

  const criticalStockProducts = products.filter(p => p.stockPiece < 5);

  return (
    <div className="space-y-3">
      {/* Selector de Sub-Vista en Inventario (Stock vs Promociones) */}
      <div className="flex border border-brand-dorado/20 bg-white p-1 gap-1 shadow-sm">
        <button
          type="button"
          onClick={() => setInventorySubView('stock')}
          className={`flex-1 py-2 text-center text-[11px] font-black uppercase tracking-widest transition-all rounded-none cursor-pointer flex items-center justify-center gap-1.5 ${
            inventorySubView === 'stock'
              ? 'bg-brand-vino text-brand-dorado shadow'
              : 'text-brand-oscuro hover:bg-brand-crema/45'
          }`}
        >
          <Package className="w-4 h-4" />
          Control de Stock e Inventario
        </button>
        <button
          type="button"
          onClick={() => setInventorySubView('promotions')}
          className={`flex-1 py-2 text-center text-[11px] font-black uppercase tracking-widest transition-all rounded-none cursor-pointer flex items-center justify-center gap-1.5 ${
            inventorySubView === 'promotions'
              ? 'bg-brand-vino text-brand-dorado shadow'
              : 'text-brand-oscuro hover:bg-brand-crema/45'
          }`}
        >
          <Tag className="w-4 h-4" />
          Promociones y Descuentos Activos (% OFF)
        </button>
      </div>

      {inventorySubView === 'stock' ? (
        <div className="space-y-2 animate-in fade-in duration-200">
          {/* Alerta de Stock Muy Bajo / Crítico (< 5 unidades) */}
          {criticalStockProducts.length > 0 && (
            <div className="bg-red-50 border border-red-500/30 p-2.5 flex items-center justify-between gap-3 shadow-xs rounded-none animate-in fade-in duration-200">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-red-600 animate-bounce shrink-0" />
                <div>
                  <span className="block text-[10px] font-black uppercase tracking-wider text-red-800">
                    ¡Alerta de Inventario Crítico (Menos de 5 Unidades)!
                  </span>
                  <span className="text-[9px] block text-red-700 font-medium">
                    Se recomienda reabastecer de inmediato: {' '}
                    <span className="font-extrabold">
                      {criticalStockProducts.map(p => `${p.name} (${p.stockPiece} pzas)`).join(', ')}
                    </span>
                  </span>
                </div>
              </div>
              <span className="font-mono font-black text-[9px] px-2 py-0.5 bg-red-600 text-white animate-pulse rounded-none uppercase shrink-0 tracking-wider">
                {criticalStockProducts.length} Críticos
              </span>
            </div>
          )}

          {/* Resumen de Inventario Banners */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => setInventoryFilter('all')}
              className={`text-left p-2.5 rounded-none border transition-all cursor-pointer flex items-center justify-between shadow-xs ${
                inventoryFilter === 'all'
                  ? 'bg-brand-vino border-brand-vino text-white'
                  : 'bg-white border-brand-dorado/20 hover:bg-brand-crema/10 text-brand-oscuro'
              }`}
            >
              <div className="flex items-center gap-2">
                <Database className={`w-4 h-4 ${inventoryFilter === 'all' ? 'text-brand-dorado' : 'text-brand-vino'}`} />
                <div>
                  <span className={`block text-[10px] font-black uppercase tracking-wider ${inventoryFilter === 'all' ? 'text-brand-crema' : 'text-brand-gris'}`}>
                    Total de Productos
                  </span>
                  <span className="text-[9px] block">Mostrar todo el catálogo</span>
                </div>
              </div>
              <span className={`font-mono font-black text-xs px-2 py-0.5 rounded-none ${inventoryFilter === 'all' ? 'bg-white/20 text-white' : 'bg-brand-crema text-brand-vino border border-brand-dorado/25'}`}>
                {filteredProductsByCategory.length}
              </span>
            </button>
            
            <button
              type="button"
              onClick={() => setInventoryFilter('low')}
              className={`text-left p-2.5 rounded-none border transition-all cursor-pointer flex items-center justify-between shadow-xs ${
                inventoryFilter === 'low'
                  ? 'bg-[#ff3b30] border-[#ff3b30] text-white'
                  : 'bg-white border-brand-dorado/20 hover:bg-brand-crema/10 text-brand-oscuro'
              }`}
            >
              <div className="flex items-center gap-2">
                <Package className={`w-4 h-4 ${inventoryFilter === 'low' ? 'text-white' : 'text-orange-600 animate-pulse'}`} />
                <div>
                  <span className={`block text-[10px] font-black uppercase tracking-wider ${inventoryFilter === 'low' ? 'text-white' : 'text-brand-gris'}`}>
                    Bajo Stock (&lt; 10)
                  </span>
                  <span className="text-[9px] block">Productos por agotarse</span>
                </div>
              </div>
              <span className={`font-mono font-black text-xs px-2 py-0.5 rounded-none ${inventoryFilter === 'low' ? 'bg-white/20 text-white' : 'bg-orange-50 text-orange-600 border border-orange-200'}`}>
                {filteredProductsByCategory.filter(p => p.stockPiece > 0 && p.stockPiece < 10).length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setInventoryFilter('empty')}
              className={`text-left p-2.5 rounded-none border transition-all cursor-pointer flex items-center justify-between shadow-xs ${
                inventoryFilter === 'empty'
                  ? 'bg-red-800 border-red-800 text-white'
                  : 'bg-white border-brand-dorado/20 hover:bg-brand-crema/10 text-brand-oscuro'
              }`}
            >
              <div className="flex items-center gap-2">
                <X className={`w-4 h-4 ${inventoryFilter === 'empty' ? 'text-brand-dorado' : 'text-red-600'}`} />
                <div>
                  <span className={`block text-[10px] font-black uppercase tracking-wider ${inventoryFilter === 'empty' ? 'text-white' : 'text-brand-gris'}`}>
                    Productos Agotados
                  </span>
                  <span className="text-[9px] block">Sin inventario disponible</span>
                </div>
              </div>
              <span className={`font-mono font-black text-xs px-2 py-0.5 rounded-none ${inventoryFilter === 'empty' ? 'bg-white/20 text-white' : 'bg-red-50 text-red-600 border border-red-200'}`}>
                {filteredProductsByCategory.filter(p => p.stockPiece === 0).length}
              </span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-2">
            
            {/* Form column: 4 cols */}
            {showRegisterForm && !strictMode && (
              <div className="lg:col-span-4 space-y-2">
                <div className="bg-white p-2.5 rounded-none border border-brand-dorado/20 shadow-xs animate-in slide-in-from-left-5 duration-200">
                  <div className="flex items-center justify-between gap-1.5 mb-2 border-b border-brand-crema pb-1.5">
                    <div className="flex items-center gap-1.5">
                      <PlusCircle className="w-4 h-4 text-brand-vino" />
                      <h3 className="font-display font-extrabold text-[11px] uppercase text-brand-oscuro tracking-wide">
                        Registrar Nuevo Producto
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowRegisterForm(false)}
                      className="text-brand-gris hover:text-brand-vino transition-colors cursor-pointer"
                      title="Ocultar Formulario"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const formData = new FormData(e.currentTarget);
                      const code = formData.get('pCode') as string;
                      const name = formData.get('pName') as string;
                      const category = formData.get('pCategory') as string;
                      const pPiece = parseFloat(formData.get('pPricePiece') as string) || 0;
                      const pBox = parseFloat(formData.get('pPriceBox') as string) || 0;
                      const boxQty = parseInt(formData.get('pBoxQty') as string) || 12;
                      const stockP = parseInt(formData.get('pStockPiece') as string) || 0;

                      if (!name || !code) {
                        showError("El código y nombre son obligatorios.");
                        return;
                      }

                      const newProd: Product = {
                        id: `prod-${Date.now()}`,
                        code: code.toUpperCase().trim(),
                        name: name.toUpperCase().trim(),
                        category,
                        pricePiece: pPiece,
                        priceBox: pBox,
                        boxQuantity: boxQty,
                        stockPiece: stockP,
                        stockBox: Math.floor(stockP / boxQty),
                        colorTheme: CATEGORIES.find(c => c.id === category)?.color || '#1f1939'
                      };

                      setProducts(prev => [newProd, ...prev]);
                      e.currentTarget.reset();
                      showError(`¡Producto "${newProd.name}" registrado con éxito!`);
                    }}
                    className="space-y-2 text-[11px]"
                  >
                    <div>
                      <label className="block text-[8px] font-black uppercase text-brand-vino mb-0.5 font-sans">Código / Clave (Único)</label>
                      <input required name="pCode" type="text" placeholder="Ej: V-005" className="w-full px-2 py-1 bg-brand-crema/40 border border-brand-dorado/20 rounded-none focus:ring-1 focus:ring-brand-vino outline-none font-bold font-mono uppercase" />
                    </div>
                    <div>
                      <label className="block text-[8px] font-black uppercase text-brand-vino mb-0.5 font-sans">Nombre del Producto</label>
                      <input required name="pName" type="text" placeholder="Ej: MERMELADA DE FRESA" className="w-full px-2 py-1 bg-brand-crema/40 border border-brand-dorado/20 rounded-none focus:ring-1 focus:ring-brand-vino outline-none font-bold uppercase" />
                    </div>
                    <div>
                      <label className="block text-[8px] font-black uppercase text-brand-vino mb-0.5 font-sans">Categoría del Producto</label>
                      <select name="pCategory" className="w-full px-2 py-1 bg-brand-crema/40 border border-brand-dorado/20 rounded-none focus:ring-1 focus:ring-brand-vino outline-none font-bold uppercase">
                        {CATEGORIES.filter(c => c.id !== 'all').map(c => (
                          <option key={c.id} value={c.id}>{c.name.toUpperCase()}</option>
                        ))}
                      </select>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      <div>
                        <label className="block text-[8px] font-black uppercase text-brand-vino mb-0.5 font-sans">Precio Pieza ($)</label>
                        <input required name="pPricePiece" type="number" placeholder="Ej: 45" className="w-full px-2 py-1 bg-brand-crema/40 border border-brand-dorado/20 rounded-none focus:ring-1 focus:ring-brand-vino outline-none font-bold font-mono" />
                      </div>
                      <div>
                        <label className="block text-[8px] font-black uppercase text-brand-vino mb-0.5 font-sans">Precio Caja ($)</label>
                        <input required name="pPriceBox" type="number" placeholder="Ej: 480" className="w-full px-2 py-1 bg-brand-crema/40 border border-brand-dorado/20 rounded-none focus:ring-1 focus:ring-brand-vino outline-none font-bold font-mono" />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      <div>
                        <label className="block text-[8px] font-black uppercase text-brand-vino mb-0.5 font-sans">Piezas por Caja</label>
                        <input required name="pBoxQty" type="number" defaultValue="12" className="w-full px-2 py-1 bg-brand-crema/40 border border-brand-dorado/20 rounded-none focus:ring-1 focus:ring-brand-vino outline-none font-bold font-mono" />
                      </div>
                      <div>
                        <label className="block text-[8px] font-black uppercase text-brand-vino mb-0.5 font-sans">Stock Inicial (Pzas)</label>
                        <input required name="pStockPiece" type="number" placeholder="Ej: 60" className="w-full px-2 py-1 bg-brand-crema/40 border border-brand-dorado/20 rounded-none focus:ring-1 focus:ring-brand-vino outline-none font-bold font-mono" />
                      </div>
                    </div>
                    <button type="submit" className="w-full py-1.5 px-2 bg-brand-vino hover:bg-brand-vino-vivo text-brand-dorado rounded-none font-black uppercase tracking-wider text-[9px] transition-all cursor-pointer shadow border-b-2 border-brand-vino/50">
                      Registrar Producto
                    </button>
                  </form>
                </div>
              </div>
            )}

            {/* Catalog & Stock Editor column: 8 or 12 cols */}
            <div className={`${(showRegisterForm && !strictMode) ? 'lg:col-span-8' : 'lg:col-span-12'} space-y-2 transition-all duration-300`}>
              <div className="bg-white p-2.5 rounded-none border border-brand-dorado/20 shadow-xs space-y-2">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <Database className="w-4 h-4 text-brand-vino" />
                    <h3 className="font-display font-extrabold text-[11px] uppercase text-brand-oscuro tracking-wide">
                      Control de Stock Táctil {inventoryFilter !== 'all' && <span className="text-brand-vino-vivo font-black">({inventoryFilter === 'low' ? 'Filtrado: Bajo Stock' : 'Filtrado: Agotados'})</span>}
                    </h3>
                    {!showRegisterForm && !strictMode && (
                      <button
                        type="button"
                        onClick={() => setShowRegisterForm(true)}
                        className="ml-2 px-2 py-0.5 bg-brand-vino hover:bg-brand-vino-vivo text-brand-crema hover:text-white border border-brand-vino font-black text-[9px] uppercase tracking-wider rounded-none flex items-center gap-1 transition-all cursor-pointer"
                      >
                        <PlusCircle className="w-3 h-3" />
                        <span>Registrar Producto</span>
                      </button>
                    )}
                    {strictMode && (
                      <span className="ml-2 bg-brand-crema border border-brand-dorado text-brand-vino font-extrabold text-[8px] uppercase tracking-wider px-2.5 py-1 rounded-none shadow-xs">
                        MODO VISTA: El control de stock está bloqueado para cajeros
                      </span>
                    )}
                  </div>
                  
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-1.5 w-full sm:w-auto">
                    {/* Selector de Categoría para Inventario */}
                    <div className="relative w-full sm:w-44">
                      <select
                        value={inventoryCategoryFilter}
                        onChange={(e) => setInventoryCategoryFilter(e.target.value)}
                        className="w-full px-2 py-1 bg-brand-crema/40 border border-brand-dorado/20 rounded-none text-[10px] focus:ring-1 focus:ring-brand-vino outline-none font-black uppercase text-brand-vino cursor-pointer"
                      >
                        <option value="all">📁 TODAS LAS CATEGORÍAS</option>
                        {CATEGORIES.filter(c => c.id !== 'all').map(c => (
                          <option key={c.id} value={c.id}>
                            {c.name.toUpperCase()}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Rapid Search */}
                    <div className="relative w-full sm:w-48">
                      <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3 h-3 text-brand-gris" />
                      <input
                        type="text"
                        placeholder="Buscar producto o código..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-7 pr-2 py-1 bg-brand-crema/40 border border-brand-dorado/20 rounded-none text-[11px] focus:ring-1 focus:ring-brand-vino outline-none font-medium"
                      />
                    </div>
                  </div>
                </div>

                <div className="overflow-auto max-h-[calc(100vh-270px)] rounded-none border border-brand-crema">
                  <table className="w-full text-left border-collapse text-[11px]">
                    <thead>
                      <tr className="bg-brand-crema/60 text-brand-vino font-black uppercase tracking-wider border-b border-brand-dorado/20">
                        <th className="p-1.5 border-r border-[#c5a880]/20">Código</th>
                        <th className="p-1.5 border-r border-[#c5a880]/20">Producto</th>
                        <th className="p-1.5 border-r border-[#c5a880]/20">Categoría</th>
                        <th className="p-1.5 text-center border-r border-[#c5a880]/20">Pieza ($)</th>
                        <th className="p-1.5 text-center border-r border-[#c5a880]/20">Caja ($)</th>
                        <th className="p-1.5 text-center border-r border-[#c5a880]/20">Existencias (Pzas)</th>
                        <th className="p-1.5 text-center">Stock Caja</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-brand-crema/30 font-medium">
                      {filteredProductsByCategory
                        .filter(prod => {
                          const matchesSearch = prod.name.toLowerCase().includes(searchQuery.toLowerCase()) || prod.code.toLowerCase().includes(searchQuery.toLowerCase());
                          if (!matchesSearch) return false;

                          if (inventoryFilter === 'low') {
                            return prod.stockPiece > 0 && prod.stockPiece < 10;
                          }
                          if (inventoryFilter === 'empty') {
                            return prod.stockPiece <= 0;
                          }
                          return true;
                        })
                        .map((prod) => {
                          const isAgotado = prod.stockPiece <= 0;
                          const isBajoStock = prod.stockPiece > 0 && prod.stockPiece < 10;

                          const rowBgClass = isAgotado 
                            ? 'bg-red-700 hover:bg-red-800 text-white border-b border-red-800' 
                            : isBajoStock 
                            ? 'bg-[#ff3b30] hover:bg-[#e0342a] text-white border-b border-[#e0342a]' 
                            : 'hover:bg-brand-crema/20 text-brand-oscuro border-b border-brand-crema/30';

                          const dividerClass = isAgotado || isBajoStock
                            ? 'border-r border-white/15'
                            : 'border-r border-[#c5a880]/15';

                          return (
                            <tr key={prod.id} className={`${rowBgClass} transition-colors`}>
                              <td className={`p-1.5 font-mono font-black ${isAgotado || isBajoStock ? 'text-brand-dorado' : 'text-brand-gris'} ${dividerClass}`}>
                                {prod.code}
                              </td>
                              <td className={`p-1.5 font-bold ${dividerClass}`}>
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  {prod.stockPiece < 5 && (
                                    <AlertTriangle 
                                      className={`w-3.5 h-3.5 ${isAgotado || isBajoStock ? 'text-white' : 'text-red-600'} shrink-0 animate-pulse`} 
                                      title="¡Stock crítico! Menos de 5 unidades" 
                                    />
                                  )}
                                  <span>{prod.name}</span>
                                  {isAgotado && (
                                    <span className="bg-white/20 text-brand-dorado border border-white/25 font-black uppercase text-[7px] px-1 py-0.2 rounded-none tracking-widest animate-pulse">
                                      AGOTADO
                                    </span>
                                  )}
                                  {isBajoStock && (
                                    <span className="bg-white/20 text-white font-black uppercase text-[7px] px-1 py-0.2 rounded-none tracking-widest">
                                      CRÍTICO
                                    </span>
                                  )}
                                </div>
                              </td>
                              <td className={`p-1.5 uppercase text-[9px] font-black ${isAgotado || isBajoStock ? 'text-white/80' : 'text-brand-gris'} ${dividerClass}`}>
                                {prod.category}
                              </td>
                              <td className={`p-1.5 text-center font-mono ${dividerClass}`}>${prod.pricePiece.toFixed(2)}</td>
                              <td className={`p-1.5 text-center font-mono ${dividerClass}`}>${prod.priceBox.toFixed(2)}</td>
                              <td className={`p-1.5 text-center ${dividerClass}`}>
                                {strictMode ? (
                                  <span className="font-mono font-bold text-[11px]">{prod.stockPiece}</span>
                                ) : (
                                  <div className="flex items-center justify-center gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setProducts(prev => prev.map(p => {
                                          if (p.id === prod.id) {
                                            const newStock = Math.max(0, p.stockPiece - 1);
                                            return { ...p, stockPiece: newStock, stockBox: Math.floor(newStock / p.boxQuantity) };
                                          }
                                          return p;
                                        }));
                                      }}
                                      className={`w-4.5 h-4.5 rounded-none flex items-center justify-center font-black text-[11px] cursor-pointer active:scale-90 transition-all ${
                                        isAgotado || isBajoStock 
                                          ? 'bg-white/20 text-white hover:bg-white/35' 
                                          : 'bg-brand-crema hover:bg-[#ff3b30] hover:text-white'
                                      }`}
                                    >
                                      -
                                    </button>
                                    <span className="font-mono font-bold w-5 text-center text-[11px]">{prod.stockPiece}</span>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setProducts(prev => prev.map(p => {
                                          if (p.id === prod.id) {
                                            const newStock = p.stockPiece + 1;
                                            return { ...p, stockPiece: newStock, stockBox: Math.floor(newStock / p.boxQuantity) };
                                          }
                                          return p;
                                        }));
                                      }}
                                      className={`w-4.5 h-4.5 rounded-none flex items-center justify-center font-black text-[11px] cursor-pointer active:scale-90 transition-all ${
                                        isAgotado || isBajoStock 
                                          ? 'bg-white/20 text-white hover:bg-white/35' 
                                          : 'bg-brand-crema hover:bg-emerald-100 hover:text-emerald-600'
                                      }`}
                                    >
                                      +
                                    </button>
                                  </div>
                                )}
                              </td>
                              <td className={`p-1.5 text-center font-mono font-bold ${isAgotado || isBajoStock ? 'text-white/85' : 'text-brand-gris'}`}>
                                {prod.stockBox} cjs
                              </td>
                            </tr>
                          );
                        })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

          </div>
        </div>
      ) : (
        /* SECCIÓN DE PROMOCIONES Y DESCUENTOS ACTIVOS */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-2 animate-in fade-in duration-200">
          {/* Formulario de registro de promociones en lado izquierdo */}
          {!strictMode && showPromoRegisterForm ? (
            <div className="lg:col-span-4 space-y-2 animate-in slide-in-from-left-5 duration-200">
              <div className="bg-white p-3 rounded-none border border-brand-dorado/20 shadow-xs">
                <div className="flex items-center justify-between gap-1.5 mb-2.5 border-b border-brand-crema pb-1.5">
                  <div className="flex items-center gap-1.5">
                    <Percent className="w-4 h-4 text-brand-vino" />
                    <h3 className="font-display font-extrabold text-[11px] uppercase text-brand-oscuro tracking-wide">
                      Registrar Nueva Promoción
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowPromoRegisterForm(false)}
                    className="text-brand-gris hover:text-brand-vino transition-colors cursor-pointer"
                    title="Ocultar Formulario"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const formData = new FormData(e.currentTarget);
                    const name = formData.get('promoName') as string;
                    const description = formData.get('promoDesc') as string;
                    const type = formData.get('promoType') as 'seasonal' | 'special_combo' | 'bulk_discount';
                    const discountPercentage = parseFloat(formData.get('promoDiscount') as string) || 0;
                    const targetType = formData.get('targetType') as 'category' | 'product';
                    const targetCategory = targetType === 'category' ? (formData.get('promoCategory') as string) : undefined;
                    const targetProductCode = targetType === 'product' ? (formData.get('promoProduct') as string) : undefined;
                    const colorOption = formData.get('promoColor') as string;

                    if (!name.trim() || !description.trim() || discountPercentage <= 0) {
                      showError("El nombre, descripción y descuento válido son requeridos.");
                      return;
                    }

                    const newPromo: Promotion = {
                      id: `promo-${Date.now()}`,
                      name: name.trim(),
                      description: description.trim(),
                      type,
                      discountPercentage,
                      targetCategory,
                      targetProductCode,
                      isActive: true,
                      bannerColor: colorOption
                    };

                    setPromotions(prev => [newPromo, ...prev]);
                    e.currentTarget.reset();
                    setShowPromoRegisterForm(false);
                    showError(`¡Promoción "${newPromo.name}" registrada con éxito!`);
                  }}
                  className="space-y-2 text-[11px]"
                >
                  <div>
                    <label className="block text-[8px] font-black uppercase text-brand-vino mb-0.5">Nombre de la Promoción</label>
                    <input required name="promoName" type="text" placeholder="Ej: Especial de Verano Salsas" className="w-full px-2 py-1 bg-brand-crema/40 border border-brand-dorado/20 rounded-none focus:ring-1 focus:ring-brand-vino outline-none font-bold uppercase" />
                  </div>

                  <div>
                    <label className="block text-[8px] font-black uppercase text-brand-vino mb-0.5">Descripción de la Oferta</label>
                    <textarea required name="promoDesc" rows={2} placeholder="Ej: 10% de descuento automático en todas las salsas por pieza." className="w-full px-2 py-1 bg-brand-crema/40 border border-brand-dorado/20 rounded-none focus:ring-1 focus:ring-brand-vino outline-none font-medium text-[10px]" />
                  </div>

                  <div className="grid grid-cols-2 gap-1.5">
                    <div>
                      <label className="block text-[8px] font-black uppercase text-brand-vino mb-0.5">Tipo de Regla</label>
                      <select name="promoType" className="w-full px-1.5 py-1 bg-brand-crema/40 border border-brand-dorado/20 rounded-none text-[10px] focus:ring-1 focus:ring-brand-vino outline-none font-bold uppercase cursor-pointer">
                        <option value="seasonal">🍁 Temporada</option>
                        <option value="bulk_discount">📦 Al Mayoreo</option>
                        <option value="special_combo">🍷 Combo Especial</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[8px] font-black uppercase text-brand-vino mb-0.5">Descuento (% OFF)</label>
                      <input required name="promoDiscount" type="number" min="1" max="99" defaultValue="10" className="w-full px-2 py-1 bg-brand-crema/40 border border-brand-dorado/20 rounded-none focus:ring-1 focus:ring-brand-vino outline-none font-bold font-mono" />
                    </div>
                  </div>

                  {/* Target Selectors */}
                  <div className="space-y-2 border-t border-b border-brand-crema py-2">
                    <div>
                      <label className="block text-[8px] font-black uppercase text-brand-vino mb-0.5">Aplicar Descuento Por:</label>
                      <select 
                        name="targetType" 
                        defaultValue="category"
                        className="w-full px-1.5 py-1 bg-brand-crema/40 border border-brand-dorado/20 rounded-none text-[10px] focus:ring-1 focus:ring-brand-vino outline-none font-bold uppercase cursor-pointer"
                        onChange={(e) => {
                          const val = e.target.value;
                          const catDiv = document.getElementById('target-category-wrapper');
                          const prodDiv = document.getElementById('target-product-wrapper');
                          if (val === 'category') {
                            catDiv?.classList.remove('hidden');
                            prodDiv?.classList.add('hidden');
                          } else {
                            catDiv?.classList.add('hidden');
                            prodDiv?.classList.remove('hidden');
                          }
                        }}
                      >
                        <option value="category">Categoría Completa</option>
                        <option value="product">Licor Específico (Código)</option>
                      </select>
                    </div>

                    <div id="target-category-wrapper">
                      <label className="block text-[8px] font-black uppercase text-brand-vino mb-0.5">Seleccionar Categoría Objetivo</label>
                      <select name="promoCategory" className="w-full px-1.5 py-1 bg-brand-crema/40 border border-brand-dorado/20 rounded-none text-[10px] focus:ring-1 focus:ring-brand-vino outline-none font-bold uppercase cursor-pointer">
                        {CATEGORIES.filter(c => c.id !== 'all').map(c => (
                          <option key={c.id} value={c.id}>{c.name.toUpperCase()}</option>
                        ))}
                      </select>
                    </div>

                    <div id="target-product-wrapper" className="hidden">
                      <label className="block text-[8px] font-black uppercase text-brand-vino mb-0.5">Escribe Código del Licor Objetivo</label>
                      <input name="promoProduct" type="text" placeholder="Ej. V-001" className="w-full px-2 py-1 bg-brand-crema/40 border border-brand-dorado/20 rounded-none focus:ring-1 focus:ring-brand-vino outline-none font-mono font-bold uppercase" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[8px] font-black uppercase text-brand-vino mb-0.5">Color Temático de Tarjeta</label>
                    <select name="promoColor" className="w-full px-1.5 py-1 bg-brand-crema/40 border border-brand-dorado/20 rounded-none text-[10px] focus:ring-1 focus:ring-brand-vino outline-none font-bold uppercase cursor-pointer">
                      <option value="#831f16">🍷 Rojo Vino Delicia</option>
                      <option value="#1f92cc">💙 Azul Sidra</option>
                      <option value="#e2c996">💛 Dorado Crema</option>
                      <option value="#1ebd94">💚 Esmeralda Mayoreo</option>
                      <option value="#8c65d3">💜 Púrpura Especial</option>
                    </select>
                  </div>

                  <button type="submit" className="w-full py-1.5 px-2 bg-brand-vino hover:bg-brand-vino-vivo text-brand-dorado rounded-none font-black uppercase tracking-wider text-[9px] transition-all cursor-pointer shadow border-b-2 border-brand-vino/50">
                    Guardar Nueva Promoción
                  </button>
                </form>
              </div>
            </div>
          ) : null}

          {/* Tarjetas de Promociones a la derecha */}
          <div className={`${(!strictMode && showPromoRegisterForm) ? 'lg:col-span-8' : 'lg:col-span-12'} space-y-2`}>
            <div className="bg-white p-2.5 rounded-none border border-brand-dorado/20 shadow-xs space-y-2.5">
              <div className="flex items-center justify-between gap-1.5 border-b border-brand-crema pb-2">
                <div className="flex items-center gap-1.5">
                  <Percent className="w-4 h-4 text-brand-vino" />
                  <h3 className="font-display font-extrabold text-[11px] uppercase text-brand-oscuro tracking-wide">
                    Reglas de Promociones Activas en Caja
                  </h3>
                  {!showPromoRegisterForm && !strictMode && (
                    <button
                      type="button"
                      onClick={() => setShowPromoRegisterForm(true)}
                      className="ml-2 px-2 py-0.5 bg-brand-vino hover:bg-brand-vino-vivo text-brand-crema hover:text-white border border-brand-vino font-black text-[9px] uppercase tracking-wider rounded-none flex items-center gap-1 transition-all cursor-pointer"
                    >
                      <PlusCircle className="w-3 h-3" />
                      <span>Crear Descuento</span>
                    </button>
                  )}
                </div>
                {strictMode && (
                  <span className="bg-brand-crema border border-brand-dorado text-brand-vino font-extrabold text-[8px] uppercase tracking-wider px-2 py-0.5 rounded-none">
                    Restringido: Solo Lectura
                  </span>
                )}
              </div>

              {promotions.length === 0 ? (
                <div className="text-center py-8 text-brand-gris font-medium bg-brand-crema/10 border border-dashed border-brand-dorado/15">
                  No hay promociones configuradas actualmente.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2">
                  {promotions.map((promo) => {
                    const typeLabel = promo.type === 'seasonal' 
                      ? '🍁 Oferta de Temporada' 
                      : promo.type === 'bulk_discount'
                      ? '📦 Mayoreo Caja'
                      : '🍷 Combo Especial';

                    const targetLabel = promo.targetProductCode 
                      ? `Licor: ${promo.targetProductCode}`
                      : `Categoría: ${promo.targetCategory}`;

                    return (
                      <div 
                        key={promo.id} 
                        className="bg-white border border-brand-dorado/15 rounded-none p-3 shadow-xs hover:border-brand-dorado/35 transition-colors flex flex-col justify-between"
                      >
                        <div>
                          <div className="flex justify-between items-start gap-2">
                            {/* Switch de activación */}
                            <button
                              type="button"
                              onClick={() => {
                                if (strictMode) {
                                  showError("Solo lectura: No puedes activar/desactivar promociones.");
                                  return;
                                }
                                handleTogglePromo(promo.id);
                              }}
                              className={`px-1.5 py-0.5 text-[8px] font-black uppercase rounded-none tracking-widest cursor-pointer transition-all border ${
                                promo.isActive 
                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-300' 
                                  : 'bg-red-50 text-red-600 border-red-300'
                              }`}
                            >
                              {promo.isActive ? '● Activa' : '○ Apagada'}
                            </button>

                            <span 
                              style={{ backgroundColor: promo.bannerColor || '#831f16' }}
                              className="text-white font-mono text-[9px] font-black px-2 py-0.5 rounded-none shrink-0"
                            >
                              {promo.discountPercentage}% OFF
                            </span>
                          </div>

                          {/* Refined Typography for Title */}
                          <h4 className="font-display font-bold text-[12.5px] uppercase text-brand-oscuro tracking-wide leading-tight mt-1">
                            {promo.name}
                          </h4>
                          <p className="text-[10px] text-brand-gris mt-1.5 leading-relaxed font-sans font-medium">
                            {promo.description}
                          </p>

                          {/* Elegant Tags */}
                          <div className="mt-3.5 flex flex-wrap gap-1.5 pt-2 border-t border-brand-crema/30">
                            <span className="bg-brand-crema/35 text-brand-vino border border-brand-dorado/20 font-mono text-[7.5px] font-bold px-2 py-0.5 uppercase tracking-wider">
                              {targetLabel}
                            </span>
                            <span className="bg-brand-crema/35 text-brand-cafe border border-brand-dorado/20 font-sans text-[7.5px] font-extrabold px-2 py-0.5 uppercase tracking-wider">
                              {typeLabel}
                            </span>
                          </div>
                        </div>

                        {!strictMode && (
                          <div className="mt-4 pt-2 border-t border-brand-crema/20 flex justify-end">
                            <button
                              type="button"
                              onClick={() => setConfirmDeletePromo({ open: true, promoId: promo.id, promoName: promo.name })}
                              className="text-brand-gris/60 hover:text-brand-vino flex items-center gap-1 font-bold text-[8px] uppercase tracking-wider cursor-pointer transition-colors"
                            >
                              <Trash2 className="w-2.5 h-2.5" />
                              Eliminar
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={confirmDeletePromo.open}
        title="Eliminar Promoción"
        message={`¿Estás seguro de eliminar la promoción "${confirmDeletePromo.promoName}"? Esta acción no se puede deshacer.`}
        variant="danger"
        confirmLabel="Eliminar"
        onConfirm={() => {
          if (confirmDeletePromo.promoId) {
            setPromotions(prev => prev.filter(p => p.id !== confirmDeletePromo.promoId));
            showError("Promoción eliminada correctamente.");
          }
        }}
        onCancel={() => setConfirmDeletePromo({ open: false, promoId: null, promoName: '' })}
      />
    </div>
  );
}
