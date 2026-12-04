import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { Product } from '../types';
import { ProductVisual } from './ProductVisual';

interface ProductCardProps {
  product: Product;
  darkSurface?: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, darkSurface = false }) => {
  const { navigate } = useStore();
  const isCrafted = product.brand === 'crafted';

  const formatNgn = (amount: number) =>
    new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 }).format(amount);

  return (
    <article
      onClick={() => navigate('product', { productId: product.id })}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          navigate('product', { productId: product.id });
        }
      }}
      className={`group cursor-pointer rounded-xl overflow-hidden transition-transform duration-200 hover:-translate-y-0.5 flex flex-col ${
        darkSurface
          ? 'bg-[#17151B] border border-[#2C2833] hover:border-[#C6A253]/60 text-[#FAF8F3]'
          : 'bg-white border border-[#E6DDF2] hover:border-[#3B0A6E]/40 hover:shadow-[0_12px_30px_-12px_rgba(59,10,110,0.16)] text-[#14111A]'
      }`}
    >
      <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100">
        <ProductVisual
          imageUrl={product.imageUrl}
          brand={product.brand}
          name={product.name}
          categoryName={product.categoryName}
          visualVariant={product.visualVariant}
          className="transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-2">
          <div
            className={`flex items-center gap-2 text-[11px] uppercase tracking-[0.1em] font-medium ${
              darkSurface ? 'text-[#C6A253]' : isCrafted ? 'text-[#8C6D23]' : 'text-[#3B0A6E]'
            }`}
          >
            <span>{isCrafted ? '1704 Crafted' : '1704 Avenue'}</span>
            <span aria-hidden="true">·</span>
            <span className={darkSurface ? 'text-zinc-400' : 'text-slate-500'}>{product.categoryName}</span>
          </div>

          <h3 className="text-[16px] font-semibold leading-snug group-hover:underline underline-offset-4">
            {product.name}
          </h3>

          <p className={`text-sm leading-relaxed line-clamp-2 ${darkSurface ? 'text-zinc-400' : 'text-slate-600'}`}>
            {product.summary}
          </p>
        </div>

        <div
          className={`pt-3 border-t flex items-center justify-between gap-2 text-xs ${
            darkSurface ? 'border-white/10' : 'border-slate-100'
          }`}
        >
          <div>
            {product.pricingConfigured && typeof product.basePriceNgn === 'number' ? (
              <span className="font-mono tabular-nums text-sm font-semibold">
                {formatNgn(product.basePriceNgn)}{' '}
                <span className={darkSurface ? 'text-zinc-400 font-sans font-normal' : 'text-slate-500 font-sans font-normal'}>
                  / unit
                </span>
              </span>
            ) : (
              <span className={darkSurface ? 'text-zinc-300 font-medium' : 'text-slate-700 font-medium'}>
                Custom Quote · MOQ {product.minOrderQty}
              </span>
            )}
          </div>

          <span
            className={`inline-flex items-center gap-1 font-medium whitespace-nowrap ${
              darkSurface ? 'text-[#C6A253]' : 'text-[#3B0A6E]'
            }`}
          >
            Configure <ArrowUpRight className="w-3.5 h-3.5" />
          </span>
        </div>
      </div>
    </article>
  );
};
