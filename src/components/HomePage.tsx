import React, { useEffect, useState } from 'react';
import { ArrowRight, CalendarClock, Layers, ShieldCheck } from 'lucide-react';
import { motion } from 'motion/react';
import { CATEGORIES, HERO_IMAGES } from '../data/catalog';
import { useStore } from '../context/StoreContext';
import { ProductCard } from './ProductCard';

export const HomePage: React.FC = () => {
  const { navigate, products } = useStore();
  const heroSlides = [
    { image: HERO_IMAGES.avenue, label: 'Corporate printing & branding' },
    { image: HERO_IMAGES.packaging, label: 'Premium product packaging' },
    { image: HERO_IMAGES.food, label: 'Food packaging solutions' },
    { image: HERO_IMAGES.gifts, label: 'Corporate gifts & merchandise' },
    { image: HERO_IMAGES.crafted, label: 'Luxury creations by 1704 Crafted' },
    { image: HERO_IMAGES.asoebi, label: 'Bespoke packaging by 1704 Crafted' },
  ];
  const [activeHeroSlide, setActiveHeroSlide] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveHeroSlide((current) => (current + 1) % heroSlides.length);
    }, 4800);
    return () => window.clearInterval(timer);
  }, []);

  const avenueFeatured = products.filter((p) => p.brand === 'avenue' && p.featured && p.active).slice(0, 6);
  const craftedFeatured = products.filter((p) => p.brand === 'crafted' && p.featured && p.active).slice(0, 3);
  const avenueCategories = CATEGORIES.filter((c) => c.brand === 'avenue');
  const craftedCategories = CATEGORIES.filter((c) => c.brand === 'crafted');

  return (
    <div className="bg-[#FAF9FC]">
      {/* Compact full-width hero with rotating brand imagery */}
      <section className="relative isolate overflow-hidden min-h-[340px] sm:min-h-[370px] lg:min-h-[410px] flex items-center bg-[#160A22]">
        <div className="absolute inset-0 -z-20">
          <motion.img
            key={activeHeroSlide}
            src={heroSlides[activeHeroSlide].image}
            alt={heroSlides[activeHeroSlide].label}
            initial={{ opacity: 0, scale: 1.035 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.1, ease: 'easeOut' }}
            className="absolute inset-0 w-full h-full object-cover"
          />
        </div>
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#160A22]/95 via-[#160A22]/75 to-[#160A22]/35" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#160A22]/45 via-transparent to-[#160A22]/20" />

        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 lg:py-14">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-3xl"
          >
            <div className="flex flex-wrap items-center gap-3 text-[11px] sm:text-xs uppercase tracking-[0.18em] text-white/90 font-semibold mb-4">
              <span>1704 Avenue</span>
              <span aria-hidden="true" className="text-white/50">·</span>
              <span className="text-[#E6C779]">1704 Crafted</span>
              <span className="hidden sm:inline text-white/50">/</span>
              <span className="normal-case tracking-normal font-medium text-white/75">{heroSlides[activeHeroSlide].label}</span>
            </div>
            <h1 className="font-display text-[2rem] sm:text-5xl lg:text-[58px] font-semibold leading-[1.06] tracking-tight text-white max-w-3xl">
              Your Ideas. Beautifully Printed. Brilliantly Branded.
            </h1>
            <p className="mt-4 text-sm sm:text-base lg:text-lg text-white/85 leading-relaxed max-w-2xl">
              Discover premium printing, corporate branding, packaging and bespoke creations from 1704 Avenue and 1704 Crafted — all in one place.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 mt-7">
              <button
                type="button"
                onClick={() => navigate('printing-branding', { brandFilter: 'avenue', categoryFilter: 'all' })}
                className="inline-flex min-h-[58px] sm:min-h-[64px] items-center justify-center gap-3 px-7 sm:px-9 bg-white text-[#3B0A6E] text-base sm:text-lg font-bold rounded-xl shadow-xl shadow-black/20 hover:bg-[#F3EDF9] hover:-translate-y-0.5 transition-all cursor-pointer"
              >
                Shop 1704 Avenue <ArrowRight className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => navigate('crafted', { brandFilter: 'crafted', categoryFilter: 'all' })}
                className="inline-flex min-h-[58px] sm:min-h-[64px] items-center justify-center gap-3 px-7 sm:px-9 bg-[#C6A253] text-[#171019] text-base sm:text-lg font-bold rounded-xl shadow-xl shadow-black/20 hover:bg-[#D8B96F] hover:-translate-y-0.5 transition-all cursor-pointer"
              >
                Explore 1704 Crafted <ArrowRight className="w-5 h-5" />
              </button>
            </div>
            <div className="flex items-center gap-1.5 mt-6" aria-label="Hero slideshow controls">
              {heroSlides.map((slide, index) => (
                <button
                  key={slide.label}
                  type="button"
                  onClick={() => setActiveHeroSlide(index)}
                  aria-label={`Show ${slide.label}`}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${activeHeroSlide === index ? 'w-8 bg-white' : 'w-3 bg-white/45 hover:bg-white/75'}`}
                />
              ))}
            </div>
          </motion.div>
        </div>
      </section>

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

        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:gap-5">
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
