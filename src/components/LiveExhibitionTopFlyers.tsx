import { ArrowRight, ArrowUpRight, ImageIcon } from 'lucide-react';
import { type AdSlotId, buildAdPortalBookingUrl } from '../data/adSlotsData';
import { getActiveCloudFlyers, type CloudMediaItem } from '../data/adminMediaStore';
import {
  MEDIUM_FLYER_ROTATION_SECONDS,
  RotatingFlyerCarousel,
} from './RotatingFlyerCarousel';
import { MemberAdDiscountStrip } from './MemberAdDiscountStrip';

interface LiveExhibitionTopFlyersProps {
  cloudMedia?: CloudMediaItem[];
}

const EXHIBITION_TOP_FLYERS: {
  id: AdSlotId;
  slotNumber: string;
  title: string;
  subtitle: string;
}[] = [
  {
    id: 'flyer-3',
    slotNumber: '3',
    title: 'Medium Flyer 3 (Above Live Virtual Exhibition)',
    subtitle: 'Featured Medium size · Up to 100 rotating ads · 50s page flip · Hover/touch to pause.',
  },
  {
    id: 'flyer-4',
    slotNumber: '4',
    title: 'Medium Flyer 4 (Above Live Virtual Exhibition)',
    subtitle: 'Featured Medium size · Up to 100 rotating ads · 50s page flip · Hover/touch to pause.',
  },
];

export function LiveExhibitionTopFlyers({ cloudMedia = [] }: LiveExhibitionTopFlyersProps) {
  return (
    <section
      aria-label="TO LET Medium Flyer 3 and Medium Flyer 4 above Live Virtual Exhibition"
      className="bg-[#f8fafc] py-10 lg:py-12 border-b border-slate-200"
    >
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {EXHIBITION_TOP_FLYERS.map((slot) => {
            const slotPortalUrl = buildAdPortalBookingUrl({ slot: slot.id });
            const slotFlyers = getActiveCloudFlyers(cloudMedia, slot.id);
            return (
              <article
                key={slot.id}
                aria-label={`TO LET Medium Flyer ${slot.slotNumber}`}
                className="bg-[#050f1e] text-white rounded-lg border-2 border-[#c59b38]/80 shadow-[0_8px_24px_rgba(197,155,56,0.14)] p-5 sm:p-6 flex flex-col justify-between gap-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-300">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#ebd189] whitespace-nowrap">
                    <ImageIcon className="w-3.5 h-3.5 shrink-0" />
                    <span>TO LET · Medium Flyer {slot.slotNumber}</span>
                  </span>
                  <span className="font-mono tabular-nums text-white font-semibold whitespace-nowrap">
                    50s · $200 / £200 / €200 · PKR 50,000
                  </span>
                </div>

                <RotatingFlyerCarousel
                  items={slotFlyers}
                  fallbackTitle={slot.title}
                  fallbackSubtitle={slot.subtitle}
                  aspectClass="aspect-[4/3]"
                  rotationSeconds={MEDIUM_FLYER_ROTATION_SECONDS}
                />

                <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
                  <a
                    href={slotPortalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#c59b38] hover:bg-[#d9b65c] text-[#050f1e] text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>Book Medium Flyer {slot.slotNumber}</span>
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
          })}
        </div>
        <div className="mt-4">
          <MemberAdDiscountStrip compact />
        </div>
      </div>
    </section>
  );
}
