import React from 'react';
import { Lock, TrendingUp, Coins, PiggyBank, Calculator, Percent, BarChart2, FolderHeart, ArrowLeft } from 'lucide-react';
import { SaleRecord, Product } from '../types';
import { CATEGORIES } from '../data/mockData';
import SalesHistory from './SalesHistory';

interface ReportesViewProps {
  sales: SaleRecord[];
  setSales: React.Dispatch<React.SetStateAction<SaleRecord[]>>;
  products: Product[];
  strictMode: boolean;
  setActiveView: (view: 'dashboard' | 'venta' | 'reportes' | 'inventario' | 'clientes' | 'configuracion' | 'pendientes') => void;
  showError: (msg: string) => void;
  hoveredSaleIndex: number | null;
  setHoveredSaleIndex: (idx: number | null) => void;
}

export default function ReportesView({
  sales,
  setSales,
  products,
  strictMode,
  setActiveView,
  showError,
  hoveredSaleIndex,
  setHoveredSaleIndex
}: ReportesViewProps) {
  
  // 1. Helper to calculate estimated profit for a single sale
  const getSaleEstimatedProfit = (sale: SaleRecord) => {
    let estimatedCost = 0;
    for (const item of sale.items) {
      const matchedProd = products.find(p => p.code === item.code);
      const category = matchedProd ? matchedProd.category : 'otros';
      
      let costPercentage = 0.65; // standard cost is 65% (35% profit margin)
      switch (category.toLowerCase()) {
        case 'vinos': costPercentage = 0.65; break;
        case 'licores': costPercentage = 0.60; break;
        case 'rompopes': costPercentage = 0.70; break;
        case 'sidras': costPercentage = 0.68; break;
        case 'cremas': costPercentage = 0.65; break;
        case 'mermeladas': costPercentage = 0.55; break;
        case 'salsas': costPercentage = 0.60; break;
        default: costPercentage = 0.70; break;
      }
      const itemSubtotalBeforeDiscount = (item.quantityPiece * item.pricePieceAtSale) + (item.quantityBox * item.priceBoxAtSale);
      estimatedCost += itemSubtotalBeforeDiscount * costPercentage;
    }
    if (sale.subtotal > 0 && sale.discountTotal > 0) {
      const discountRatio = sale.total / sale.subtotal;
      estimatedCost = estimatedCost * discountRatio;
    }
    return Math.max(0, sale.total - estimatedCost);
  };

  // 2. Metrics aggregates
  const totalSales = sales.reduce((sum, s) => sum + s.total, 0);
  const totalProfit = sales.reduce((sum, s) => sum + getSaleEstimatedProfit(s), 0);
  const averageMargin = totalSales > 0 ? (totalProfit / totalSales) * 100 : 0;
  const totalDiscounts = sales.reduce((sum, s) => sum + s.discountTotal, 0);
  const ticketPromedio = sales.length > 0 ? totalSales / sales.length : 0;

  // 3. Category Sales breakdown
  const categorySales: Record<string, number> = {};
  sales.forEach(sale => {
    sale.items.forEach(item => {
      const matchedProd = products.find(p => p.code === item.code);
      const cat = matchedProd ? matchedProd.category : 'otros';
      categorySales[cat] = (categorySales[cat] || 0) + item.subtotal;
    });
  });

  const sortedCategories = Object.entries(categorySales)
    .map(([cat, total]) => {
      const catObj = CATEGORIES.find(c => c.id === cat);
      return {
        id: cat,
        name: catObj ? catObj.name : cat.toUpperCase(),
        color: catObj ? catObj.color : '#831f16',
        total
      };
    })
    .sort((a, b) => b.total - a.total);

  // 4. Payment method breakdown
  const payments = sales.reduce((acc, sale) => {
    const pm = sale.paymentMethod || 'efectivo';
    acc[pm] = (acc[pm] || 0) + sale.total;
    return acc;
  }, {} as Record<string, number>);

  // 5. Chart data for last 10 sales
  const chartSales = [...sales].slice(-10);
  const maxChartValue = Math.max(...chartSales.map(s => s.total), 100);

  if (strictMode) {
    return (
      <div className="max-w-md mx-auto my-12 bg-white border border-brand-dorado/20 p-6 text-center space-y-4 shadow-md">
        <div className="w-16 h-16 bg-red-50 text-brand-vino rounded-full flex items-center justify-center mx-auto shadow-sm">
          <Lock className="w-8 h-8 text-brand-vino" />
        </div>
        <h3 className="font-display font-black text-sm uppercase tracking-wider text-brand-oscuro">Módulo Bloqueado</h3>
        <p className="text-xs text-brand-gris leading-relaxed">
          El acceso a los Reportes y Analíticas de ventas está restringido únicamente a administradores del sistema.
        </p>
        <button
          onClick={() => setActiveView('dashboard')}
          className="px-4 py-2 bg-brand-vino text-brand-dorado font-black text-xs uppercase hover:bg-brand-vino-vivo cursor-pointer transition rounded-none shadow border-b-2 border-brand-vino/50"
        >
          Volver al Menú Principal
        </button>
      </div>
    );
  }

  return (
    <div className="md:flex-grow md:flex md:flex-col md:overflow-hidden space-y-2 min-h-0">
      {/* TWO COLUMN WORKSPACE */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 md:flex-grow md:overflow-hidden items-stretch min-h-0">
        
        {/* LEFT COLUMN: ANALYTICS & CHARTS */}
        <div className="lg:col-span-7 flex flex-col space-y-2.5 md:overflow-y-auto pr-1 min-h-0 pb-1.5">
          
          {/* BENTO-GRID KPI CARDS */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 shrink-0">
            {/* KPI 1: Ventas Totales */}
            <div className="bg-white p-3 border border-brand-dorado/15 shadow-sm relative overflow-hidden">
              <span className="text-[8px] font-black uppercase text-brand-gris tracking-wider block">Ingresos Totales</span>
              <p className="text-base font-extrabold font-mono text-brand-vino mt-1">
                ${totalSales.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </p>
              <div className="text-[8px] text-brand-gris mt-1 font-mono flex items-center gap-0.5">
                <TrendingUp className="w-2.5 h-2.5 text-emerald-600" />
                <span>Bruto Acumulado</span>
              </div>
              <Coins className="absolute right-2 bottom-2 w-7 h-7 text-brand-dorado opacity-10 pointer-events-none" />
            </div>

            {/* KPI 2: Ganancia Estimada */}
            <div className="bg-white p-3 border border-brand-dorado/15 shadow-sm relative overflow-hidden">
              <span className="text-[8px] font-black uppercase text-brand-gris tracking-wider block text-emerald-700">Ganancia Neta Est.</span>
              <p className="text-base font-extrabold font-mono text-emerald-600 mt-1">
                ${totalProfit.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </p>
              <div className="text-[8px] text-brand-gris mt-1 font-mono">
                Margen: <strong className="text-emerald-700 font-bold">{averageMargin.toFixed(1)}%</strong>
              </div>
              <PiggyBank className="absolute right-2 bottom-2 w-7 h-7 text-emerald-600 opacity-10 pointer-events-none" />
            </div>

            {/* KPI 3: Ticket Promedio */}
            <div className="bg-white p-3 border border-brand-dorado/15 shadow-sm relative overflow-hidden">
              <span className="text-[8px] font-black uppercase text-brand-gris tracking-wider block">Ticket Promedio</span>
              <p className="text-base font-extrabold font-mono text-brand-oscuro mt-1">
                ${ticketPromedio.toFixed(2)}
              </p>
              <div className="text-[8px] text-brand-gris mt-1 font-mono">
                En {sales.length} transacciones
              </div>
              <Calculator className="absolute right-2 bottom-2 w-7 h-7 text-brand-cafe opacity-10 pointer-events-none" />
            </div>

            {/* KPI 4: Ahorros Otorgados */}
            <div className="bg-white p-3 border border-brand-dorado/15 shadow-sm relative overflow-hidden">
              <span className="text-[8px] font-black uppercase text-brand-gris tracking-wider block text-brand-vino">Ahorros Clientes</span>
              <p className="text-base font-extrabold font-mono text-brand-vino-vivo mt-1">
                -${totalDiscounts.toFixed(2)}
              </p>
              <div className="text-[8px] text-brand-gris mt-1 font-mono">
                Promos de temporada
              </div>
              <Percent className="absolute right-2 bottom-2 w-7 h-7 text-brand-vino opacity-10 pointer-events-none" />
            </div>
          </div>

          {/* CHART CARD 1: SALES & PROFITS TREND (SVG CHART) */}
          <div className="bg-white p-3 border border-brand-dorado/15 shadow-sm flex flex-col shrink-0">
            <div className="flex justify-between items-center mb-2 shrink-0">
              <div>
                <h4 className="text-[10px] font-black uppercase text-brand-vino tracking-wider flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-brand-vino rounded-full animate-pulse"></span>
                  Tendencia de Ventas y Ganancias Niveladas
                </h4>
                <p className="text-[8px] text-brand-gris">Visualizando los últimos 10 tickets registrados secuencialmente</p>
              </div>
              {/* Legends */}
              <div className="flex items-center gap-2 text-[8px] font-bold">
                <div className="flex items-center gap-1">
                  <span className="w-2 h-2 bg-[#1ebd94] inline-block"></span>
                  <span>Venta Bruta</span>
                </div>
                <div className="flex items-center gap-1">
                  <span className="w-2 h-2 bg-brand-vino inline-block"></span>
                  <span>Ganancia Est.</span>
                </div>
              </div>
            </div>

            {chartSales.length === 0 ? (
              <div className="py-12 text-center text-brand-gris border border-dashed border-brand-crema">
                <BarChart2 className="w-8 h-8 mx-auto mb-1.5 text-brand-cafe opacity-25" />
                <span className="text-[10px] block font-bold">No hay transacciones suficientes para graficar</span>
                <span className="text-[9px] block text-brand-gris/75">Registra una venta en el módulo de caja primero</span>
              </div>
            ) : (
              <div className="relative">
                {/* Interactive SVG Chart */}
                <svg className="w-full h-36 overflow-visible" viewBox="0 0 500 150" preserveAspectRatio="none">
                  <defs>
                    {/* Gradients */}
                    <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#1ebd94" stopOpacity="0.2" />
                      <stop offset="100%" stopColor="#1ebd94" stopOpacity="0" />
                    </linearGradient>
                    <linearGradient id="profitGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#831f16" stopOpacity="0.2" />
                      <stop offset="100%" stopColor="#831f16" stopOpacity="0" />
                    </linearGradient>
                  </defs>

                  {/* Grid Lines */}
                  {[0.25, 0.5, 0.75, 1].map((pct, idx) => (
                    <line 
                      key={idx}
                      x1="35" 
                      y1={130 - pct * 100} 
                      x2="480" 
                      y2={130 - pct * 100} 
                      stroke="#e2c996" 
                      strokeOpacity="0.2" 
                      strokeDasharray="3 3"
                    />
                  ))}

                  {/* Axis Bottom Line */}
                  <line x1="35" y1="130" x2="480" y2="130" stroke="#831f16" strokeOpacity="0.25" strokeWidth="1" />

                  {(() => {
                    // Calculate Coordinates for Sales & Profits
                    const points = chartSales.map((sale, idx) => {
                      const x = 40 + (idx * (430 / Math.max(chartSales.length - 1, 1)));
                      const ySale = 130 - (sale.total / maxChartValue) * 100;
                      const yProfit = 130 - (getSaleEstimatedProfit(sale) / maxChartValue) * 100;
                      return { x, ySale, yProfit, sale };
                    });

                    // Build Paths
                    let salesPath = '';
                    let profitPath = '';
                    let salesAreaPath = `M ${points[0]?.x || 40} 130 `;
                    let profitAreaPath = `M ${points[0]?.x || 40} 130 `;

                    points.forEach((pt, idx) => {
                      const cmd = idx === 0 ? 'M' : 'L';
                      salesPath += `${cmd} ${pt.x} ${pt.ySale} `;
                      profitPath += `${cmd} ${pt.x} ${pt.yProfit} `;
                      salesAreaPath += `L ${pt.x} ${pt.ySale} `;
                      profitAreaPath += `L ${pt.x} ${pt.yProfit} `;
                    });

                    if (points.length > 0) {
                      salesAreaPath += `L ${points[points.length - 1].x} 130 Z`;
                      profitAreaPath += `L ${points[points.length - 1].x} 130 Z`;
                    }

                    return (
                      <>
                        {/* Areas */}
                        {points.length > 1 && (
                          <>
                            <path d={salesAreaPath} fill="url(#salesGrad)" />
                            <path d={profitAreaPath} fill="url(#profitGrad)" />
                          </>
                        )}

                        {/* Lines */}
                        <path d={salesPath} fill="none" stroke="#1ebd94" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                        <path d={profitPath} fill="none" stroke="#831f16" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />

                        {/* Interactive Circles and Hitboxes */}
                        {points.map((pt, idx) => {
                          const isHovered = hoveredSaleIndex === idx;
                          return (
                            <g key={idx}>
                              {/* Sales dot */}
                              <circle 
                                cx={pt.x} 
                                cy={pt.ySale} 
                                r={isHovered ? 5 : 3.5} 
                                fill="#ffffff" 
                                stroke="#1ebd94" 
                                strokeWidth="2.5" 
                              />
                              {/* Profit dot */}
                              <circle 
                                cx={pt.x} 
                                cy={pt.yProfit} 
                                r={isHovered ? 4.5 : 3} 
                                fill="#ffffff" 
                                stroke="#831f16" 
                                strokeWidth="2" 
                              />

                              {/* Vertical hover guide line */}
                              {isHovered && (
                                <line 
                                  x1={pt.x} 
                                  y1="10" 
                                  x2={pt.x} 
                                  y2="130" 
                                  stroke="#831f16" 
                                  strokeWidth="1" 
                                  strokeOpacity="0.4" 
                                  strokeDasharray="2 2"
                                />
                              )}

                              {/* X-axis ticks (Invoice shorthand) */}
                              <text 
                                x={pt.x} 
                                y="142" 
                                textAnchor="middle" 
                                fontSize="7.5" 
                                fontWeight="bold"
                                className="fill-brand-gris font-mono"
                              >
                                #{pt.sale.invoiceNumber.replace('TKT-', '')}
                              </text>

                              {/* Hitbox rectangle for easier hovering */}
                              <rect 
                                x={pt.x - 15} 
                                y="0" 
                                width="30" 
                                height="135" 
                                fill="transparent" 
                                className="cursor-pointer"
                                onMouseEnter={() => setHoveredSaleIndex(idx)}
                                onMouseLeave={() => setHoveredSaleIndex(null)}
                              />
                            </g>
                          );
                        })}
                      </>
                    );
                  })()}
                </svg>

                {/* Hover Tooltip Overlay Box */}
                {hoveredSaleIndex !== null && chartSales[hoveredSaleIndex] && (() => {
                  const sale = chartSales[hoveredSaleIndex];
                  const profit = getSaleEstimatedProfit(sale);
                  return (
                    <div className="absolute top-2 left-1/2 -translate-x-1/2 bg-brand-oscuro text-white text-[9px] p-2 border border-brand-dorado/40 shadow-xl rounded-none pointer-events-none min-w-[140px] z-10 animate-in fade-in zoom-in-95 duration-100 font-mono">
                      <p className="font-extrabold text-brand-dorado border-b border-white/10 pb-0.5 mb-1 flex justify-between">
                        <span>{sale.invoiceNumber}</span>
                        <span className="opacity-70 font-normal">{sale.timestamp.split(' ')[1]}</span>
                      </p>
                      <p className="flex justify-between">
                        <span className="text-brand-gris">Venta Bruta:</span>
                        <span className="font-bold text-[#1ebd94]">${sale.total.toFixed(2)}</span>
                      </p>
                      <p className="flex justify-between">
                        <span className="text-brand-gris">Ganancia Est:</span>
                        <span className="font-bold text-amber-300">${profit.toFixed(2)}</span>
                      </p>
                      <p className="flex justify-between">
                        <span className="text-brand-gris">Método:</span>
                        <span className="uppercase text-[8px] font-black">{sale.paymentMethod}</span>
                      </p>
                      {sale.clientName && (
                        <p className="text-[8px] text-brand-dorado/75 mt-0.5 leading-none">
                          Cli: {sale.clientName}
                        </p>
                      )}
                    </div>
                  );
                })()}
              </div>
            )}
          </div>

          {/* BOTTOM ROW: TWO BENTO BOXES - CATEGORY SALES & PAYMENT METHODS */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 flex-grow min-h-0">
            
            {/* Bento Box Left: Ventas por Categoría (col-span-7) */}
            <div className="sm:col-span-7 bg-white p-3 border border-brand-dorado/15 shadow-sm flex flex-col justify-between min-h-[140px]">
              <div>
                <h4 className="text-[10px] font-black uppercase text-brand-oscuro tracking-wider flex items-center gap-1">
                  <FolderHeart className="w-3.5 h-3.5 text-brand-vino" />
                  Categorías de Mayor Movimiento ($)
                </h4>
                <p className="text-[8px] text-brand-gris mb-2 leading-none">Distribución de ingresos por licores y dulcería</p>
              </div>

              {sortedCategories.length === 0 ? (
                <div className="py-6 text-center text-brand-gris text-[9px]">
                  Registra ventas para ver el desglose por categorías.
                </div>
              ) : (
                <div className="space-y-2 flex-grow flex flex-col justify-center">
                  {sortedCategories.slice(0, 4).map((cat) => {
                    const pct = totalSales > 0 ? (cat.total / totalSales) * 100 : 0;
                    return (
                      <div key={cat.id} className="text-[10px]">
                        <div className="flex justify-between font-bold text-brand-oscuro mb-0.5">
                          <span className="capitalize">{cat.name}</span>
                          <span className="font-mono text-brand-gris">
                            ${cat.total.toFixed(0)} <span className="text-[8px] font-normal font-sans">({pct.toFixed(0)}%)</span>
                          </span>
                        </div>
                        <div className="w-full bg-brand-crema/40 h-2 rounded-none overflow-hidden">
                          <div 
                            className="h-full transition-all duration-500"
                            style={{ 
                              width: `${pct}%`, 
                              backgroundColor: cat.color 
                            }}
                          ></div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Bento Box Right: Métodos de Pago (col-span-5) */}
            <div className="sm:col-span-5 bg-white p-3 border border-brand-dorado/15 shadow-sm flex flex-col justify-between min-h-[140px]">
              <div>
                <h4 className="text-[10px] font-black uppercase text-brand-oscuro tracking-wider flex items-center gap-1">
                  <Coins className="w-3.5 h-3.5 text-brand-vino" />
                  Métodos de Pago
                </h4>
                <p className="text-[8px] text-brand-gris mb-2 leading-none">Preferencia de cobro en caja</p>
              </div>

              <div className="space-y-2 flex-grow flex flex-col justify-center text-[10px]">
                {[
                  { id: 'efectivo', label: 'Efectivo', color: 'bg-emerald-500', text: 'text-emerald-700' },
                  { id: 'tarjeta', label: 'Tarjeta', color: 'bg-[#1ebd94]', text: 'text-[#1ebd94]' },
                  { id: 'transferencia', label: 'Transferencia', color: 'bg-brand-dorado', text: 'text-brand-cafe' }
                ].map((pm) => {
                  const amt = payments[pm.id] || 0;
                  const pct = totalSales > 0 ? (amt / totalSales) * 100 : 0;
                  return (
                    <div key={pm.id} className="space-y-0.5">
                      <div className="flex justify-between items-center">
                        <span className="font-bold text-brand-oscuro">{pm.label}</span>
                        <span className="font-mono font-bold text-brand-gris">
                          ${amt.toFixed(0)}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <div className="flex-grow bg-brand-crema/40 h-1.5 rounded-none overflow-hidden">
                          <div className={`h-full ${pm.color}`} style={{ width: `${pct}%` }}></div>
                        </div>
                        <span className={`text-[8px] font-mono font-black ${pm.text} w-5 text-right shrink-0`}>
                          {pct.toFixed(0)}%
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>

        </div>

        {/* RIGHT COLUMN: TRANSACTIONS LIST & TICKET JOURNAL */}
        <div className="lg:col-span-5 flex flex-col md:h-full md:overflow-hidden min-h-0">
          <div className="flex-grow md:overflow-hidden h-full">
            <SalesHistory 
              sales={sales}
              onClearHistory={() => setSales([])}
              isFullHeight={true}
            />
          </div>
        </div>

      </div>
    </div>
  );
}
