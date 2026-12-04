import React, { useMemo } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { CATEGORIES, HERO_IMAGES } from '../data/catalog';
import { useStore } from '../context/StoreContext';
import type { BrandId } from '../types';
import { ProductCard } from './ProductCard';

interface CatalogPageProps {
  mode: 'shop' | 'printing-branding' | 'crafted';
}

export const CatalogPage: React.FC<CatalogPageProps> = ({ mode }) => {
  const {
    products,
    shopBrandFilter,
    setShopBrandFilter,
    shopCategoryFilter,
    setShopCategoryFilter,
    searchQuery,
    setSearchQuery,
    navigate,
  } = useStore();

  const effectiveBrand: BrandId | 'all' =
    mode === 'printing-branding' ? 'avenue' : mode === 'crafted' ? 'crafted' : shopBrandFilter;

  const isCraftedTheme = mode === 'crafted' || effectiveBrand === 'crafted';

  const visibleCategories = useMemo(() => {
    if (effectiveBrand === 'all') return CATEGORIES;
    return CATEGORIES.filter((c) => c.brand === effectiveBrand);
  }, [effectiveBrand]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      if (!p.active) return false;
      if (effectiveBrand !== 'all' && p.brand !== effectiveBrand) return false;
      if (shopCategoryFilter !== 'all' && p.categoryId !== shopCategoryFilter) return false;
      if (q) {
        const hay = `${p.name} ${p.categoryName} ${p.summary} ${p.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [products, effectiveBrand, shopCategoryFilter, searchQuery]);

  const handleBrandSelect = (brand: BrandId | 'all') => {
    setShopBrandFilter(brand);
    setShopCategoryFilter('all');
  };

  return (
    <div className={isCraftedTheme ? 'bg-[#0F0E11] text-[#FAF8F3] min-h-screen' : 'bg-[#FAF9FC] text-[#14111A] min-h-screen'}>
      {/* Section Header */}
      <section
        className={`border-b ${
          isCraftedTheme ? 'bg-[#141317] border-white/10' : 'bg-white border-[#E6DDF2]'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-3">
            <div
              className={`flex items-center gap-2 text-xs uppercase tracking-[0.16em] font-semibold ${
                isCraftedTheme ? 'text-[#C6A253]' : 'text-[#3B0A6E]'
              }`}
            >
              <span>{mode === 'crafted' ? '1704 Crafted · Event Printing & Luxury Packaging' : mode === 'printing-branding' ? '1704 Avenue · Main Division' : 'Unified Storefront'}</span>
              <span aria-hidden="true">·</span>
              <span className={isCraftedTheme ? 'text-zinc-400' : 'text-slate-500'}>
                {filteredProducts.length} products
              </span>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold leading-tight">
              {mode === 'crafted'
                ? 'Luxury Invitations, Access Control & Bespoke Packaging'
                : mode === 'printing-branding'
                  ? 'Corporate Printing, Signage & Packaging Solutions'
                  : 'Complete 1704 Avenue & 1704 Crafted Catalog'}
            </h1>

            <p className={`text-sm sm:text-base max-w-2xl leading-relaxed ${isCraftedTheme ? 'text-zinc-300' : 'text-slate-600'}`}>
              {mode === 'crafted'
                ? 'Explore foil-stamped invitations, serialized guest access cards, reception stationery, asoebi boxes, and celebration souvenirs—seamlessly connected to your unified shopping bag.'
                : 'Configure quantities, substrates, dimensions, and finishing options, upload print-ready artwork, and order across both brands from one account.'}
            </p>
          </div>

          <div className="lg:col-span-5">
            <div
              className={`h-44 sm:h-52 rounded-xl overflow-hidden border ${
                isCraftedTheme ? 'border-[#C6A253]/30' : 'border-[#E6DDF2]'
              }`}
            >
              <img
                src={isCraftedTheme ? HERO_IMAGES.asoebi : HERO_IMAGES.packaging}
                alt={isCraftedTheme ? '1704 Crafted bespoke packaging' : '1704 Avenue commercial print packaging'}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Filter & Search Toolbar */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Brand Switcher (shown on unified Shop view or quick jump) */}
          <div className="flex flex-wrap items-center gap-2">
            {mode === 'shop' ? (
              <div
                className={`inline-flex p-1 rounded-lg border ${
                  isCraftedTheme ? 'bg-[#17151B] border-white/10' : 'bg-white border-[#E6DDF2]'
                }`}
              >
                {(
                  [
                    { id: 'all', label: 'All Brands' },
                    { id: 'avenue', label: '1704 Avenue' },
                    { id: 'crafted', label: '1704 Crafted' },
                  ] as const
                ).map((tab) => {
                  const active = effectiveBrand === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => handleBrandSelect(tab.id)}
                      className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? tab.id === 'crafted'
                            ? 'bg-[#C6A253] text-[#0F0E11]'
                            : 'bg-[#3B0A6E] text-white'
                          : isCraftedTheme
                            ? 'text-zinc-300 hover:text-white'
                            : 'text-slate-600 hover:text-[#14111A]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            ) : (
              <button
                type="button"
                onClick={() =>
                  mode === 'crafted'
                    ? navigate('printing-branding', { brandFilter: 'avenue', categoryFilter: 'all' })
                    : navigate('crafted', { brandFilter: 'crafted', categoryFilter: 'all' })
                }
                className={`px-4 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isCraftedTheme
                    ? 'border-white/15 text-zinc-200 hover:border-white/40'
                    : 'border-[#E6DDF2] bg-white text-[#14111A] hover:border-[#3B0A6E]'
                }`}
              >
                {mode === 'crafted' ? 'Switch to 1704 Avenue Printing →' : 'Explore Event Printing & Luxury Packaging →'}
              </button>
            )}
          </div>

          {/* Search Input */}
          <div className="relative w-full lg:w-96">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products, finishes, packaging..."
              className={`w-full pl-10 pr-9 py-2.5 text-sm rounded-lg border focus:outline-none focus:ring-2 ${
                isCraftedTheme
                  ? 'bg-[#17151B] border-white/15 text-[#FAF8F3] placeholder:text-zinc-500 focus:ring-[#C6A253]'
                  : 'bg-white border-[#E6DDF2] text-[#14111A] placeholder:text-slate-400 focus:ring-[#3B0A6E]'
              }`}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2">
          <SlidersHorizontal className={`w-4 h-4 shrink-0 mr-1 ${isCraftedTheme ? 'text-[#C6A253]' : 'text-[#3B0A6E]'}`} />
          <button
            type="button"
            onClick={() => setShopCategoryFilter('all')}
            className={`px-3.5 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              shopCategoryFilter === 'all'
                ? isCraftedTheme
                  ? 'bg-[#C6A253] text-[#0F0E11]'
                  : 'bg-[#3B0A6E] text-white'
                : isCraftedTheme
                  ? 'bg-[#17151B] text-zinc-300 border border-white/10 hover:border-white/30'
                  : 'bg-white text-slate-700 border border-[#E6DDF2] hover:border-[#3B0A6E]/50'
            }`}
          >
            All Categories
          </button>
          {visibleCategories.map((cat) => {
            const active = shopCategoryFilter === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setShopCategoryFilter(cat.id)}
                className={`px-3.5 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? isCraftedTheme
                      ? 'bg-[#C6A253] text-[#0F0E11]'
                      : 'bg-[#3B0A6E] text-white'
                    : isCraftedTheme
                      ? 'bg-[#17151B] text-zinc-300 border border-white/10 hover:border-white/30'
                      : 'bg-white text-slate-700 border border-[#E6DDF2] hover:border-[#3B0A6E]/50'
                }`}
              >
                {cat.name}
              </button>
            );
          })}
        </div>

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div
            className={`p-14 text-center rounded-2xl border ${
              isCraftedTheme ? 'bg-[#17151B] border-white/10' : 'bg-white border-[#E6DDF2]'
            }`}
          >
            <p className="font-display text-xl font-medium">No matching products found</p>
            <p className={`text-sm mt-2 ${isCraftedTheme ? 'text-zinc-400' : 'text-slate-600'}`}>
              Try clearing your search term or switching category filters.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setShopCategoryFilter('all');
                if (mode === 'shop') setShopBrandFilter('all');
              }}
              className={`mt-5 px-5 py-2.5 text-xs font-semibold rounded-lg cursor-pointer ${
                isCraftedTheme ? 'bg-[#C6A253] text-[#0F0E11]' : 'bg-[#3B0A6E] text-white'
              }`}
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:gap-5">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} darkSurface={isCraftedTheme} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
