import { ArrowRight, ArrowUpRight, Film, ImageIcon } from 'lucide-react';
import { type AdSlotId, buildAdPortalBookingUrl } from '../data/adSlotsData';
import { DEFAULT_PLAYLISTS } from '../data/videoPlaylistsStore';
import {
  cloudVideosToPlaylistItems,
  getActiveCloudFlyers,
  type CloudMediaItem,
} from '../data/adminMediaStore';
import { MultiVideoSlotPlayer } from './MultiVideoSlotPlayer';
import {
  MEDIUM_FLYER_ROTATION_SECONDS,
  RotatingFlyerCarousel,
} from './RotatingFlyerCarousel';
import { MemberAdDiscountStrip } from './MemberAdDiscountStrip';

interface ToLetVideoSlots34Props {
  onBookSlot: (slotId: AdSlotId) => void;
  onOpenAdvertising?: () => void;
  cloudMedia?: CloudMediaItem[];
}

const SLOTS_3_4: {
  slotId: AdSlotId;
  slotKey: string;
  slotNumber: string;
  title: string;
  subtitle: string;
}[] = [
  {
    slotId: 'video-10s-3',
    slotKey: 'slot-03',
    slotNumber: '3',
    title: 'WBC International — Business Class Video 3',
    subtitle: 'Plays 10 sec per video · Manage videos using the playlist button.',
  },
  {
    slotId: 'video-10s-4',
    slotKey: 'slot-04',
    slotNumber: '4',
    title: 'WBC International — Business Class Video 4',
    subtitle: 'Plays 10 sec per video · Manage videos using the playlist button.',
  },
];

const EXTRA_FLYER_SLOTS: { id: AdSlotId; slotNumber: string; title: string; subtitle: string }[] = [
  {
    id: 'flyer-12',
    slotNumber: '14',
    title: 'Medium Flyer 14 (Above Innovation Forum)',
    subtitle: 'Featured Medium size · Up to 100 rotating ads · 50s page flip · Hover/touch to pause.',
  },
  {
    id: 'flyer-13',
    slotNumber: '15',
    title: 'Medium Flyer 15 (Above Innovation Forum)',
    subtitle: 'Featured Medium size · Up to 100 rotating ads · 50s page flip · Hover/touch to pause.',
  },
];

export function ToLetVideoSlots34({ onOpenAdvertising, cloudMedia = [] }: ToLetVideoSlots34Props) {
  const portalUrl = buildAdPortalBookingUrl({ slot: 'video-10s-3' });

  return (
    <section
      id="to-let-videos-3-4"
      aria-label="Business Class Video 3 and 4 and Medium Flyer 14 and 15"
      className="bg-white py-12 lg:py-14 border-b border-slate-200"
    >
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-[#9f791e] tracking-wide mb-1">
              Homepage Advertising Space · Above Innovation Forum
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0a1b34] tracking-tight">
              Business Class Video 3 &amp; 4 · Medium Flyer 14 &amp; 15
            </h2>
          </div>
          <span className="text-xs text-slate-500">
            Videos: 100 slots · 10s loop | Flyers: 100 ads · 50s page flip
          </span>
        </div>

        {/* 2 Business Class Videos Side-by-Side */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {SLOTS_3_4.map((slot) => {
            const slotPortalUrl = buildAdPortalBookingUrl({ slot: slot.slotId });
            return (
              <article
                key={slot.slotId}
                className="flex flex-col bg-slate-50 border border-slate-200 rounded-lg overflow-hidden"
              >
                <MultiVideoSlotPlayer
                  slotKey={slot.slotKey}
                  slotLabel={`Business Class Video ${slot.slotNumber}`}
                  defaultItems={DEFAULT_PLAYLISTS[slot.slotKey]}
                  cloudItems={cloudVideosToPlaylistItems(cloudMedia, slot.slotId)}
                />

                <div className="p-4 sm:p-5 flex flex-col justify-between gap-3 flex-1">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] mb-1.5">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-[#9f791e] whitespace-nowrap">
                        <Film className="w-3.5 h-3.5 shrink-0" />
                        <span>Business Class Video {slot.slotNumber}</span>
                      </span>
                      <span className="font-mono tabular-nums text-[#0a1b34] font-semibold whitespace-nowrap">
                        10 sec · $250 / £250 / €250 · PKR 65,000 / 30 Days
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-[#0a1b34] leading-snug">{slot.title}</h3>
                    <p className="text-xs text-slate-600 mt-1">{slot.subtitle}</p>
                  </div>

                  <div className="pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
                    <a
                      href={slotPortalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#0a1b34] hover:bg-[#11294b] text-white text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0"
                    >
                      <span>Book Business Video {slot.slotNumber}</span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#ebd189]" />
                    </a>

                    <a
                      href={slotPortalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#0a1b34] hover:text-[#9f791e] underline underline-offset-4 whitespace-nowrap shrink-0"
                    >
                      <span>Booking Portal</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* 2 Rotating Medium Flyer Slots (Medium Flyer 14 & 15 — Up to 100 Ads · 50s Page Flip) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {EXTRA_FLYER_SLOTS.map((slot) => {
            const slotPortalUrl = buildAdPortalBookingUrl({ slot: slot.id });
            const slotFlyers = getActiveCloudFlyers(cloudMedia, slot.id);
            return (
              <article
                key={slot.id}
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
                    <span>Open Booking Portal</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>

        {/* Clean 5-Category Official Price Strip */}
        <div className="bg-[#0a1b34] text-white rounded-md px-5 py-4 space-y-3">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-x-4 gap-y-2.5 text-xs">
              <div>
                <div className="text-[11px] text-slate-300">Small Flyer</div>
                <div className="font-mono font-bold text-[#ebd189] tabular-nums">
                  $100 / £100 / €100 · PKR 25k
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-300">Medium Flyer</div>
                <div className="font-mono font-bold text-[#ebd189] tabular-nums">
                  $200 / £200 / €200 · PKR 50k
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-300">Large Flyer</div>
                <div className="font-mono font-bold text-white tabular-nums">
                  $350 / £350 / €350 · PKR 95k
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-300">Business Video</div>
                <div className="font-mono font-bold text-white tabular-nums">
                  $250 / £250 / €250 · PKR 65k
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[#ebd189]">Executive Video</div>
                <div className="font-mono font-bold text-[#ebd189] tabular-nums">
                  $500 / £500 / €500 · PKR 125k
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              {onOpenAdvertising && (
                <button
                  type="button"
                  onClick={onOpenAdvertising}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-white hover:text-[#ebd189] underline underline-offset-4 cursor-pointer whitespace-nowrap"
                >
                  <span>All Ad Rates</span>
                </button>
              )}
              <a
                href={portalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#c59b38] hover:bg-[#d9b65c] text-[#050f1e] text-xs font-semibold rounded-md transition-colors whitespace-nowrap"
              >
                <span>Register &amp; Pay</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
              <a
                href={portalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#ebd189] hover:text-white underline underline-offset-4 whitespace-nowrap"
              >
                <span>Booking Portal</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
          <MemberAdDiscountStrip theme="dark" compact />
        </div>
      </div>
    </section>
  );
}
