import React from 'react';
import { useStore } from '../context/StoreContext';

export const Footer: React.FC = () => {
  const { navigate, companyProfile } = useStore();

  return (
    <footer className="bg-[#14111A] text-zinc-300 border-t border-white/10 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        <div className="space-y-4">
          <div className="inline-block bg-white rounded-lg px-3 py-2">
            <img
              src="/assets/aistudio/1704-avenue-logo_e1a51a22.png"
              alt="1704 Avenue"
              className="h-8 w-auto object-contain"
            />
          </div>
          <p className="text-sm text-zinc-400 leading-relaxed">
            Unified corporate printing, large-format branding, and packaging by 1704 Avenue—paired with luxury event stationery and bespoke packaging by 1704 Crafted.
          </p>
        </div>

        <div className="space-y-3">
          <h4 className="text-xs uppercase tracking-[0.14em] text-zinc-400 font-semibold">1704 Avenue</h4>
          <ul className="space-y-2 text-sm">
            <li>
              <button
                type="button"
                onClick={() => navigate('printing-branding', { brandFilter: 'avenue', categoryFilter: 'corporate-branding' })}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Corporate Branding
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => navigate('printing-branding', { brandFilter: 'avenue', categoryFilter: 'banners-large-format' })}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Banners &amp; Large Format
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => navigate('printing-branding', { brandFilter: 'avenue', categoryFilter: 'corporate-gifts' })}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Corporate Gifts
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => navigate('printing-branding', { brandFilter: 'avenue', categoryFilter: 'product-packaging' })}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Product Packaging
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => navigate('printing-branding', { brandFilter: 'avenue', categoryFilter: 'food-packaging' })}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Food Packaging
              </button>
            </li>
          </ul>
        </div>

        <div className="space-y-3">
          <h4 className="text-xs uppercase tracking-[0.14em] text-[#C6A253] font-semibold">1704 Crafted</h4>
          <ul className="space-y-2 text-sm">
            <li>
              <button
                type="button"
                onClick={() => navigate('crafted', { brandFilter: 'crafted', categoryFilter: 'crafted-invitations' })}
                className="hover:text-[#C6A253] transition-colors cursor-pointer"
              >
                Luxury Invitations
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => navigate('crafted', { brandFilter: 'crafted', categoryFilter: 'crafted-access-control' })}
                className="hover:text-[#C6A253] transition-colors cursor-pointer"
              >
                Event Access Control
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => navigate('crafted', { brandFilter: 'crafted', categoryFilter: 'crafted-stationery' })}
                className="hover:text-[#C6A253] transition-colors cursor-pointer"
              >
                Reception Stationery
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => navigate('crafted', { brandFilter: 'crafted', categoryFilter: 'crafted-packaging' })}
                className="hover:text-[#C6A253] transition-colors cursor-pointer"
              >
                Asoebi &amp; Gift Packaging
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => navigate('crafted', { brandFilter: 'crafted', categoryFilter: 'crafted-souvenirs' })}
                className="hover:text-[#C6A253] transition-colors cursor-pointer"
              >
                Bespoke Souvenirs
              </button>
            </li>
          </ul>
        </div>

        <div className="space-y-3">
          <h4 className="text-xs uppercase tracking-[0.14em] text-zinc-400 font-semibold">Platform &amp; Contact</h4>
          <ul className="space-y-2 text-sm">
            <li>
              <button
                type="button"
                onClick={() => navigate('corporate')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Corporate Quotations &amp; Recurring Supply
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => navigate('account')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Order Tracking &amp; Customer Account
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => navigate('about')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                About 1704 Avenue
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => navigate('contact')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Contact Desk
              </button>
            </li>
          </ul>
          <div className="pt-3 text-xs text-zinc-400 space-y-2">
            <p className="font-semibold text-zinc-200">Contact 1704 Avenue</p>
            <a href="tel:+2348091475555" className="block hover:text-white">+234 809 147 5555</a>
            <a href="tel:+2348065455555" className="block hover:text-white">+234 806 545 5555</a>
            <a href="tel:+2349111475555" className="block hover:text-white">+234 911 147 5555</a>
            <p className="pt-1">{companyProfile.officeAddress || '17 Shipeolu Street, Onipanu, Lagos.'}</p>
            <a href="https://www.1704avenue.com" target="_blank" rel="noreferrer" className="block hover:text-white">www.1704avenue.com</a>
            <a href="https://www.instagram.com/1704avenue/" target="_blank" rel="noreferrer" className="block hover:text-white">@1704avenue</a>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-zinc-500">
          <p>&copy; {new Date().getFullYear()} 1704 Avenue &amp; 1704 Crafted. All rights reserved.</p>
          <p>Unified Storefront · Paystack &amp; Flutterwave Ready</p>
        </div>
      </div>
    
      <div className="mt-6 border-t border-white/10 pt-4 text-center text-[11px] text-slate-500">Proudly developed by <a href="https://visibyltechnologies.biz" target="_blank" rel="noopener noreferrer" className="font-semibold text-slate-400 transition-colors hover:text-white">Visibyl Technologies</a></div>
</footer>
  );
};
