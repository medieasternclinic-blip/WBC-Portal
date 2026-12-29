import {
  ArrowRight,
  ArrowUpRight,
  Bot,
  Box,
  Building2,
  Crown,
  Globe2,
  KeyRound,
  Layers,
  Tv,
} from 'lucide-react';
import {
  ECOSYSTEM_14_MODULES,
  GLOBAL_LIVE_PILLARS,
  SSO_8_ACCOUNTS,
  WBC_GLOBAL_LIVE_META,
} from '../data/globalLiveData';
import { EXHIBITION_CATEGORIES, LVE_IMAGES } from '../data/liveExhibitionData';
import type { ExhibitorRecord } from '../data/liveExhibitionStore';
import type { PageRoute } from '../data/programPagesData';
import { portalLink } from '../data/wbcData';
import { CountryFlag } from './CountryFlag';

interface LiveVirtualExhibitionHomeSectionProps {
  approvedExhibitors: ExhibitorRecord[];
  onOpenExhibition: (initialTab?: string) => void;
  onOpenExhibitor: (slug: string) => void;
  onOpenMarketplace?: () => void;
  onNavigate?: (page: PageRoute) => void;
}

export function LiveVirtualExhibitionHomeSection({
  approvedExhibitors,
  onOpenExhibition,
  onOpenExhibitor,
  onOpenMarketplace,
  onNavigate,
}: LiveVirtualExhibitionHomeSectionProps) {
  const featuredCategories = EXHIBITION_CATEGORIES.slice(0, 6);
  const featuredCompanies = approvedExhibitors.filter((e) => e.isFeatured).slice(0, 3);
  const displayCompanies =
    featuredCompanies.length > 0 ? featuredCompanies : approvedExhibitors.slice(0, 3);
  const showcaseProducts = approvedExhibitors
    .flatMap((ex) =>
      (ex.productImages || []).slice(0, 2).map((imgUrl, idx) => ({
        id: `${ex.id}-${idx}`,
        imgUrl,
        companyName: ex.companyName,
        slug: ex.slug,
        country: ex.country,
        countryCode: ex.countryCode,
        category: ex.category,
      })),
    )
    .slice(0, 4);

  const handlePillar = (target: 'expo-3d' | 'live-tv' | 'marketplace') => {
    if (target === 'expo-3d') {
      onOpenExhibition('3d');
    } else if (target === 'live-tv') {
      onOpenExhibition('tv');
    } else if (onOpenMarketplace) {
      onOpenMarketplace();
    } else if (onNavigate) {
      onNavigate('global-mart');
    }
  };

  return (
    <section
      id="live-virtual-exhibition"
      aria-label="WBC Global Live — World Business Expo & Live Show"
      className="bg-black text-white py-16 lg:py-20 border-b border-white/10"
    >
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Main WBC GLOBAL LIVE Hero Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between gap-6">
            <div className="space-y-3.5">
              <p className="text-xs font-bold text-[#ffcf33] tracking-widest uppercase">
                {WBC_GLOBAL_LIVE_META.brandTitle} · {WBC_GLOBAL_LIVE_META.projectType}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.65rem] font-bold text-white leading-tight tracking-tight">
                {WBC_GLOBAL_LIVE_META.headline}
              </h2>
              <p className="text-sm sm:text-base font-semibold text-[#ebd189]">
                {WBC_GLOBAL_LIVE_META.tagline}
              </p>
              <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed max-w-2xl">
                {WBC_GLOBAL_LIVE_META.businessModel} — Issued by{' '}
                <strong className="text-white">{WBC_GLOBAL_LIVE_META.issuedBy}</strong>. Existing WBC data, accounts, and programs stay fully preserved inside one unified live ecosystem.
              </p>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-xs text-neutral-300">
                <span className="inline-flex items-center gap-1.5">
                  <Box className="w-4 h-4 text-[#ffcf33]" />
                  <span>3D + 2D Virtual Expo</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Tv className="w-4 h-4 text-[#ffcf33]" />
                  <span>10 Live Business TV Shows</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-[#ebd189]" />
                  <span>50 Industry Halls</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Globe2 className="w-4 h-4 text-[#ebd189]" />
                  <span>100 Countries · 1,000 Cities</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Building2 className="w-4 h-4 text-[#ebd189]" />
                  <span>{approvedExhibitors.length} Approved Exhibitors</span>
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => onOpenExhibition('3d')}
                className="inline-flex items-center gap-2 px-5 py-3 bg-[#C9A44C] hover:bg-[#d9b65c] text-black text-xs sm:text-sm font-bold rounded-md transition-colors cursor-pointer whitespace-nowrap"
              >
                <Box className="w-4 h-4" />
                <span>Enter 3D Virtual Expo</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenExhibition('halls')}
                className="inline-flex items-center gap-2 px-4 py-3 bg-white/10 hover:bg-white/20 border border-white/25 text-white text-xs sm:text-sm font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>2D Halls (50)</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenExhibition('tv')}
                className="inline-flex items-center gap-1.5 px-4 py-3 bg-red-600/90 hover:bg-red-600 text-white text-xs sm:text-sm font-bold rounded-md transition-colors cursor-pointer whitespace-nowrap"
              >
                <Tv className="w-4 h-4" />
                <span>Live Business TV</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenExhibition('category:REAL ESTATE & PROPERTY EXPO')}
                className="inline-flex items-center gap-1.5 px-4 py-3 bg-[#173664] hover:bg-[#1f4680] border border-[#C9A44C]/50 text-[#ffcf33] text-xs font-bold rounded-md transition-colors cursor-pointer whitespace-nowrap"
              >
                <Building2 className="w-4 h-4 shrink-0" />
                <span>Real Estate (Hall 36)</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-white/10 text-xs">
              <button
                type="button"
                onClick={() => onOpenExhibition('vip')}
                className="inline-flex items-center gap-1.5 font-semibold text-[#ffcf33] hover:text-white cursor-pointer"
              >
                <Crown className="w-3.5 h-3.5" />
                <span>VIP Lounge &amp; 3D Booth</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenExhibition('sso')}
                className="inline-flex items-center gap-1.5 font-semibold text-slate-200 hover:text-[#ffcf33] cursor-pointer"
              >
                <KeyRound className="w-3.5 h-3.5 text-[#ffcf33]" />
                <span>Single Sign-On (8 Accounts)</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenExhibition('assistant')}
                className="inline-flex items-center gap-1.5 font-semibold text-slate-200 hover:text-[#ffcf33] cursor-pointer"
              >
                <Bot className="w-3.5 h-3.5 text-[#ffcf33]" />
                <span>AI Business Assistant</span>
              </button>
              <a
                href={portalLink('exhibition')}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[#ebd189] hover:text-white underline underline-offset-4 ml-auto"
              >
                <span>Book Stall on Portal</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onOpenExhibition('3d')}
            className="lg:col-span-6 relative rounded-xl overflow-hidden border border-[#C9A44C]/45 bg-[#0a0a0a] min-h-[280px] lg:min-h-[360px] group cursor-pointer text-left"
            aria-label="Enter WBC Global Live 3D Virtual Exhibition"
          >
            <img
              src={LVE_IMAGES.heroHall}
              alt="WBC Global Live 3D Virtual Exhibition convention center"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center group-hover:scale-[1.03] transition-transform duration-300"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/30 to-transparent"
            />
            <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-3">
              <div>
                <div className="text-sm sm:text-base font-bold text-white">
                  Interactive 3D Convention Center + Free Video Meetings
                </div>
                <div className="text-xs text-[#ffcf33]">
                  Main Atrium · Country Pavilions · Avatar Navigation · Live Booth Calls
                </div>
              </div>
              <span className="inline-flex items-center gap-1 px-3.5 py-2 bg-[#C9A44C] text-black text-xs font-bold rounded shrink-0">
                <span>Enter 3D</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </button>
        </div>

        {/* 3 Major Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {GLOBAL_LIVE_PILLARS.map((pillar) => (
            <article
              key={pillar.num}
              className="rounded-xl bg-[#0b1629] border border-white/12 hover:border-[#C9A44C] p-5 flex flex-col justify-between gap-4 transition-colors"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs font-bold">
                  <span className="font-mono text-[#ffcf33]">PILLAR {pillar.num}</span>
                  <span className="text-[11px] text-slate-400">{pillar.subtitle}</span>
                </div>
                <h3 className="text-lg font-bold text-white leading-snug">{pillar.title}</h3>
                <p className="text-xs text-slate-300 leading-relaxed">{pillar.description}</p>
              </div>
              <button
                type="button"
                onClick={() => handlePillar(pillar.target)}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#ffcf33] hover:text-white cursor-pointer self-start"
              >
                <span>{pillar.actionLabel}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </article>
          ))}
        </div>

        {/* 14 Ecosystem Sections Compact Directory */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-2 border-b border-white/15 pb-3">
            <div>
              <p className="text-[11px] font-bold text-[#ffcf33] uppercase tracking-wide">
                Unified Digital Business Ecosystem
              </p>
              <h3 className="text-lg sm:text-xl font-bold text-white">
                14 Core Modules · One Single Sign-On ({SSO_8_ACCOUNTS.length} Roles)
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onOpenExhibition('sso')}
              className="text-xs font-bold text-[#ffcf33] hover:text-white inline-flex items-center gap-1 cursor-pointer"
            >
              <span>Open WBC Single Sign-On</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-2.5">
            {ECOSYSTEM_14_MODULES.map((mod) =>
              mod.portalAction ? (
                <a
                  key={mod.id}
                  href={portalLink(mod.portalAction)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-lg bg-[#111827] hover:bg-[#17233a] border border-white/10 hover:border-[#C9A44C] p-3 text-left transition-colors space-y-0.5"
                >
                  <div className="text-[11px] font-bold text-white leading-snug">{mod.title}</div>
                  <div className="text-[10px] text-slate-400 leading-snug">{mod.subtitle}</div>
                </a>
              ) : (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => {
                    if (mod.lveTab) onOpenExhibition(mod.lveTab);
                    else if (mod.route && onNavigate) onNavigate(mod.route);
                  }}
                  className="rounded-lg bg-[#111827] hover:bg-[#17233a] border border-white/10 hover:border-[#C9A44C] p-3 text-left transition-colors cursor-pointer space-y-0.5"
                >
                  <div className="text-[11px] font-bold text-white leading-snug">{mod.title}</div>
                  <div className="text-[10px] text-slate-400 leading-snug">{mod.subtitle}</div>
                </button>
              ),
            )}
          </div>
        </div>

        {/* Featured Exhibition Categories */}
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3 border-b border-white/15 pb-3">
            <h3 className="text-base sm:text-lg font-bold text-white">Featured Categories</h3>
            <button
              type="button"
              onClick={() => onOpenExhibition('categories')}
              className="text-xs font-semibold text-[#ebd189] hover:text-white inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <span>All 50 Categories</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
            {featuredCategories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => onOpenExhibition(`category:${cat.name}`)}
                className="group bg-[#111111] border border-white/10 hover:border-[#C9A44C] rounded-lg overflow-hidden text-left transition-colors cursor-pointer flex flex-col"
                title={`${cat.num}. ${cat.name} — ${cat.description}`}
              >
                <div className="aspect-[16/10] bg-black overflow-hidden relative">
                  <img
                    src={cat.image}
                    alt={cat.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-300"
                  />
                  <span className="absolute top-2 left-2 font-mono text-[10px] font-bold bg-black/85 text-[#ebd189] border border-[#C9A44C]/60 rounded px-1.5 py-0.5 leading-none">
                    {cat.num}
                  </span>
                </div>
                <div className="p-3 flex-1 flex flex-col justify-between gap-1">
                  <h4 className="text-[11px] sm:text-xs font-bold text-white group-hover:text-[#ebd189] leading-snug line-clamp-1">
                    {cat.name.replace(/ EXPO$/i, '')}
                  </h4>
                  <p className="text-[10px] text-neutral-400 line-clamp-1">{cat.description}</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Live Featured Exhibitors & Products */}
        {(displayCompanies.length > 0 || showcaseProducts.length > 0) && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
            {displayCompanies.length > 0 && (
              <div className="space-y-3">
                <h3 className="text-base font-bold text-white">Featured Companies</h3>
                <div className="space-y-2.5">
                  {displayCompanies.map((ex) => (
                    <button
                      key={ex.id}
                      type="button"
                      onClick={() => onOpenExhibitor(ex.slug)}
                      className="w-full flex items-center gap-3.5 p-3.5 rounded-lg bg-[#111111] border border-white/10 hover:border-[#C9A44C] text-left cursor-pointer transition-colors"
                    >
                      <CountryFlag
                        code={ex.countryCode}
                        label={ex.country}
                        className="w-7 h-5 rounded-[2px] shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-bold text-white truncate">
                          {ex.companyName}
                        </div>
                        <div className="text-xs text-neutral-300 truncate">
                          {ex.category} · {ex.city}, {ex.country}
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-[#ebd189] shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {showcaseProducts.length > 0 && (
              <div className="space-y-3">
                <h3 className="text-base font-bold text-white">Featured Products</h3>
                <div className="grid grid-cols-2 gap-3">
                  {showcaseProducts.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => onOpenExhibitor(p.slug)}
                      className="rounded-lg overflow-hidden bg-[#111111] border border-white/10 hover:border-[#C9A44C] text-left cursor-pointer transition-colors"
                    >
                      <div className="aspect-[16/10] bg-black">
                        <img
                          src={p.imgUrl}
                          alt={`${p.companyName} product showcase`}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="p-2.5">
                        <div className="text-xs font-bold text-white truncate">
                          {p.companyName}
                        </div>
                        <div className="text-[11px] text-neutral-300 truncate">{p.category}</div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
