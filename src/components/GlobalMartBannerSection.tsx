import { useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Briefcase,
  Building2,
  Factory,
  Globe2,
  Handshake,
  PackageCheck,
  ShoppingBag,
  ShoppingCart,
  Store,
  Truck,
  Users,
} from 'lucide-react';
import marketplaceImg from '../assets/images/wbc_marketplace_tech_fashion_1797958255357.jpg';
import marketplaceAntiquesImg from '../assets/images/wbc_marketplace_antiques_1797958964750.jpg';
import {
  MARKETPLACE_PARTICIPANT_GROUPS,
  type MarketplaceRoleId,
} from '../data/programPagesData';
import { portalLink } from '../data/wbcData';

interface GlobalMartBannerSectionProps {
  onOpenGlobalMart: () => void;
  onOpenExhibition?: () => void;
}

const ROLE_ICON_MAP: Record<MarketplaceRoleId, typeof ShoppingBag> = {
  buyer: ShoppingCart,
  manufacturer: Factory,
  wholesaler: Truck,
  retailer: Store,
  'importer-exporter': Globe2,
  investor: Handshake,
  'service-provider': Briefcase,
  customer: Users,
};

export function GlobalMartBannerSection({
  onOpenGlobalMart,
  onOpenExhibition,
}: GlobalMartBannerSectionProps) {
  const [techImgFailed, setTechImgFailed] = useState(false);
  const [antiquesImgFailed, setAntiquesImgFailed] = useState(false);
  const marketplacePortalUrl = portalLink('global-mart');

  return (
    <section
      id="global-mart-banner"
      aria-labelledby="marketplace-showcase-heading"
      className="bg-[#f8f6f0] py-20 lg:py-28 border-b border-slate-200/80"
    >
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Centered Header */}
        <div className="max-w-3xl mx-auto text-center space-y-3">
          <p className="text-[11px] font-semibold text-[#9f791e] tracking-[0.18em] uppercase">
            Global Digital Trade Platform · 100 Countries · 1,000 Cities
          </p>
          <h2
            id="marketplace-showcase-heading"
            className="font-display text-3xl sm:text-[2.5rem] font-semibold text-[#0a1b34] tracking-tight leading-[1.15]"
          >
            WBC International Marketplace
          </h2>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            A unified global digital marketplace connecting international buyers, manufacturers, wholesalers, retail sellers, importers &amp; exporters, investors, professional service providers, and individual customers worldwide.
          </p>
        </div>

        {/* Premium Navy, Gold & White Showcase Banner */}
        <article className="bg-[#0B1F3A] text-white rounded-xl overflow-hidden border border-[#C9A44C]/35 shadow-lg">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
            {/* Left Dual Showcase Gallery: Modern Tech/Fashion + Antique & Heritage Collection */}
            <div className="lg:col-span-5 p-4 sm:p-5 bg-[#071529] flex flex-col gap-4 justify-center">
              <div className="relative aspect-[16/9] rounded-lg overflow-hidden border border-white/10 bg-[#0B1F3A]">
                {!techImgFailed ? (
                  <img
                    src={marketplaceImg}
                    alt="Electronics, AI robot, garments, cosmetics, ladies shoes, handbag, smart TV, solar panel, and electric scooter representing WBC International Marketplace"
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    onError={() => setTechImgFailed(true)}
                    className="w-full h-full object-cover object-center"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#0B1F3A] via-[#132f57] to-[#071529]">
                    <ShoppingBag className="w-16 h-16 text-[#C9A44C]/70" aria-hidden="true" />
                  </div>
                )}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#050f1e]/85 to-transparent"
                />
                <span className="absolute bottom-2.5 left-3 text-[11px] font-semibold text-[#e8d193] tracking-wide">
                  Electronics · Robotics · Fashion · Cosmetics · Solar &amp; EV
                </span>
              </div>

              <div className="relative aspect-[16/9] rounded-lg overflow-hidden border border-[#C9A44C]/30 bg-[#0B1F3A]">
                {!antiquesImgFailed ? (
                  <img
                    src={marketplaceAntiquesImg}
                    alt="Museum-grade antique brassware, porcelain vase, celestial armillary globe, carved wooden chest, and gold pocket watch representing WBC International Marketplace Antique Collection"
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    onError={() => setAntiquesImgFailed(true)}
                    className="w-full h-full object-cover object-center"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#0B1F3A] via-[#132f57] to-[#071529]">
                    <Store className="w-16 h-16 text-[#C9A44C]/70" aria-hidden="true" />
                  </div>
                )}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#050f1e]/85 to-transparent"
                />
                <span className="absolute bottom-2.5 left-3 text-[11px] font-semibold text-[#e8d193] tracking-wide">
                  Antique &amp; Heritage Products · Brassware · Porcelain · Collectibles
                </span>
              </div>
            </div>

            {/* Right Content Column: Platform Objective + All 8 Connected Groups */}
            <div className="lg:col-span-7 p-6 sm:p-8 lg:p-9 flex flex-col justify-between gap-6">
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 text-[#C9A44C]">
                    <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#071529] border border-[#C9A44C]/50 shrink-0">
                      <Building2 className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <span className="text-xs font-semibold tracking-wide text-[#e8d193]">
                      Buy • Sell • Wholesale • Retail • Import • Export • Invest
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-300">
                    <PackageCheck className="w-3.5 h-3.5 text-[#ebd189]" aria-hidden="true" />
                    <span>50 Global Categories</span>
                  </span>
                </div>

                <div className="space-y-2">
                  <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white leading-tight">
                    One Global Digital Platform Connecting Every Trade Participant
                  </h3>
                  <p className="text-sm text-slate-200 leading-relaxed max-w-[64ch]">
                    The objective is to establish WBC as a global digital platform connecting B2B trade, direct-to-consumer shopping, investment partnerships, and professional services through <strong>www.wbcportal.com</strong>.
                  </p>
                </div>

                {/* All 8 Connected Marketplace Participant Groups */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  {MARKETPLACE_PARTICIPANT_GROUPS.map((group) => {
                    const RoleIcon = ROLE_ICON_MAP[group.id];
                    return (
                      <a
                        key={group.id}
                        href={portalLink('global-mart', { action: group.portalAction })}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group rounded-lg bg-white/[0.04] hover:bg-white/[0.09] border border-white/10 hover:border-[#C9A44C]/60 p-3 transition-colors flex items-start gap-2.5"
                      >
                        <span className="mt-0.5 inline-flex items-center justify-center w-8 h-8 rounded-md bg-[#071529] border border-[#C9A44C]/35 text-[#ebd189] shrink-0">
                          <RoleIcon className="w-4 h-4" aria-hidden="true" />
                        </span>
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-white group-hover:text-[#ebd189] transition-colors leading-snug">
                            {group.title}
                          </div>
                          <p className="text-[11px] text-slate-300 leading-relaxed mt-0.5 line-clamp-2">
                            {group.description}
                          </p>
                        </div>
                      </a>
                    );
                  })}
                </div>
              </div>

              <div className="pt-5 border-t border-white/15 flex flex-wrap items-center justify-between gap-3">
                <a
                  href={marketplacePortalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#C9A44C] hover:bg-[#d9b65c] text-[#0B1F3A] text-xs sm:text-sm font-bold rounded-md transition-colors whitespace-nowrap shrink-0"
                >
                  <span>EXPLORE MARKETPLACE</span>
                  <ArrowUpRight className="w-4 h-4 shrink-0" />
                </a>

                <button
                  type="button"
                  onClick={onOpenGlobalMart}
                  className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-white hover:text-[#e8d193] underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Open Full Marketplace Page (50 Categories)</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                </button>
              </div>
            </div>
          </div>
        </article>

        {/* B2B Wholesale + B2C Retail Mall + Exhibition Link Strip */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <button
            type="button"
            onClick={onOpenGlobalMart}
            className="text-left rounded-xl bg-white hover:border-[#C9A44C] border border-slate-200 p-5 transition-colors space-y-2 shadow-sm cursor-pointer"
          >
            <p className="text-[11px] font-bold text-[#9f791e] uppercase tracking-wide">
              A. B2B · Wholesale Business Marketplace
            </p>
            <h3 className="text-base font-bold text-[#0B1F3A]">
              Factory Profiles, MOQ, Bulk Pricing &amp; RFQ
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Verified suppliers, manufacturer registration, sample orders, buyer-to-supplier messaging, and our 10-step Pakistan → China LED sourcing workflow.
            </p>
          </button>

          <button
            type="button"
            onClick={onOpenGlobalMart}
            className="text-left rounded-xl bg-white hover:border-[#C9A44C] border border-slate-200 p-5 transition-colors space-y-2 shadow-sm cursor-pointer"
          >
            <p className="text-[11px] font-bold text-[#9f791e] uppercase tracking-wide">
              B. B2C · Global Retail Shopping Mall
            </p>
            <h3 className="text-base font-bold text-[#0B1F3A]">
              Daily Deals, Flash Sales, Cart, Wishlist &amp; Multi-Currency
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Consumer shopping across major product categories, plus <strong>Real Estate, Houses, Shops, Free Rent &amp; OLX-style Services</strong> managed inside the Marketplace.
            </p>
          </button>

          <div className="rounded-xl bg-[#050f1e] text-white border border-[#C9A44C]/45 p-5 flex flex-col justify-between gap-3 shadow-sm">
            <div className="space-y-1.5">
              <p className="text-[11px] font-bold text-[#ffcf33] uppercase tracking-wide">
                Live Virtual Exhibition Link
              </p>
              <h3 className="text-base font-bold text-white">
                Exhibition = Advertisement · Marketplace = Trading
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Exhibitors advertise booths in the 24/7 Exhibition and run all product pricing, RFQs, and retail orders inside the Marketplace.
              </p>
            </div>
            {onOpenExhibition && (
              <button
                type="button"
                onClick={onOpenExhibition}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#ffcf33] hover:text-[#fff1a8] cursor-pointer self-start"
              >
                <span>Open Live Virtual Exhibition</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
