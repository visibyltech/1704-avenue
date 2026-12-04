import React from 'react';
import { FileCheck2, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductVisual } from './ProductVisual';

export const CartDrawer: React.FC = () => {
  const {
    cart,
    cartOpen,
    setCartOpen,
    updateCartQuantity,
    removeFromCart,
    cartSubtotalNgn,
    cartHasUnpricedItems,
    navigate,
  } = useStore();

  if (!cartOpen) return null;

  const formatNgn = (amount: number) =>
    new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 }).format(amount);

  return (
    <div className="fixed inset-0 z-50 flex justify-end no-print" role="dialog" aria-modal="true" aria-label="Unified Shopping Bag">
      <div
        className="fixed inset-0 bg-black/45 backdrop-blur-[2px]"
        onClick={() => setCartOpen(false)}
      />

      <aside className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col z-10 border-l border-[#E6DDF2]">
        <div className="px-6 py-5 border-b border-[#E6DDF2] flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#14111A]">Unified Shopping Bag</h2>
            <p className="text-xs text-slate-500 mt-0.5">1704 Avenue &amp; 1704 Crafted combined checkout</p>
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            className="p-2 text-slate-500 hover:text-slate-900 rounded-lg hover:bg-slate-100 cursor-pointer"
            aria-label="Close bag"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-16 space-y-4">
              <div className="w-12 h-12 rounded-full bg-[#F3EDF9] text-[#3B0A6E] flex items-center justify-center">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-semibold text-[#14111A]">Your unified bag is empty</p>
                <p className="text-xs text-slate-500 max-w-xs">
                  Add corporate print runs from 1704 Avenue and luxury event suites from 1704 Crafted in one order.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setCartOpen(false);
                  navigate('shop');
                }}
                className="px-5 py-2.5 bg-[#3B0A6E] text-white text-xs font-medium rounded-lg hover:bg-[#27054B] cursor-pointer"
              >
                Explore Catalog
              </button>
            </div>
          ) : (
            cart.map((item) => {
              const isCrafted = item.brand === 'crafted';
              return (
                <div
                  key={item.cartItemId}
                  className="p-4 rounded-xl border border-[#E6DDF2] bg-[#FAF9FC] space-y-3"
                >
                  <div className="flex gap-3.5">
                    <div className="w-16 h-16 rounded-lg overflow-hidden shrink-0 border border-slate-200">
                      <ProductVisual
                        imageUrl={item.imageUrl}
                        brand={item.brand}
                        name={item.productName}
                        categoryName={item.categoryName}
                        visualVariant={item.visualVariant}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p
                            className={`text-[10px] uppercase tracking-[0.12em] font-semibold ${
                              isCrafted ? 'text-[#8C6D23]' : 'text-[#3B0A6E]'
                            }`}
                          >
                            {isCrafted ? '1704 Crafted' : '1704 Avenue'} · {item.categoryName}
                          </p>
                          <h3 className="text-sm font-semibold text-[#14111A] leading-snug">
                            {item.productName}
                          </h3>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.cartItemId)}
                          className="text-slate-400 hover:text-red-600 p-1 cursor-pointer"
                          aria-label={`Remove ${item.productName}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <p className="text-xs text-slate-600 mt-1">
                        {item.selectedMaterial} · {item.selectedSize} · {item.selectedFinish}
                      </p>

                      {(item.artworkFilename || item.needsDesignAssistance) && (
                        <div className="flex items-center gap-1.5 text-[11px] text-[#3B0A6E] mt-1.5 font-medium">
                          <FileCheck2 className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">
                            {item.artworkFilename
                              ? `Artwork: ${item.artworkFilename}`
                              : 'Professional Design Assistance Requested'}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-200/70">
                    <div className="flex items-center border border-slate-200 rounded-lg bg-white">
                      <button
                        type="button"
                        onClick={() => updateCartQuantity(item.cartItemId, item.quantity - 1)}
                        className="p-1.5 text-slate-600 hover:text-slate-900 cursor-pointer"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-2.5 text-xs font-mono tabular-nums font-medium">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateCartQuantity(item.cartItemId, item.quantity + 1)}
                        className="p-1.5 text-slate-600 hover:text-slate-900 cursor-pointer"
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="text-right">
                      {item.pricingConfigured && typeof item.unitPriceNgn === 'number' ? (
                        <p className="text-sm font-mono tabular-nums font-semibold text-[#14111A]">
                          {formatNgn(item.unitPriceNgn * item.quantity)}
                        </p>
                      ) : (
                        <p className="text-xs font-medium text-slate-600">Quote Pricing Pending</p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {cart.length > 0 && (
          <div className="p-6 border-t border-[#E6DDF2] bg-white space-y-4">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-600">Configured Subtotal</span>
                <span className="font-mono tabular-nums font-semibold text-[#14111A]">
                  {cartSubtotalNgn > 0 ? formatNgn(cartSubtotalNgn) : 'Quote Pending'}
                </span>
              </div>
              {cartHasUnpricedItems && (
                <p className="text-xs text-slate-500 leading-relaxed">
                  Items without pre-set unit pricing will be submitted for instant admin pricing &amp; payable invoice generation.
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                setCartOpen(false);
                navigate('checkout');
              }}
              className="w-full py-3 bg-[#3B0A6E] text-white text-sm font-semibold rounded-lg hover:bg-[#27054B] transition-colors cursor-pointer"
            >
              Proceed to Unified Checkout
            </button>
          </div>
        )}
      </aside>
    </div>
  );
};
