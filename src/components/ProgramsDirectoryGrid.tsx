import { ArrowRight, ArrowUpRight, ImageIcon } from 'lucide-react';
import { DEDICATED_PAGES, type PageRoute } from '../data/programPagesData';
import { PORTAL_BASE_URL } from '../data/wbcData';
import { type AdSlotId, buildAdPortalBookingUrl } from '../data/adSlotsData';
import { getActiveCloudFlyers, type CloudMediaItem } from '../data/adminMediaStore';
import {
  RotatingFlyerCarousel,
  SMALL_FLYER_ROTATION_SECONDS,
} from './RotatingFlyerCarousel';

const PROGRAM_PORTAL_PATHS: Partial<Record<PageRoute, string>> = {
  'global-jobs': '/jobs',
  'life-partner': '/life-partner',
  events: '/events',
  'global-expo': '/global-expo',
  'live-virtual-exhibition': '/virtual-exhibition',
  membership: '/membership',
  'referral-program': '/referral-program',
  ambassadors: '/ambassadors',
  'joint-venture': '/joint-venture',
  'corporate-partners': '/discount-partners',
  coordinators: '/city-coordinators',
  'service-providers': '/service-providers',
  'franchise-sales': '/franchise',
  'student-internship': '/student-internship',
  'study-abroad': '/study-abroad',
  'global-mart': '/marketplace',
  advertising: '/advertising-rates',
  'ad-booking': '/to-let-booking',
  'legal-terms': '/legal-terms',
  'vip-service-providers': '/presidential-vip',
  'investor-collaboration': '/investor-collaboration',
};

interface ProgramsDirectoryGridProps {
  onNavigate: (page: PageRoute) => void;
  cloudMedia?: CloudMediaItem[];
}

const DIRECTORY_FLYER_SLOTS: { id: AdSlotId; slotNumber: string; title: string; subtitle: string }[] = [
  {
    id: 'flyer-5',
    slotNumber: '5',
    title: 'Small Flyer 5 (Above Membership)',
    subtitle: 'Up to 100 rotating ads · 30s page flip · Hover/touch to pause.',
  },
  {
    id: 'flyer-6',
    slotNumber: '6',
    title: 'Small Flyer 6 (Above Membership)',
    subtitle: 'Up to 100 rotating ads · 30s page flip · Hover/touch to pause.',
  },
  {
    id: 'flyer-16',
    slotNumber: '7',
    title: 'Small Flyer 7 (Above Membership)',
    subtitle: 'Up to 100 rotating ads · 30s page flip · Hover/touch to pause.',
  },
];

export function ProgramsDirectoryGrid({
  onNavigate,
  cloudMedia = [],
}: ProgramsDirectoryGridProps) {
  return (
    <section id="partnerships" className="bg-white py-20 lg:py-28 border-b border-slate-200/80">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-14">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#9f791e] mb-2.5">
            Dedicated Program Pages &amp; Marketplace
          </p>
          <h2 className="font-display text-3xl sm:text-[2.5rem] font-semibold text-[#0a1b34] tracking-tight leading-[1.15]">
            Explore WBC International Programs &amp; Marketplace
          </h2>
          <p className="mt-4 text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl">
            Open any dedicated page below for complete sector lists, fee schedules, responsibilities, eligibility criteria, and official registration links to <strong className="text-[#0a1b34] font-semibold">www.wbcportal.com</strong>.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {DEDICATED_PAGES.map((page, idx) => {
            const portalPath = PROGRAM_PORTAL_PATHS[page.id] ?? '';
            return (
              <article
                key={page.id}
                className="group p-6 rounded-xl border transition-all duration-200 flex flex-col justify-between gap-6 bg-[#f8f6f0]/75 text-slate-900 border-slate-200/90 hover:border-[#c59b38]/85 hover:bg-white hover:shadow-[0_12px_28px_-18px_rgba(10,27,52,0.28)]"
              >
                <button
                  type="button"
                  onClick={() => onNavigate(page.id)}
                  className="text-left cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2 pb-3 mb-4 border-b border-slate-200/80">
                    <span className="font-mono text-xs font-semibold tabular-nums text-[#9f791e]">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="text-[11px] truncate text-slate-500 font-medium">
                      {page.kicker}
                    </span>
                  </div>

                  <h3 className="font-display text-xl font-semibold leading-snug text-[#0a1b34] group-hover:text-[#9f791e] transition-colors">
                    {page.shortTitle}
                  </h3>
                  <p className="mt-2.5 text-[13px] leading-relaxed text-slate-600">
                    {page.description}
                  </p>
                </button>

                <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-200/70">
                  <button
                    type="button"
                    onClick={() => onNavigate(page.id)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-[#0a1b34] hover:text-[#9f791e] transition-colors cursor-pointer"
                  >
                    <span>Open Full Page</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </button>
                  <a
                    href={`${PORTAL_BASE_URL}${portalPath}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-[#0a1b34] underline underline-offset-4 decoration-slate-300 hover:decoration-[#c59b38] transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>Portal</span>
                    <ArrowUpRight className="w-3 h-3" />
                  </a>
                </div>
              </article>
            );
          })}

          {/* Three separate Small Flyer cards (Small Flyer 5, 6 & 7) filling the remaining 3 grid columns */}
          {DIRECTORY_FLYER_SLOTS.map((slot) => {
            const slotFlyers = getActiveCloudFlyers(cloudMedia, slot.id);
            const slotBookingUrl = buildAdPortalBookingUrl({ slot: slot.id });
            return (
              <article
                key={slot.id}
                aria-label={`TO LET Small Flyer ${slot.slotNumber}`}
                className="bg-[#050f1e] text-white rounded-lg border border-[#1c3b67] p-4 flex flex-col justify-between gap-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-1.5 text-[11px] text-slate-300">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#ebd189] whitespace-nowrap">
                    <ImageIcon className="w-3.5 h-3.5 shrink-0" />
                    <span>TO LET · Small Flyer {slot.slotNumber}</span>
                  </span>
                  <span className="font-mono tabular-nums text-white font-semibold whitespace-nowrap">
                    30s · $100 / PKR 25k
                  </span>
                </div>

                <div className="flex-1 flex flex-col justify-center">
                  <RotatingFlyerCarousel
                    items={slotFlyers}
                    fallbackTitle={slot.title}
                    fallbackSubtitle={slot.subtitle}
                    aspectClass="aspect-[16/9]"
                    rotationSeconds={SMALL_FLYER_ROTATION_SECONDS}
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                  <a
                    href={slotBookingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#c59b38] hover:bg-[#d9b65c] text-[#050f1e] text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>Book Flyer {slot.slotNumber}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                  <a
                    href={slotBookingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-[#ebd189] hover:text-white underline underline-offset-4 whitespace-nowrap shrink-0"
                  >
                    <span>Portal</span>
                    <ArrowUpRight className="w-3 h-3" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
