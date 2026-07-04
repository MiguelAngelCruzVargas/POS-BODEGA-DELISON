import React from 'react';
import { Product } from '../types';
import { Package } from 'lucide-react';

interface ProductCardProps {
  key?: string;
  product: Product;
  onSelectProduct: (product: Product) => void;
  activePromotionsCount: number;
}

export default function ProductCard({ product, onSelectProduct, activePromotionsCount }: ProductCardProps) {
  const isOutOfStock = product.stockPiece <= 0;

  return (
    <button
      onClick={() => onSelectProduct(product)}
      className="bg-white rounded-none p-1.5 shadow-xs border border-brand-dorado/20 hover:border-brand-dorado flex flex-col justify-between transition-all duration-150 text-left hover:shadow-md cursor-pointer group select-none relative"
      style={{ minHeight: '190px' }}
    >
      {/* Category Indicator Tag */}
      <div className="absolute top-2 left-2 z-10 flex flex-col gap-1 items-start">
        <span 
          style={{ backgroundColor: product.colorTheme }}
          className="uppercase tracking-wider font-extrabold text-[8px] text-white px-1.5 py-0.5 shadow-xs rounded-none"
        >
          {product.category}
        </span>
        {activePromotionsCount > 0 && (
          <span className="bg-brand-vino text-brand-dorado text-[8px] font-black px-1.5 py-0.5 uppercase tracking-wide shadow-xs flex items-center gap-0.5 rounded-none">
            <span className="inline-block w-1 h-1 rounded-full bg-brand-dorado animate-ping"></span>
            Promo
          </span>
        )}
      </div>

      {/* Code tag on top right */}
      <span className="absolute top-2 right-2 z-10 font-mono text-brand-gris bg-white/95 px-1 py-0.5 border border-brand-dorado/10 text-[8px] shadow-2xs rounded-none">
        {product.code}
      </span>

      {/* Product Image */}
      <div className="w-full aspect-square bg-brand-crema/20 overflow-hidden relative border border-brand-dorado/10 mb-1.5 shrink-0">
        {product.imageUrl ? (
          <img 
            src={product.imageUrl} 
            alt={product.name}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-brand-crema/10">
            <Package className="w-8 h-8 text-brand-cafe/30" />
          </div>
        )}
        {isOutOfStock && (
          <div className="absolute inset-0 bg-black/60 flex items-center justify-center z-10">
            <span className="bg-red-600 text-white font-black text-[9px] px-2 py-0.5 tracking-wider uppercase rounded-none">
              Agotado
            </span>
          </div>
        )}
      </div>

      {/* Product Details */}
      <div className="flex-grow flex flex-col justify-between w-full">
        <div>
          <h3 className="font-sans font-bold text-[10px] sm:text-[11px] text-brand-oscuro tracking-tight leading-tight line-clamp-2 h-7 mb-1 group-hover:text-brand-vino transition-colors">
            {product.name}
          </h3>
          <div className="flex items-center justify-between text-[8px] font-mono text-brand-gris mt-1 mb-1">
            <span>Stock: <span className={`font-bold ${product.stockPiece <= 0 ? 'text-red-600' : product.stockPiece < 15 ? 'text-orange-600' : 'text-emerald-700'}`}>{product.stockPiece} pzas</span></span>
            <span>({product.stockBox} cjs)</span>
          </div>
        </div>

        {/* Dynamic Compact Price Row */}
        <div className="flex items-baseline justify-between border-t border-brand-dorado/15 pt-1.5 mt-auto">
          <div className="flex flex-col">
            <span className="text-[7px] text-brand-gris font-black uppercase tracking-wider leading-none">Pza</span>
            <span className="text-[10px] sm:text-[11px] font-extrabold text-brand-vino font-mono mt-0.5">
              ${product.pricePiece.toFixed(2)}
            </span>
          </div>
          <div className="text-right flex flex-col">
            <span className="text-[7px] text-brand-gris font-black uppercase tracking-wider leading-none">Caja ({product.boxQuantity})</span>
            <span className="text-[10px] sm:text-[11px] font-extrabold text-brand-vino font-mono mt-0.5">
              ${product.priceBox.toFixed(2)}
            </span>
          </div>
        </div>
      </div>
    </button>
  );
}
