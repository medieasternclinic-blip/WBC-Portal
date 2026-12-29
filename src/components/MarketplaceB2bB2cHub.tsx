import { useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Building2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Globe2,
  Heart,
  Layers,
  MessageSquare,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Star,
  Tag,
  Truck,
  Zap,
} from 'lucide-react';
import {
  B2B_LED_EXAMPLE_STEPS,
  B2B_WHOLESALE_FEATURES,
  B2C_RETAIL_FEATURES,
  B2C_SAMPLE_DEALS,
  CORE_MARKETPLACE_CATEGORIES,
  MARKETPLACE_CURRENCIES,
  type CurrencyConfig,
} from '../data/marketplaceModelsData';
import { portalLink } from '../data/wbcData';

type HubTab = 'b2b' | 'b2c' | 'categories';

interface MarketplaceB2bB2cHubProps {
  onOpenExhibition: () => void;
  onSelectCategoryNum: (catNum: string) => void;
}

export function MarketplaceB2bB2cHub({
  onOpenExhibition,
  onSelectCategoryNum,
}: MarketplaceB2bB2cHubProps) {
  const [activeTab, setActiveTab] = useState<HubTab>('b2b');
  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const [currency, setCurrency] = useState<CurrencyConfig>(MARKETPLACE_CURRENCIES[0]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [cart, setCart] = useState<Record<string, number>>({});
  const [couponInput, setCouponInput] = useState('');
  const [couponApplied, setCouponApplied] = useState(false);

  const activeStep = B2B_LED_EXAMPLE_STEPS[activeStepIdx];

  const formatPrice = (usd: number) => {
    const converted = usd * currency.rate;
    if (currency.code === 'PKR') {
      return `${currency.symbol}${Math.round(converted).toLocaleString()}`;
    }
    return `${currency.symbol}${converted.toFixed(0)}`;
  };

  const toggleWishlist = (id: string) => {
    setWishlist((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const addToCart = (id: string) => {
    setCart((prev) => ({ ...prev, [id]: (prev[id] ?? 0) + 1 }));
  };

  const cartCount = Object.values(cart).reduce((sum, qty) => sum + qty, 0);
  const cartSubtotalUsd = B2C_SAMPLE_DEALS.reduce(
    (sum, item) => sum + (cart[item.id] ?? 0) * item.priceUsd,
    0,
  );
  const finalTotalUsd = couponApplied ? cartSubtotalUsd * 0.9 : cartSubtotalUsd;

  const handleApplyCoupon = () => {
    if (couponInput.trim().toUpperCase() === 'WBC10') {
      setCouponApplied(true);
    } else {
      setCouponApplied(false);
    }
  };

  return (
    <section
      id="marketplace-b2b-b2c-hub"
      aria-labelledby="b2b-b2c-hub-heading"
      className="space-y-6"
    >
      {/* Top Exhibition <-> Marketplace Bridge Banner */}
      <div className="rounded-xl border border-[#C9A44C]/55 bg-gradient-to-r from-[#050f1e] via-[#0B1F3A] to-[#050f1e] text-white p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-sm">
        <div className="space-y-1.5 max-w-3xl">
          <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#ffcf33] tracking-wide uppercase">
            <Building2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Exhibition &amp; Marketplace Integration</span>
          </p>
          <h3 className="text-lg sm:text-xl font-bold text-white leading-snug">
            Live Virtual Exhibition Is for Brand Advertisement — Product Trading Runs Here in Marketplace
          </h3>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Companies exhibiting in the 24/7 Live Virtual Exhibition advertise their booths and products there while managing all B2B wholesale pricing, MOQs, RFQs, sample requests, and B2C retail orders directly inside the WBC International Marketplace.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenExhibition}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#C9A44C] hover:bg-[#d9b65c] text-[#050f1e] text-xs sm:text-sm font-bold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span>Open Live Virtual Exhibition</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Main Tabbed B2B + B2C System Container */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        {/* Header + Mode Switcher */}
        <div className="bg-[#0B1F3A] text-white p-6 sm:p-8 border-b border-[#C9A44C]/35 flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-semibold text-[#ebd189] tracking-wide uppercase">
              Dual Commerce Architecture · B2B + B2C
            </p>
            <h2
              id="b2b-b2c-hub-heading"
              className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight"
            >
              Global Marketplace — B2B Wholesale &amp; B2C Retail Mall
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Switch between our Alibaba-inspired B2B wholesale trade system, our Temu-inspired B2C global shopping mall, and our product categories list.
            </p>
          </div>

          <div className="flex flex-wrap gap-2 bg-[#050f1e] p-1.5 rounded-lg border border-white/10 self-start lg:self-auto">
            {(
              [
                { id: 'b2b', label: 'A. B2B Wholesale', icon: FactoryIcon },
                { id: 'b2c', label: 'B. B2C Retail Mall', icon: ShoppingBag },
                { id: 'categories', label: 'C. Product Categories', icon: Layers },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#C9A44C] text-[#050f1e]'
                      : 'text-slate-200 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Tab 1: B2B – Wholesale Business Marketplace */}
        {activeTab === 'b2b' && (
          <div className="p-6 sm:p-8 space-y-10">
            {/* Quick B2B Action Strip */}
            <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-200">
              <div className="space-y-1">
                <p className="text-xs font-bold text-[#9f791e] uppercase tracking-wide">
                  Alibaba-Inspired Wholesale Trade Desk
                </p>
                <h3 className="text-xl sm:text-2xl font-bold text-[#0a1b34]">
                  15 B2B Wholesale &amp; Factory Sourcing Features
                </h3>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <a
                  href={portalLink('global-mart', { action: 'manufacturer-register' })}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#0a1b34] hover:bg-[#132d54] text-white text-xs font-bold rounded-md transition-colors whitespace-nowrap"
                >
                  <span>Register Manufacturer</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#ebd189]" />
                </a>
                <a
                  href={portalLink('global-mart', { action: 'rfq' })}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#C9A44C] hover:bg-[#d9b65c] text-[#050f1e] text-xs font-bold rounded-md transition-colors whitespace-nowrap"
                >
                  <span>Submit RFQ</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            {/* Interactive 10-Step Example: Pakistan Buyer Sourcing 1,000 LED Lights from China */}
            <div className="rounded-xl bg-[#071529] text-white border border-[#C9A44C]/40 p-6 sm:p-7 space-y-5">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-[#ebd189] uppercase tracking-wide">
                    Live Trade Example · Pakistan → China
                  </p>
                  <h4 className="text-lg sm:text-xl font-bold text-white mt-0.5">
                    Buyer Wants to Purchase 1,000 LED Lights From China (10-Step Workflow)
                  </h4>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setActiveStepIdx((i) => (i > 0 ? i - 1 : B2B_LED_EXAMPLE_STEPS.length - 1))
                    }
                    className="p-2 rounded-md bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                    aria-label="Previous trade step"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="font-mono text-xs font-bold text-[#ffcf33] tabular-nums min-w-[60px] text-center">
                    Step {activeStep.step} / 10
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveStepIdx((i) => (i < B2B_LED_EXAMPLE_STEPS.length - 1 ? i + 1 : 0))
                    }
                    className="p-2 rounded-md bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                    aria-label="Next trade step"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* 10 Step Buttons */}
              <div className="grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-10 gap-2">
                {B2B_LED_EXAMPLE_STEPS.map((s, idx) => (
                  <button
                    key={s.step}
                    type="button"
                    onClick={() => setActiveStepIdx(idx)}
                    className={`rounded-md p-2 text-center border transition-colors cursor-pointer ${
                      idx === activeStepIdx
                        ? 'bg-[#C9A44C] border-[#ffcf33] text-[#050f1e]'
                        : idx < activeStepIdx
                          ? 'bg-white/10 border-[#C9A44C]/50 text-[#ebd189]'
                          : 'bg-white/[0.03] border-white/10 text-slate-300 hover:border-white/30'
                    }`}
                  >
                    <div className="font-mono text-xs font-bold tabular-nums">
                      {String(s.step).padStart(2, '0')}
                    </div>
                  </button>
                ))}
              </div>

              {/* Active Step Detail Card */}
              <div className="rounded-lg bg-white/[0.06] border border-white/12 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="text-xs font-bold text-[#ffcf33] uppercase tracking-wide">
                    Step {activeStep.step} · {activeStep.badge}
                  </div>
                  <h5 className="text-base sm:text-lg font-bold text-white">
                    {activeStep.title}
                  </h5>
                  <p className="text-xs sm:text-sm text-slate-200 leading-relaxed max-w-3xl">
                    {activeStep.detail}
                  </p>
                </div>
                <a
                  href={portalLink('global-mart', { action: 'rfq', example: 'led-lights-1000' })}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#C9A44C] hover:bg-[#d9b65c] text-[#050f1e] text-xs font-bold rounded-md whitespace-nowrap shrink-0"
                >
                  <span>Start RFQ on Portal</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            {/* All 15 B2B Wholesale Features Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {B2B_WHOLESALE_FEATURES.map((feat, idx) => (
                <a
                  key={feat.title}
                  href={portalLink('global-mart', { action: feat.portalAction })}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group rounded-lg border border-slate-200 hover:border-[#C9A44C] bg-slate-50/70 hover:bg-white p-4 transition-colors flex flex-col justify-between gap-3"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-[#9f791e] tabular-nums">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <BadgeCheck className="w-4 h-4 text-[#0a1b34] group-hover:text-[#9f791e] shrink-0" />
                    </div>
                    <h4 className="text-sm font-bold text-[#0a1b34] group-hover:text-[#9f791e] transition-colors">
                      {feat.title}
                    </h4>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {feat.description}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0a1b34] group-hover:text-[#9f791e]">
                    <span>Open on Portal</span>
                    <ArrowUpRight className="w-3 h-3" />
                  </span>
                </a>
              ))}
            </div>
          </div>
        )}

        {/* Tab 2: B2C – Global Retail Shopping Mall */}
        {activeTab === 'b2c' && (
          <div className="p-6 sm:p-8 space-y-10">
            {/* B2C Header + Multi-Currency + Cart/Wishlist Status */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-slate-200">
              <div className="space-y-1">
                <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#9f791e] uppercase tracking-wide">
                  <Zap className="w-3.5 h-3.5" />
                  <span>Temu-Inspired Consumer Shopping Experience</span>
                </p>
                <h3 className="text-xl sm:text-2xl font-bold text-[#0a1b34]">
                  B2C Global Retail Mall — Daily Deals &amp; Flash Sales
                </h3>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 bg-slate-100 px-3 py-2 rounded-md border border-slate-200">
                  <Globe2 className="w-3.5 h-3.5 text-[#9f791e]" />
                  <span>Currency:</span>
                  <select
                    value={currency.code}
                    onChange={(e) => {
                      const next =
                        MARKETPLACE_CURRENCIES.find((c) => c.code === e.target.value) ??
                        MARKETPLACE_CURRENCIES[0];
                      setCurrency(next);
                    }}
                    className="bg-transparent font-bold text-[#0a1b34] focus:outline-none cursor-pointer"
                  >
                    {MARKETPLACE_CURRENCIES.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </label>

                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0a1b34] bg-slate-100 px-3 py-2 rounded-md border border-slate-200">
                  <Heart className="w-3.5 h-3.5 text-rose-600" />
                  <span>Wishlist: {wishlist.length}</span>
                </span>

                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#050f1e] bg-[#ffcf33] px-3 py-2 rounded-md">
                  <ShoppingCart className="w-3.5 h-3.5" />
                  <span>Cart: {cartCount}</span>
                </span>
              </div>
            </div>

            {/* Interactive Flash Sale / Daily Deals Product Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {B2C_SAMPLE_DEALS.map((deal) => {
                const isWished = wishlist.includes(deal.id);
                const discountPct = Math.round(
                  ((deal.originalUsd - deal.priceUsd) / deal.originalUsd) * 100,
                );
                const qtyInCart = cart[deal.id] ?? 0;

                return (
                  <article
                    key={deal.id}
                    className="group rounded-xl border border-slate-200 hover:border-[#C9A44C] bg-white overflow-hidden flex flex-col justify-between shadow-sm transition-colors"
                  >
                    <div>
                      <div className="relative aspect-[4/3] bg-[#0a1b34] overflow-hidden">
                        <img
                          src={deal.image}
                          alt={deal.title}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
                        />
                        <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-md bg-[#050f1e]/90 text-[#ffcf33] text-[11px] font-bold">
                          {deal.tag} · -{discountPct}%
                        </span>
                        <button
                          type="button"
                          onClick={() => toggleWishlist(deal.id)}
                          aria-label={isWished ? 'Remove from wishlist' : 'Add to wishlist'}
                          className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/95 hover:bg-white flex items-center justify-center shadow-sm cursor-pointer"
                        >
                          <Heart
                            className={`w-4 h-4 ${
                              isWished ? 'fill-rose-600 text-rose-600' : 'text-slate-700'
                            }`}
                          />
                        </button>
                      </div>

                      <div className="p-4 space-y-2">
                        <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500">
                          <span className="font-semibold text-[#9f791e]">{deal.category}</span>
                          <span className="inline-flex items-center gap-1 font-semibold text-[#0a1b34]">
                            <Star className="w-3 h-3 fill-[#ffcf33] text-[#ffcf33]" />
                            {deal.rating} ({deal.reviews})
                          </span>
                        </div>
                        <h4 className="text-sm font-bold text-[#0a1b34] leading-snug line-clamp-2">
                          {deal.title}
                        </h4>
                        <div className="flex items-baseline gap-2 pt-1">
                          <span className="font-mono text-lg font-bold text-[#0a1b34] tabular-nums">
                            {formatPrice(deal.priceUsd)}
                          </span>
                          <span className="font-mono text-xs text-slate-400 line-through tabular-nums">
                            {formatPrice(deal.originalUsd)}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500">{deal.shippingNote}</p>
                      </div>
                    </div>

                    <div className="p-4 pt-0 space-y-2">
                      <button
                        type="button"
                        onClick={() => addToCart(deal.id)}
                        className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-[#0a1b34] hover:bg-[#132d54] text-white text-xs font-bold rounded-md transition-colors cursor-pointer"
                      >
                        <ShoppingCart className="w-3.5 h-3.5 text-[#ffcf33]" />
                        <span>{qtyInCart > 0 ? `Add More (${qtyInCart} in Cart)` : 'Add to Cart'}</span>
                      </button>
                      <a
                        href={portalLink('global-mart', { action: 'shop', item: deal.id })}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full inline-flex items-center justify-center gap-1 text-[11px] font-semibold text-[#9f791e] hover:text-[#0a1b34] underline underline-offset-2"
                      >
                        <span>Buy Now on Portal</span>
                        <ArrowUpRight className="w-3 h-3" />
                      </a>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Cart Preview + Coupon Code Bar */}
            <div className="rounded-xl bg-[#071529] text-white border border-[#C9A44C]/40 p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1">
                <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#ffcf33]">
                  <Tag className="w-3.5 h-3.5" />
                  <span>Preview Cart &amp; Coupon Code (Try: WBC10 for 10% off)</span>
                </p>
                <div className="text-sm text-slate-200">
                  Items: <strong className="text-white">{cartCount}</strong> · Estimated Total:{' '}
                  <strong className="font-mono text-[#ffcf33] tabular-nums">
                    {formatPrice(finalTotalUsd)}
                  </strong>
                  {couponApplied && (
                    <span className="ml-2 text-xs text-emerald-400 font-semibold">
                      (WBC10 applied · 10% saved)
                    </span>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="Enter code (WBC10)"
                  className="px-3 py-2 text-xs bg-white/10 text-white placeholder:text-slate-400 border border-white/20 rounded-md focus:border-[#ffcf33] focus:outline-none w-44"
                />
                <button
                  type="button"
                  onClick={handleApplyCoupon}
                  className="px-4 py-2 bg-white/15 hover:bg-white/25 text-white text-xs font-bold rounded-md cursor-pointer"
                >
                  Apply Coupon
                </button>
                <a
                  href={portalLink('global-mart', {
                    action: 'cart',
                    ...(couponApplied ? { coupon: 'WBC10' } : {}),
                  })}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#C9A44C] hover:bg-[#d9b65c] text-[#050f1e] text-xs font-bold rounded-md whitespace-nowrap"
                >
                  <span>Checkout on Portal</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            {/* All 14 B2C Retail Features */}
            <div className="space-y-4">
              <h4 className="text-lg font-bold text-[#0a1b34]">
                All 14 B2C Global Retail Mall Features
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
                {B2C_RETAIL_FEATURES.map((feat) => (
                  <a
                    key={feat.title}
                    href={portalLink('global-mart', { action: feat.portalAction })}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group rounded-lg border border-slate-200 hover:border-[#C9A44C] bg-slate-50/70 hover:bg-white p-3.5 transition-colors space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#0a1b34] group-hover:text-[#9f791e]">
                        {feat.title}
                      </span>
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#9f791e] shrink-0" />
                    </div>
                    <p className="text-[11px] text-slate-600 leading-relaxed">
                      {feat.description}
                    </p>
                  </a>
                ))}
              </div>
            </div>

            {/* Quick Order Tracking / Returns Support Row */}
            <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-slate-200 text-xs">
              <a
                href={portalLink('global-mart', { action: 'order-tracking' })}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md border border-slate-300 hover:border-[#0a1b34] text-[#0a1b34] font-semibold"
              >
                <Truck className="w-3.5 h-3.5 text-[#9f791e]" />
                <span>Order Tracking</span>
              </a>
              <a
                href={portalLink('global-mart', { action: 'returns' })}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md border border-slate-300 hover:border-[#0a1b34] text-[#0a1b34] font-semibold"
              >
                <RefreshCw className="w-3.5 h-3.5 text-[#9f791e]" />
                <span>Returns &amp; Refund Requests</span>
              </a>
              <a
                href={portalLink('global-mart', { action: 'messages' })}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md border border-slate-300 hover:border-[#0a1b34] text-[#0a1b34] font-semibold"
              >
                <MessageSquare className="w-3.5 h-3.5 text-[#9f791e]" />
                <span>Customer &amp; Seller Support</span>
              </a>
              <span className="inline-flex items-center gap-1.5 text-slate-500 ml-auto">
                <ShieldCheck className="w-4 h-4 text-[#9f791e]" />
                <span>Live orders &amp; payments processed securely at www.wbcportal.com</span>
              </span>
            </div>
          </div>
        )}

        {/* Tab 3: C. Product Categories (Lightweight Table) */}
        {activeTab === 'categories' && (
          <div className="p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div className="space-y-1">
                <p className="text-xs font-bold text-[#9f791e] uppercase tracking-wide">
                  B2B Wholesale &amp; B2C Retail Taxonomy
                </p>
                <h3 className="text-xl sm:text-2xl font-bold text-[#0a1b34]">
                  Marketplace Product Categories
                </h3>
              </div>
              <span className="text-xs text-slate-500">
                Linked to all 50 full sector directories below
              </span>
            </div>

            <div className="overflow-x-auto rounded-lg border border-slate-200">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-[#0B1F3A] text-[#ebd189]">
                  <tr>
                    <th className="py-3 px-4 font-bold">Category</th>
                    <th className="py-3 px-4 font-bold">Marketplace Products</th>
                    <th className="py-3 px-4 font-bold">Typical B2B MOQ</th>
                    <th className="py-3 px-4 font-bold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {CORE_MARKETPLACE_CATEGORIES.map((cat) => (
                    <tr key={cat.id} className="hover:bg-slate-50">
                      <td className="py-3 px-4 font-bold text-[#0a1b34]">{cat.category}</td>
                      <td className="py-3 px-4 text-slate-600">{cat.products}</td>
                      <td className="py-3 px-4 font-mono text-xs text-slate-700">{cat.b2bMoq}</td>
                      <td className="py-3 px-4 text-right whitespace-nowrap space-x-3">
                        <button
                          type="button"
                          onClick={() => onSelectCategoryNum(cat.sampleCatNum)}
                          className="text-xs font-bold text-[#0a1b34] hover:text-[#9f791e] cursor-pointer"
                        >
                          Filter Listings
                        </button>
                        <a
                          href={portalLink('global-mart', { category: cat.id })}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-bold text-[#9f791e] hover:text-[#0a1b34]"
                        >
                          <span>Explore</span>
                          <ArrowUpRight className="w-3 h-3" />
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

function FactoryIcon({ className }: { className?: string }) {
  return <Globe2 className={className} />;
}
