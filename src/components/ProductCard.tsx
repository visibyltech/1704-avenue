import React from 'react';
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
      aria-label={`View ${product.name}`}
      className={`group cursor-pointer rounded-lg sm:rounded-xl overflow-hidden transition-all duration-200 hover:-translate-y-0.5 flex flex-col min-w-0 ${
        darkSurface
          ? 'bg-[#17151B] border border-[#2C2833] hover:border-[#C6A253]/60 text-[#FAF8F3]'
          : 'bg-white border border-[#E6DDF2] hover:border-[#3B0A6E]/40 hover:shadow-[0_8px_22px_-12px_rgba(59,10,110,0.2)] text-[#14111A]'
      }`}
    >
      <div className="aspect-[5/4] w-full overflow-hidden bg-slate-100">
        <ProductVisual
          imageUrl={product.imageUrl}
          brand={product.brand}
          name={product.name}
          categoryName={product.categoryName}
          visualVariant={product.visualVariant}
          className="transition-transform duration-300 group-hover:scale-[1.04]"
        />
      </div>

      <div className="px-2.5 py-2.5 sm:px-3 sm:py-3 flex flex-col gap-1">
        <h3 className="text-[12px] sm:text-[13px] font-semibold leading-snug line-clamp-2 min-h-[2.5em] group-hover:text-[#5B2187]">
          {product.name}
        </h3>
        <div className={`text-[12px] sm:text-[13px] font-bold tabular-nums ${darkSurface ? 'text-[#D8B96F]' : isCrafted ? 'text-[#8C6D23]' : 'text-[#3B0A6E]'}`}>
          {product.pricingConfigured && typeof product.basePriceNgn === 'number'
            ? formatNgn(product.basePriceNgn)
            : 'Request a quote'}
        </div>
      </div>
    </article>
  );
};
