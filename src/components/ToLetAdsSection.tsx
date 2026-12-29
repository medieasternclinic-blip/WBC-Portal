import { ArrowRight, ArrowUpRight, Film, ImageIcon } from 'lucide-react';
import {
  type AdSlotId,
  FREE_WBC_VIDEOS,
  buildAdPortalBookingUrl,
} from '../data/adSlotsData';
import { DEFAULT_PLAYLISTS } from '../data/videoPlaylistsStore';
import {
  cloudVideosToPlaylistItems,
  getActiveCloudFlyers,
  type CloudMediaItem,
} from '../data/adminMediaStore';
import { MultiVideoSlotPlayer } from './MultiVideoSlotPlayer';
import {
  LARGE_FLYER_ROTATION_SECONDS,
  MEDIUM_FLYER_ROTATION_SECONDS,
  RotatingFlyerCarousel,
} from './RotatingFlyerCarousel';
import { MemberAdDiscountStrip } from './MemberAdDiscountStrip';

interface ToLetAdsSectionProps {
  onBookSlot: (slotId: AdSlotId) => void;
  onOpenAdvertising?: () => void;
  cloudMedia?: CloudMediaItem[];
}

const FLYER_SLOTS: { id: AdSlotId; slotNumber: string; title: string; subtitle: string }[] = [
  {
    id: 'flyer',
    slotNumber: '1',
    title: 'Medium Flyer 1 (Front Page)',
    subtitle: 'Featured Medium size · Up to 100 rotating ads · 50s page flip · Hover/touch to pause.',
  },
  {
    id: 'flyer-2',
    slotNumber: '2',
    title: 'Medium Flyer 2 (Front Page)',
    subtitle: 'Featured Medium size · Up to 100 rotating ads · 50s page flip · Hover/touch to pause.',
  },
];

export function ToLetAdsSection({ onOpenAdvertising, cloudMedia = [] }: ToLetAdsSectionProps) {
  const generalPortalUrl = buildAdPortalBookingUrl({});

  return (
    <section
      id="to-let"
      aria-label="TO LET Homepage Advertising Spaces"
      className="bg-[#f8fafc] py-12 lg:py-16 border-b border-slate-200"
    >
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Compact Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-7">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-[#9f791e] tracking-wide mb-1.5">
              Homepage Advertising Space · Available Now
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0a1b34] tracking-tight">
              Flyer Slot (Front Page) &amp; Business Class Video
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {onOpenAdvertising && (
              <button
                type="button"
                onClick={onOpenAdvertising}
                className="inline-flex items-center gap-1.5 px-4 py-2 border border-slate-300 bg-white hover:border-[#c59b38] text-[#0a1b34] text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>View Ad Rates</span>
              </button>
            )}
            <a
              href={generalPortalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#c59b38] hover:bg-[#d9b65c] text-[#050f1e] text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              <span>Register &amp; Book Slot</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
            <a
              href={generalPortalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0a1b34] hover:bg-[#11294b] text-white text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              <span>Booking Portal</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[#d9b65c]" />
            </a>
          </div>
        </div>

        {/* Portion 1: Rotating Front Page Medium Flyer Slots 1 & 2 (Up to 100 Ads · 50-Sec Page Flip) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {FLYER_SLOTS.map((slot) => {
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
                    <span>Open Booking Portal</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>

        {/* Clean 5-Category Official Rate Strip (Small · Medium · Large · Business Video · Executive Video) */}
        <div className="mt-4 bg-white border border-slate-200 rounded-md px-4 py-3.5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 lg:gap-0 lg:divide-x lg:divide-slate-200 text-xs">
          <div className="lg:pr-3 flex flex-col gap-0.5">
            <span className="font-semibold text-[#0a1b34]">Small Flyer Slot</span>
            <span className="font-mono font-bold text-[#9f791e] tabular-nums">
              $100 / £100 / €100 · PKR 25k
            </span>
            <span className="text-[11px] text-slate-500">100 Ads · 30s Flip · Hover Pause</span>
          </div>
          <div className="lg:px-3 flex flex-col gap-0.5">
            <span className="font-semibold text-[#0a1b34]">Medium Flyer Slot</span>
            <span className="font-mono font-bold text-[#9f791e] tabular-nums">
              $200 / £200 / €200 · PKR 50k
            </span>
            <span className="text-[11px] text-slate-500">100 Ads · 50s Flip · Hover Pause</span>
          </div>
          <div className="lg:px-3 flex flex-col gap-0.5">
            <span className="font-semibold text-[#0a1b34]">Large Flyer Slot</span>
            <span className="font-mono font-bold text-[#9f791e] tabular-nums">
              $350 / £350 / €350 · PKR 95k
            </span>
            <span className="text-[11px] text-slate-500">100 Ads · 1 Min (60s) · Hover Pause</span>
          </div>
          <div className="lg:px-3 flex flex-col gap-0.5">
            <span className="font-semibold text-[#0a1b34]">Business Class Video</span>
            <span className="font-mono font-bold text-[#9f791e] tabular-nums">
              $250 / £250 / €250 · PKR 65k
            </span>
            <span className="text-[11px] text-slate-500">100 Videos · 10s · Hover Pause</span>
          </div>
          <div className="lg:pl-3 flex flex-col gap-0.5">
            <span className="font-semibold text-[#9f791e]">Executive Class Video</span>
            <span className="font-mono font-bold text-[#0a1b34] tabular-nums">
              $500 / £500 / €500 · PKR 125k
            </span>
            <span className="text-[11px] text-slate-500">100 Videos · 10s · Hover Pause</span>
          </div>
        </div>

        <div className="mt-3 mb-9">
          <MemberAdDiscountStrip />
        </div>

        {/* Portion 2: Business Class Video 1 & 2 */}
        <div className="bg-white border border-slate-200 rounded-lg p-5 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 mb-5 border-b border-slate-200">
            <div>
              <h3 className="text-lg sm:text-xl font-bold text-[#0a1b34] tracking-tight">
                Business Class Video (10-Second Ad Space)
              </h3>
              <p className="text-xs text-slate-600 mt-0.5">
                Supports up to 100 rotating videos · Changes every 10 seconds · Pause on hover or touch.
              </p>
            </div>
            <div className="font-mono text-xs sm:text-sm font-bold text-[#9f791e] tabular-nums shrink-0">
              $250 / £250 / €250 · PKR 65,000 / 30 Days
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {FREE_WBC_VIDEOS.map((video) => {
              const slotKey = video.slotNumber === '1' ? 'slot-01' : 'slot-02';
              const slotPortalUrl = buildAdPortalBookingUrl({ slot: video.slotId });
              return (
                <article
                  key={video.slotId}
                  className="flex flex-col bg-slate-50 border border-slate-200 rounded-lg overflow-hidden"
                >
                  <MultiVideoSlotPlayer
                    slotKey={slotKey}
                    slotLabel={`Business Class Video ${video.slotNumber}`}
                    defaultItems={DEFAULT_PLAYLISTS[slotKey]}
                    cloudItems={cloudVideosToPlaylistItems(cloudMedia, video.slotId)}
                  />

                  <div className="p-4 sm:p-5 flex flex-col justify-between gap-4 flex-1">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 mb-1.5">
                        <span className="inline-flex items-center gap-1.5 font-semibold text-[#9f791e] whitespace-nowrap">
                          <Film className="w-3.5 h-3.5" />
                          <span>Business Class Video {video.slotNumber}</span>
                        </span>
                        <span className="font-mono tabular-nums text-[#0a1b34] font-semibold whitespace-nowrap">
                          10 sec · $250 / £250 / €250 · PKR 65,000 / 30 Days
                        </span>
                      </div>
                      <h4 className="text-base font-bold text-[#0a1b34] leading-snug">
                        {video.title}
                      </h4>
                    </div>

                    <div className="pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
                      <a
                        href={slotPortalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#0a1b34] hover:bg-[#11294b] text-white text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0"
                      >
                        <span>Book Business Video {video.slotNumber}</span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#ebd189]" />
                      </a>

                      <div className="flex items-center gap-3.5 text-xs">
                        <a
                          href={slotPortalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-semibold text-[#0a1b34] hover:text-[#9f791e] underline underline-offset-4 whitespace-nowrap shrink-0"
                        >
                          <span>Booking Portal</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </a>
                        <a
                          href={video.watchUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-slate-600 hover:text-[#0a1b34] underline underline-offset-4 whitespace-nowrap shrink-0"
                        >
                          Watch on YouTube
                        </a>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        {/* Portion 3: NEW TO LET · Large Flyer 2 (Directly below Business Class Videos 1 & 2, above Upcoming Global Events) */}
        <article
          id="large-flyer-2"
          aria-label="TO LET Large Flyer 2 above Upcoming Global Events"
          className="mt-8 bg-[#050f1e] text-white rounded-lg border-2 border-[#c59b38]/80 shadow-[0_12px_32px_rgba(5,15,30,0.16)] p-6 sm:p-8 flex flex-col gap-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-300">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#ebd189] whitespace-nowrap">
              <ImageIcon className="w-4 h-4 shrink-0" />
              <span>TO LET · Large Flyer 2 · 100 Ads · 1 Min (60s) Page Flip</span>
            </span>
            <span className="font-mono tabular-nums text-white font-semibold whitespace-nowrap">
              $350 / £350 / €350 · PKR 95,000 / 30 Days
            </span>
          </div>

          <RotatingFlyerCarousel
            items={getActiveCloudFlyers(cloudMedia, 'flyer-18')}
            fallbackTitle="Large Flyer 2 — Below Business Class Videos 1 & 2"
            fallbackSubtitle="Full-width TO LET banner directly above Upcoming Global Events — supports up to 100 rotating ads (1 min / 60s page flip, pause on hover/touch)."
            aspectClass="aspect-[21/9]"
            large
            rotationSeconds={LARGE_FLYER_ROTATION_SECONDS}
          />

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-300">
              <span className="font-mono font-bold text-[#ebd189] tabular-nums">
                Intl: $350 / £350 / €350 / 30 Days
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono font-bold text-white tabular-nums">
                Pakistan: PKR 95,000 / 30 Days
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <a
                href={buildAdPortalBookingUrl({ slot: 'flyer-18' })}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#c59b38] hover:bg-[#d9b65c] text-[#050f1e] text-xs font-semibold rounded-md transition-colors whitespace-nowrap"
              >
                <span>Book Large Flyer 2</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
              <a
                href={buildAdPortalBookingUrl({ slot: 'flyer-18' })}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 border border-white/25 hover:border-[#ebd189] text-white hover:text-[#ebd189] text-xs font-semibold rounded-md transition-colors whitespace-nowrap"
              >
                <span>Open Booking Portal</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          <MemberAdDiscountStrip theme="dark" compact />
        </article>
      </div>
    </section>
  );
}
