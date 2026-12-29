import { useState } from 'react';
import { ArrowRight, ArrowUpRight, ImageIcon, Sparkles } from 'lucide-react';
import { PORTAL_BASE_URL, portalLink, type ServiceCategory } from '../data/wbcData';
import {
  SERVICES_CATALOG_25,
  getServiceSlug,
  type ServiceCatalogEntry,
} from '../data/servicesDetailData';
import type { PageRoute } from '../data/programPagesData';
import { type AdSlotId, buildAdPortalBookingUrl } from '../data/adSlotsData';
import { getActiveCloudFlyers, type CloudMediaItem } from '../data/adminMediaStore';
import {
  RotatingFlyerCarousel,
  SMALL_FLYER_ROTATION_SECONDS,
} from './RotatingFlyerCarousel';
import { MemberAdDiscountStrip } from './MemberAdDiscountStrip';

const CATEGORIES: ServiceCategory[] = [
  'All',
  'Trade & Networking',
  'Corporate & Finance',
  'Digital & IT',
  'Programs & Events',
  'Advisory & Legal',
];

const SERVICE_25_FLYER: { id: AdSlotId; slotNumber: string; title: string; subtitle: string } = {
  id: 'flyer-8',
  slotNumber: '9',
  title: 'Small Flyer 9 (Beside Service 25)',
  subtitle: 'Up to 100 rotating ads · 30s page flip · Hover/touch to pause.',
};

const FLYER_10_PAIR: { id: AdSlotId; slotNumber: string; title: string; subtitle: string }[] = [
  {
    id: 'flyer-9',
    slotNumber: '10',
    title: 'Small Flyer 10 (Services Section)',
    subtitle: 'Up to 100 rotating ads · 30s page flip · Hover/touch to pause.',
  },
  {
    id: 'flyer-19',
    slotNumber: '10B',
    title: 'Small Flyer 10B (Beside Small Flyer 10)',
    subtitle: 'Up to 100 rotating ads · 30s page flip · Hover/touch to pause.',
  },
];

const EXTRA_SERVICE_FLYERS: { id: AdSlotId; slotNumber: string; title: string; subtitle: string }[] = [
  {
    id: 'flyer-10',
    slotNumber: '11',
    title: 'Small Flyer 11 (After Services)',
    subtitle: 'Up to 100 rotating ads · 30s page flip · Hover/touch to pause.',
  },
  {
    id: 'flyer-11',
    slotNumber: '12',
    title: 'Small Flyer 12 (After Services)',
    subtitle: 'Up to 100 rotating ads · 30s page flip · Hover/touch to pause.',
  },
  {
    id: 'flyer-17',
    slotNumber: '13',
    title: 'Small Flyer 13 (After Services)',
    subtitle: 'Up to 100 rotating ads · 30s page flip · Hover/touch to pause.',
  },
];

interface ServicesSectionProps {
  cloudMedia?: CloudMediaItem[];
  onNavigate?: (page: PageRoute) => void;
  onOpenService?: (serviceNumber: string) => void;
}

export function ServicesSection({
  cloudMedia = [],
  onNavigate,
  onOpenService,
}: ServicesSectionProps) {
  const [category, setCategory] = useState<ServiceCategory>('All');

  const isAll = category === 'All';
  const filtered = isAll
    ? SERVICES_CATALOG_25
    : SERVICES_CATALOG_25.filter((s) => s.category === category);
  const first24Services = isAll ? filtered.slice(0, 24) : filtered;
  const service25 = isAll ? filtered[24] : undefined;

  const openServiceEntry = (entry: ServiceCatalogEntry) => {
    if (entry.existingPage && onNavigate) {
      onNavigate(entry.existingPage);
    } else if (onOpenService) {
      onOpenService(entry.number);
    }
  };

  const renderServiceCard = (service: ServiceCatalogEntry, horizontal = false) => (
    <article
      key={service.number}
      className={`group bg-white border border-slate-200/90 hover:border-[#c59b38] rounded-xl overflow-hidden shadow-[0_6px_22px_-16px_rgba(5,15,30,0.3)] hover:shadow-[0_14px_32px_-18px_rgba(5,15,30,0.38)] transition-all flex flex-col ${
        horizontal ? 'h-full' : ''
      }`}
    >
      <button
        type="button"
        onClick={() => openServiceEntry(service)}
        className="relative block w-full aspect-[16/9] overflow-hidden bg-[#0a1b34] text-left cursor-pointer shrink-0"
        aria-label={`Open ${service.title}`}
      >
        <img
          src={service.image}
          alt={service.title}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#050f1e]/75 via-[#050f1e]/15 to-transparent"
        />
        <span className="absolute top-3 left-3 font-mono text-[11px] font-bold px-2.5 py-0.5 rounded bg-[#050f1e]/90 text-[#ebd189] border border-[#c59b38]/40 tabular-nums">
          {service.number}
        </span>
        {service.hasFreeAccess && (
          <span className="absolute top-3 right-3 inline-flex items-center gap-1 px-2.5 py-0.5 rounded bg-emerald-700/95 text-white text-[10px] font-semibold tracking-wide">
            <Sparkles className="w-3 h-3 shrink-0" />
            <span>Free Access</span>
          </span>
        )}
        <span className="absolute bottom-2.5 left-3 text-[11px] font-medium text-slate-100 drop-shadow">
          {service.category}
        </span>
      </button>

      <div className="p-5 flex flex-col justify-between gap-4 flex-1">
        <div>
          <button
            type="button"
            onClick={() => openServiceEntry(service)}
            className="text-left cursor-pointer"
          >
            <h3 className="font-display text-lg font-semibold text-[#0a1b34] group-hover:text-[#9f791e] transition-colors leading-snug">
              {service.title}
            </h3>
          </button>
          <p className="mt-2 text-[13px] text-slate-600 leading-relaxed">
            {service.shortDescription}
          </p>
          {service.number === '11' && onNavigate && (
            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px] font-semibold">
              {service.relatedPages.map((rel) => (
                <button
                  key={rel.label}
                  type="button"
                  onClick={() => onNavigate(rel.route)}
                  className="text-[#9f791e] hover:text-[#0a1b34] underline underline-offset-4 decoration-[#c59b38]/60 transition-colors cursor-pointer whitespace-nowrap"
                >
                  {rel.label} →
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => openServiceEntry(service)}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0a1b34] hover:text-[#9f791e] transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>{service.existingPage ? 'Open Flagship Page' : 'View Service Page'}</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#c59b38]" />
          </button>
          <a
            href={`${PORTAL_BASE_URL}/services/${getServiceSlug(service)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-[#0a1b34] underline underline-offset-4 decoration-slate-300 hover:decoration-[#c59b38] transition-colors whitespace-nowrap shrink-0"
          >
            <span>Portal</span>
            <ArrowUpRight className="w-3 h-3" />
          </a>
        </div>
      </div>
    </article>
  );

  const renderSmallFlyerCard = (slot: { id: AdSlotId; slotNumber: string; title: string; subtitle: string }) => {
    const slotPortalUrl = buildAdPortalBookingUrl({ slot: slot.id });
    const slotFlyers = getActiveCloudFlyers(cloudMedia, slot.id);
    return (
      <article
        key={slot.id}
        aria-label={`TO LET Small Flyer ${slot.slotNumber}`}
        className="bg-[#050f1e] text-white rounded-lg border border-[#1c3b67] p-4 flex flex-col justify-between gap-3 flex-1"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-300">
          <span className="inline-flex items-center gap-1.5 font-semibold text-[#ebd189] whitespace-nowrap">
            <ImageIcon className="w-3.5 h-3.5 shrink-0" />
            <span>TO LET · Small Flyer {slot.slotNumber}</span>
          </span>
          <span className="font-mono tabular-nums text-white font-semibold whitespace-nowrap">
            30s · $100 / PKR 25k
          </span>
        </div>

        <RotatingFlyerCarousel
          items={slotFlyers}
          fallbackTitle={slot.title}
          fallbackSubtitle={slot.subtitle}
          aspectClass="aspect-[16/9]"
          rotationSeconds={SMALL_FLYER_ROTATION_SECONDS}
        />

        <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
          <a
            href={slotPortalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#c59b38] hover:bg-[#d9b65c] text-[#050f1e] text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0"
          >
            <span>Book Small Flyer {slot.slotNumber}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
          <a
            href={slotPortalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs font-medium text-[#ebd189] hover:text-white underline underline-offset-4 whitespace-nowrap shrink-0"
          >
            <span>Booking Portal</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        </div>
      </article>
    );
  };

  return (
    <section id="services" className="bg-[#f8f6f0] py-20 lg:py-28 border-b border-slate-200/80">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#9f791e] mb-2.5">
              One Member · 25 Global Services
            </p>
            <h2 className="font-display text-3xl sm:text-[2.5rem] font-semibold text-[#0a1b34] tracking-tight leading-[1.15]">
              Our 25 Professional Services
            </h2>
            <p className="mt-4 text-sm sm:text-base text-slate-600 leading-relaxed">
              Every service now has its own dedicated page with complete details, visual previews, free website tools connected to Admin, and direct booking on www.wbcportal.com.
            </p>
          </div>

          <a
            href={portalLink('services')}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#0a1b34] hover:text-[#9f791e] underline decoration-[#c59b38]/60 underline-offset-4 whitespace-nowrap shrink-0 self-start lg:self-auto transition-colors"
          >
            <span>Access Services on WBC Portal</span>
            <ArrowUpRight className="w-4 h-4" />
          </a>
        </div>

        {/* Interactive Filter Controls */}
        <div className="flex flex-wrap items-center gap-2 mb-8 pb-6 border-b border-slate-300/60">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                category === cat
                  ? 'bg-[#0a1b34] text-[#ebd189]'
                  : 'bg-white border border-slate-200/90 text-slate-700 hover:border-[#c59b38] hover:text-[#0a1b34]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Services 1–24 (divisible by both 2 & 3 columns — zero empty gaps on any screen) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {first24Services.map((service) => renderServiceCard(service))}
        </div>

        {/* Balanced Rows After Service 24: (Service 25 + Small Flyer 9), (Small Flyer 10 + Small Flyer 10B), (Small Flyers 11, 12, 13) */}
        {isAll && service25 && (
          <div className="space-y-6 pt-6">
            {/* Row A: Service 25 + Small Flyer 9 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
              {renderServiceCard(service25, true)}
              {renderSmallFlyerCard(SERVICE_25_FLYER)}
            </div>

            {/* Row B: Small Flyer 10 + NEW Small Flyer 10B side-by-side (zero empty space!) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {FLYER_10_PAIR.map((slot) => renderSmallFlyerCard(slot))}
            </div>

            {/* Row C: Balanced 3-column strip: Small Flyer 11, 12 & 13 */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {EXTRA_SERVICE_FLYERS.map((slot) => renderSmallFlyerCard(slot))}
            </div>

            <div className="rounded-lg border border-[#1c3b67] bg-[#050f1e] text-white px-5 py-4 space-y-3">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-[11px] font-semibold text-[#ebd189] tracking-wide uppercase">
                    WBC Global Ad Network · 30-Day Monthly Rates
                  </p>
                  <p className="text-xs text-slate-300">
                    9 Small (30s), 9 Medium (50s) &amp; 3 Large (1 min) Flyer Slots · Up to 100 ads per slot · Pause on hover/touch.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-4 text-xs">
                  <span className="font-mono font-bold text-white tabular-nums">
                    Small: $100 / £100 / €100 · PKR 25k
                  </span>
                  <span className="font-mono font-bold text-[#ebd189] tabular-nums">
                    Medium: $200 / £200 / €200 · PKR 50k
                  </span>
                  <span className="font-mono font-bold text-white tabular-nums">
                    Large: $350 / £350 / €350 · PKR 95k
                  </span>
                  <a
                    href={buildAdPortalBookingUrl({})}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#c59b38] hover:bg-[#d9b65c] text-[#050f1e] text-xs font-bold rounded-md transition-colors whitespace-nowrap"
                  >
                    <span>Book Ad Slot</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
              <MemberAdDiscountStrip theme="dark" compact />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
