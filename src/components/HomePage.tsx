import React from 'react';
import { ArrowRight, CalendarClock, Layers, ShieldCheck } from 'lucide-react';
import { motion } from 'motion/react';
import { CATEGORIES, HERO_IMAGES } from '../data/catalog';
import { useStore } from '../context/StoreContext';
import { ProductCard } from './ProductCard';

export const HomePage: React.FC = () => {
  const { navigate, products } = useStore();

  const avenueFeatured = products.filter((p) => p.brand === 'avenue' && p.featured && p.active).slice(0, 6);
  const craftedFeatured = products.filter((p) => p.brand === 'crafted' && p.featured && p.active).slice(0, 3);
  const avenueCategories = CATEGORIES.filter((c) => c.brand === 'avenue');
  const craftedCategories = CATEGORIES.filter((c) => c.brand === 'crafted');

  return (
    <div className="bg-[#FAF9FC]">
      {/* 1. Unified Storefront Hero */}
      <section className="relative bg-white border-b border-[#E6DDF2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 flex flex-col justify-center space-y-6"
          >
            <div className="flex items-center gap-3 text-xs uppercase tracking-[0.16em] text-[#3B0A6E] font-semibold">
              <span>1704 Avenue</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#8C6D23]">1704 Crafted</span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-[54px] font-semibold leading-[1.08] tracking-tight text-[#14111A]">
              Precision corporate print &amp; luxury event craftsmanship, unified.
            </h1>

            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
              From executive stationery, large-format signage, and retail or food packaging under{' '}
              <strong className="font-semibold text-[#3B0A6E]">1704 Avenue</strong> to bespoke gold-foiled invitations, access suites, and asoebi packaging by{' '}
              <strong className="font-semibold text-[#14111A]">1704 Crafted</strong>—configure, upload artwork, and check out in one place.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => navigate('printing-branding', { brandFilter: 'avenue', categoryFilter: 'all' })}
                className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#3B0A6E] text-white text-sm font-semibold rounded-lg hover:bg-[#27054B] transition-colors cursor-pointer"
              >
                Shop 1704 Avenue <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => navigate('crafted', { brandFilter: 'crafted', categoryFilter: 'all' })}
                className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#0F0E11] text-[#FAF8F3] text-sm font-semibold rounded-lg hover:bg-[#1E1C22] border border-[#C6A253]/50 transition-colors cursor-pointer"
              >
                Explore 1704 Crafted <ArrowRight className="w-4 h-4 text-[#C6A253]" />
              </button>
            </div>
          </motion.div>

          <div className="lg:col-span-6">
            <div className="h-full min-h-[320px] lg:min-h-[460px] rounded-2xl overflow-hidden border border-[#E6DDF2] relative">
              <img
                src={HERO_IMAGES.avenue}
                alt="1704 Avenue corporate printing and rigid packaging showcase"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 p-6 bg-gradient-to-t from-[#14111A]/85 via-[#14111A]/35 to-transparent text-white flex items-end justify-between gap-4">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.14em] text-[#E6DDF2]">Main Division</p>
                  <p className="font-display text-xl font-medium">1704 Avenue Corporate &amp; Packaging</p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('corporate')}
                  className="px-4 py-2 bg-white/95 text-[#14111A] text-xs font-semibold rounded-lg hover:bg-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Request Bulk Quote
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* 5 Avenue Category Quick Links */}
        <div className="border-t border-[#E6DDF2] bg-[#FAF9FC]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {avenueCategories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => navigate('printing-branding', { brandFilter: 'avenue', categoryFilter: cat.id })}
                className="text-left p-4 rounded-xl bg-white border border-[#E6DDF2] hover:border-[#3B0A6E] transition-colors group cursor-pointer"
              >
                <p className="text-xs font-semibold text-[#3B0A6E] group-hover:underline underline-offset-4">
                  {cat.name}
                </p>
                <p className="text-xs text-slate-500 mt-1 line-clamp-2">{cat.description}</p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Featured 1704 Avenue Collection */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20 space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs uppercase tracking-[0.16em] text-[#3B0A6E] font-semibold">
              1704 Avenue · Printing, Branding &amp; Packaging
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#14111A]">
              Built for commercial identity and daily operations
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('printing-branding', { brandFilter: 'avenue', categoryFilter: 'all' })}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#3B0A6E] hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
          >
            View all Avenue products <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {avenueFeatured.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 3. Integrated 1704 Crafted Luxury Subsidiary Showcase */}
      <section className="bg-[#0F0E11] text-[#FAF8F3] border-y border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24 space-y-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 rounded-2xl overflow-hidden border border-[#C6A253]/30 min-h-[320px]">
              <img
                src={HERO_IMAGES.crafted}
                alt="1704 Crafted luxury gold foil invitations and bespoke packaging"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <div className="flex items-center gap-3 text-xs uppercase tracking-[0.18em] text-[#C6A253] font-semibold">
                <span>1704 Crafted</span>
                <span aria-hidden="true">·</span>
                <span className="text-zinc-400">Luxury Subsidiary</span>
              </div>

              <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold leading-tight text-[#FAF8F3]">
                Elevated celebration suites, access control &amp; asoebi packaging.
              </h2>

              <p className="text-base text-zinc-300 leading-relaxed max-w-xl">
                Designed for milestone weddings, galas, and private gatherings. Seamlessly add bespoke foil-stamped invitations, serialized QR access passes, reception stationery, and asoebi keepsake boxes directly into your unified 1704 Avenue bag.
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-1">
                {craftedCategories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => navigate('crafted', { brandFilter: 'crafted', categoryFilter: cat.id })}
                    className="text-left px-3.5 py-2.5 rounded-lg bg-[#1A181D] border border-white/10 hover:border-[#C6A253]/70 text-xs font-medium text-[#FAF8F3] transition-colors cursor-pointer"
                  >
                    {cat.name}
                  </button>
                ))}
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => navigate('crafted', { brandFilter: 'crafted', categoryFilter: 'all' })}
                  className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#C6A253] text-[#0F0E11] text-sm font-semibold rounded-lg hover:bg-[#D4B36A] transition-colors cursor-pointer"
                >
                  Enter 1704 Crafted <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            {craftedFeatured.map((product) => (
              <ProductCard key={product.id} product={product} darkSurface />
            ))}
          </div>
        </div>
      </section>

      {/* 4. Corporate Solutions & Recurring Print Supply Highlight */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="bg-white border border-[#E6DDF2] rounded-2xl p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-4">
            <p className="text-xs uppercase tracking-[0.16em] text-[#3B0A6E] font-semibold">
              Enterprise &amp; Recurring Operations
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#14111A]">
              Corporate procurement &amp; automated print replenishment
            </h2>
            <p className="text-slate-600 text-base leading-relaxed max-w-2xl">
              Submit multi-item tender specifications with artwork files, or schedule weekly, monthly, and quarterly recurring supply runs for food delivery bags, letterheads, ID cards, and product packaging with automated renewal reminders.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => navigate('corporate')}
                className="inline-flex items-center gap-2 px-6 py-3 bg-[#3B0A6E] text-white text-sm font-semibold rounded-lg hover:bg-[#27054B] transition-colors cursor-pointer"
              >
                Corporate Quotation &amp; Recurring Supply <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => navigate('about')}
                className="px-6 py-3 border border-[#E6DDF2] text-[#14111A] text-sm font-semibold rounded-lg hover:bg-[#FAF9FC] transition-colors cursor-pointer"
              >
                Company Profile
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 grid grid-cols-1 gap-4">
            <div className="p-5 rounded-xl bg-[#FAF9FC] border border-[#E6DDF2] flex items-start gap-4">
              <CalendarClock className="w-5 h-5 text-[#3B0A6E] shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm font-semibold text-[#14111A]">Recurring Print Schedules</h3>
                <p className="text-xs text-slate-600 mt-1">
                  Weekly, monthly, or quarterly restock cadence with advance renewal alerts.
                </p>
              </div>
            </div>
            <div className="p-5 rounded-xl bg-[#FAF9FC] border border-[#E6DDF2] flex items-start gap-4">
              <Layers className="w-5 h-5 text-[#3B0A6E] shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm font-semibold text-[#14111A]">Design Assistance &amp; File Pre-Flight</h3>
                <p className="text-xs text-slate-600 mt-1">
                  Upload print-ready artwork directly or request our studio design team.
                </p>
              </div>
            </div>
            <div className="p-5 rounded-xl bg-[#FAF9FC] border border-[#E6DDF2] flex items-start gap-4">
              <ShieldCheck className="w-5 h-5 text-[#3B0A6E] shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm font-semibold text-[#14111A]">Live Production Tracking</h3>
                <p className="text-xs text-slate-600 mt-1">
                  Follow every job from pre-press proofing through dispatch in your dashboard.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
