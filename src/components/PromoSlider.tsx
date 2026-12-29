import type { MouseEvent } from 'react';
import { ArrowRight, ArrowUpRight, CalendarClock, Globe2 } from 'lucide-react';
import { portalLink } from '../data/wbcData';
import { WHATSAPP_URL, WhatsAppIcon } from './WhatsAppIcon';
import conferenceImg from '../assets/images/wbc_leadership_conference_1797959560059.jpg';
import expoImg from '../assets/images/wbc_international_expo_1797959558361.jpg';

interface PromoSliderProps {
  onOpenEvents?: () => void;
  onOpenGlobalExpo?: () => void;
  onOpenLeadership?: () => void;
}

const EVENT_FLYERS = [
  {
    id: 'leadership-conference' as const,
    status: 'Under Process · Date Not Announced',
    region: 'Europe · Asia · Americas · Africa · Pakistan · Qatar',
    title: 'World Business Leadership Competition, Conference & Seminar',
    subtitle: '10 International Award Categories · Executive Seminars, Global CEOs & Startups',
    image: conferenceImg,
    cta: 'Register & Nominate',
    portalHref: portalLink('events', { event: 'leadership-conference' }),
    pageHref: '/events',
    detailsLabel: 'Open Events & Conference Page',
  },
  {
    id: 'wbc-international-expo' as const,
    status: 'Under Process · Date Not Announced',
    region: 'Europe · Asia · Americas · Africa · Pakistan · Qatar',
    title: 'WBC International – Global Expo',
    subtitle: '50 Global Industry Exhibition Categories · View Full Details on Expo Page',
    image: expoImg,
    cta: 'Book Stall via Portal',
    portalHref: portalLink('events', { event: 'wbc-international-expo' }),
    pageHref: '/global-expo',
    detailsLabel: 'Open Global Expo Page',
  },
];

export function PromoSlider({
  onOpenEvents,
  onOpenGlobalExpo,
  onOpenLeadership,
}: PromoSliderProps) {
  const handleOpenHub = (e: MouseEvent) => {
    if (!onOpenEvents) return;
    e.preventDefault();
    onOpenEvents();
  };

  const handleOpenCard = (e: MouseEvent, id: 'leadership-conference' | 'wbc-international-expo') => {
    const fn = id === 'wbc-international-expo' ? onOpenGlobalExpo : onOpenLeadership;
    if (!fn) return;
    e.preventDefault();
    fn();
  };

  return (
    <section
      id="events"
      aria-label="Upcoming Global Events"
      className="bg-[#f8f6f0] border-b border-slate-200/80 py-14 lg:py-20"
    >
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 mb-8">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#9f791e] mb-2">
              Official Flagship Events in the World
            </p>
            <h2 className="font-display text-3xl sm:text-[2.25rem] font-semibold text-[#0a1b34] tracking-tight leading-tight">
              Upcoming Global Events
            </h2>
          </div>

          <a
            href="/events"
            onClick={handleOpenHub}
            className="inline-flex items-center gap-1.5 px-4.5 py-2.5 bg-[#0a1b34] hover:bg-[#11294b] text-[#ebd189] text-xs font-semibold tracking-wide rounded-md transition-colors cursor-pointer whitespace-nowrap self-start sm:self-auto"
          >
            <span>Events, Competitions &amp; Conferences</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>

        {/* Two Side-by-Side Flagship Event Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {EVENT_FLYERS.map((ev) => (
            <article
              key={ev.id}
              className="group bg-white border border-slate-200/90 hover:border-[#c59b38]/80 hover:shadow-[0_14px_34px_-20px_rgba(10,27,52,0.28)] rounded-xl overflow-hidden flex flex-col justify-between transition-all duration-200"
            >
              <a
                href={ev.pageHref}
                onClick={(e) => handleOpenCard(e, ev.id)}
                className="relative bg-[#061224] aspect-[16/10] overflow-hidden w-full block cursor-pointer"
                aria-label={`${ev.detailsLabel} for ${ev.title}`}
              >
                <img
                  src={ev.image}
                  alt={ev.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center group-hover:scale-[1.03] transition-transform duration-500 ease-out"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#050f1e]/55 to-transparent pointer-events-none"
                />
              </a>

              <div className="p-5 sm:p-6 flex flex-col justify-between gap-4 flex-1">
                <div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-medium text-[#9f791e] mb-2">
                    <span className="inline-flex items-center gap-1">
                      <CalendarClock className="w-3.5 h-3.5 shrink-0" />
                      {ev.status}
                    </span>
                    <a
                      href={ev.pageHref}
                      onClick={(e) => handleOpenCard(e, ev.id)}
                      className="inline-flex items-center gap-1 text-slate-600 hover:text-[#9f791e] transition-colors"
                    >
                      <Globe2 className="w-3.5 h-3.5 shrink-0 text-[#9f791e]" />
                      <span>{ev.region}</span>
                    </a>
                  </div>

                  <h3 className="font-display text-xl font-semibold text-[#0a1b34] leading-snug">
                    <a
                      href={ev.pageHref}
                      onClick={(e) => handleOpenCard(e, ev.id)}
                      className="hover:text-[#9f791e] transition-colors"
                    >
                      {ev.title}
                    </a>
                  </h3>
                  <p className="text-xs text-slate-600 mt-1">
                    <a
                      href={ev.pageHref}
                      onClick={(e) => handleOpenCard(e, ev.id)}
                      className="hover:text-[#0a1b34] hover:underline underline-offset-2 transition-colors"
                    >
                      {ev.subtitle}
                    </a>
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2.5">
                  <a
                    href={ev.portalHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0a1b34] hover:bg-[#11294b] text-white text-xs font-semibold rounded-md transition-colors whitespace-nowrap"
                  >
                    <span>{ev.cta}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-[#ebd189]" />
                  </a>
                  <a
                    href={ev.pageHref}
                    onClick={(e) => handleOpenCard(e, ev.id)}
                    className="inline-flex items-center gap-1 px-3.5 py-2 border border-slate-300 hover:border-[#c59b38] bg-white text-[#0a1b34] text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <span>{ev.detailsLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                  <a
                    href={WHATSAPP_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#25D366]/40 bg-[#25D366]/5 hover:bg-[#25D366]/10 text-[#0a1b34] text-xs font-semibold rounded-md transition-colors whitespace-nowrap"
                  >
                    <WhatsAppIcon className="w-3.5 h-3.5 shrink-0" />
                    <span>WhatsApp Desk</span>
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
