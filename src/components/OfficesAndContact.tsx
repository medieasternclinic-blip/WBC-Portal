import { ArrowRight, ArrowUpRight, ExternalLink, ImageIcon, Mail, MapPin, Phone } from 'lucide-react';
import {
  ASSETS,
  GLOBAL_OFFICES,
  OFFICIAL_INBOX_EMAIL,
  SOCIAL_LINKS,
  officeMailtoHref,
  portalLink,
} from '../data/wbcData';
import { type AdSlotId, buildAdPortalBookingUrl } from '../data/adSlotsData';
import { getActiveCloudFlyers, type CloudMediaItem } from '../data/adminMediaStore';
import { CountryFlag } from './CountryFlag';
import {
  LARGE_FLYER_ROTATION_SECONDS,
  MEDIUM_FLYER_ROTATION_SECONDS,
  RotatingFlyerCarousel,
} from './RotatingFlyerCarousel';
import { MemberAdDiscountStrip } from './MemberAdDiscountStrip';
import { WHATSAPP_DISPLAY, WHATSAPP_URL, WhatsAppIcon } from './WhatsAppIcon';

const PORTAL_ACTION_LINKS = [
  { label: 'Membership Registration', href: () => portalLink('membership') },
  { label: 'Advertising Booking', href: () => portalLink('advertise') },
  { label: 'Live Virtual Exhibition', href: () => portalLink('exhibition') },
  { label: 'Global Marketplace', href: () => portalLink('marketplace') },
  { label: 'Events, Competitions & Conferences', href: () => portalLink('events') },
  { label: 'Jobs Portal & Employers', href: () => portalLink('jobs') },
  { label: 'Life Partner Portal', href: () => portalLink('life-partner') },
  { label: 'Student Innovation & Internship', href: () => portalLink('innovation-forum') },
];

const PORTAL_BOTTOM_FLYER_SLOTS: { id: AdSlotId; slotNumber: string; title: string; subtitle: string }[] = [
  {
    id: 'flyer-14',
    slotNumber: '16',
    title: 'Medium Flyer 16 (Below WBC Portal Hub)',
    subtitle: 'Featured Medium size · Up to 100 rotating ads · 50s page flip · Hover/touch to pause.',
  },
  {
    id: 'flyer-15',
    slotNumber: '17',
    title: 'Medium Flyer 17 (Below WBC Portal Hub)',
    subtitle: 'Featured Medium size · Up to 100 rotating ads · 50s page flip · Hover/touch to pause.',
  },
];

interface OfficesAndContactProps {
  onBookSlot?: (slotId: AdSlotId) => void;
  cloudMedia?: CloudMediaItem[];
}

export function OfficesAndContact({ cloudMedia = [] }: OfficesAndContactProps) {

  return (
    <section id="contact" className="bg-white py-20 lg:py-28">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#9f791e] mb-2.5">
            International Offices &amp; Coordination Desks
          </p>
          <h2 className="font-display text-3xl sm:text-[2.5rem] font-semibold text-[#0a1b34] tracking-tight leading-[1.15]">
            Global Presence &amp; Contact
          </h2>
        </div>

        {/* All 6 Verified Regional Office Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-14">
          {GLOBAL_OFFICES.map((office) => (
            <article
              key={office.id}
              className="p-6 rounded-xl border flex flex-col justify-between gap-4 bg-[#f8f6f0]/75 hover:bg-white text-slate-900 border-slate-200/90 hover:border-[#c59b38]/80 hover:shadow-[0_12px_28px_-18px_rgba(10,27,52,0.24)] transition-all duration-200"
            >
              <div>
                <div className="flex items-center justify-between gap-3 mb-3">
                  <div className="flex items-center gap-2.5">
                    <CountryFlag code={office.countryCode} label={office.country} className="w-7 h-5 rounded-[2px] shadow-xs" />
                    <span className="font-display font-semibold text-lg text-[#0a1b34]">
                      {office.country}
                    </span>
                  </div>
                  {office.isHeadOffice && (
                    <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#9f791e] text-right">
                      Global Head Office
                    </span>
                  )}
                </div>

                <h3 className="text-sm font-semibold text-[#9f791e]">
                  {office.isHeadOffice ? 'WBC International (Private) Limited' : office.officeTitle}
                </h3>
                {office.licenseNote && (
                  <p className="text-xs text-slate-500 mt-1 italic">{office.licenseNote}</p>
                )}

                <p className="text-sm mt-3 leading-relaxed flex items-start gap-2 text-slate-700">
                  <MapPin className="w-4 h-4 shrink-0 mt-0.5 text-[#c59b38]" />
                  <span>{office.address}</span>
                </p>
              </div>

              <div className="pt-4 border-t border-slate-200 text-xs space-y-1.5 text-slate-600">
                {(office.phone || office.whatsapp) && (
                  <div className="flex items-center gap-2 font-mono tabular-nums">
                    {office.whatsapp ? (
                      <>
                        <WhatsAppIcon className="w-4 h-4 shrink-0" />
                        <a
                          href={`https://wa.me/${office.whatsapp.replace(/[^0-9]/g, '')}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-semibold text-[#128c45] hover:underline notranslate wbc-ltr-isolate"
                        >
                          WhatsApp: {office.whatsapp}
                        </a>
                      </>
                    ) : (
                      <>
                        <Phone className="w-3.5 h-3.5 text-[#c59b38] shrink-0" />
                        <span className="notranslate wbc-ltr-isolate">{office.phone}</span>
                      </>
                    )}
                  </div>
                )}
                {office.emails.map((em) => (
                  <div key={em} className="flex items-center gap-2">
                    <Mail className="w-3.5 h-3.5 text-[#c59b38] shrink-0" />
                    <a
                      href={officeMailtoHref(em)}
                      title={`Send directly to ${OFFICIAL_INBOX_EMAIL}`}
                      className="hover:underline text-[#0a1b34] notranslate wbc-ltr-isolate"
                    >
                      {em}
                    </a>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>

        {/* Large Flyer 3 (Up to 100 Ads · 1 Min / 60s Page Flip) */}
        <article className="mb-10 bg-[#050f1e] text-white rounded-lg border-2 border-[#c59b38]/80 p-6 sm:p-8 flex flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-300">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#ebd189] whitespace-nowrap">
              <ImageIcon className="w-4 h-4 shrink-0" />
              <span>TO LET · Large Flyer 3 · 100 Ads · 1 Min (60s) Page Flip</span>
            </span>
            <span className="font-mono tabular-nums text-white font-semibold whitespace-nowrap">
              $350 / £350 / €350 · PKR 95,000 / 30 Days
            </span>
          </div>

          <RotatingFlyerCarousel
            items={getActiveCloudFlyers(cloudMedia, 'flyer-double')}
            fallbackTitle="Large Flyer 3 — Featured Poster Space"
            fallbackSubtitle="Reserve this full-width large banner — supports up to 100 rotating ads (1 min / 60s page flip, pause on hover/touch)."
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
                href={buildAdPortalBookingUrl({ slot: 'flyer-double' })}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#c59b38] hover:bg-[#d9b65c] text-[#050f1e] text-xs font-semibold rounded-md transition-colors whitespace-nowrap"
              >
                <span>Book Large Flyer 3</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
              <a
                href={buildAdPortalBookingUrl({ slot: 'flyer-double' })}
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

        {/* Compact Map + Official QR Code Side-by-Side Strip + Contact Inquiry Form */}
        <div className="space-y-8">
          <div className="w-full border border-slate-200 rounded-lg bg-slate-50 p-4 sm:px-6 sm:py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
            {/* Left: Clean Mini Islamabad Map (no overlaid label, same size as QR) */}
            <a
              href="https://maps.google.com/?q=Sector+G+Commercial+Area+Avenue+3+Bahria+Enclave+Islamabad+Pakistan"
              target="_blank"
              rel="noopener noreferrer"
              title="Open Islamabad Office in Google Maps"
              className="w-24 h-24 rounded-md overflow-hidden border border-slate-200 bg-slate-100 shrink-0 block"
            >
              <iframe
                title="Sector G, Bahria Enclave, Islamabad Map"
                src="https://maps.google.com/maps?q=Sector%20G%20Commercial%20Area%20Avenue%203%20Bahria%20Enclave%20Islamabad%20Pakistan&t=&z=14&ie=UTF8&iwloc=&output=embed"
                width="100%"
                height="100%"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="border-0 w-full h-full pointer-events-none"
              />
            </a>

            {/* Middle: Official QR & Quick Access Text */}
            <div className="flex-1 min-w-0 text-center text-xs sm:text-sm text-slate-600 leading-snug space-y-1 px-2">
              <div className="font-bold text-[#0a1b34]">Scan Official WBC QR Code</div>
              <div className="text-xs break-words">
                Quick access to www.wbcintl.com &amp; www.wbcportal.com
              </div>
              <a
                href="https://maps.google.com/?q=Sector+G+Commercial+Area+Avenue+3+Bahria+Enclave+Islamabad+Pakistan"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#9f791e] hover:text-[#0a1b34]"
              >
                <span>Open Google Maps Directions</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>

            {/* Right: Official WBC QR Code */}
            <img
              src={ASSETS.qr}
              alt="WBC International Official QR Code"
              referrerPolicy="no-referrer"
              className="w-24 h-24 object-contain bg-white p-1.5 border border-slate-200 rounded-md shrink-0"
            />
          </div>

          {/* Official Portal Registration & Inquiry Hub (No Forms on wbcintl.com) */}
          <div className="border border-[#c59b38]/40 rounded-lg p-6 sm:p-8 bg-slate-50 flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <p className="text-xs font-semibold text-[#9f791e] tracking-wide uppercase">
                Central Portal · www.wbcportal.com
              </p>
              <h3 className="text-2xl font-bold text-[#0a1b34]">
                All Registrations, Bookings &amp; Applications via WBC Portal
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed max-w-3xl">
                To keep every application, payment, booking, and member record in one secure place, all forms are hosted directly on <strong>www.wbcportal.com</strong>. Choose any program below to apply, register, or submit your request on the official portal.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {PORTAL_ACTION_LINKS.map((item) => (
                <a
                  key={item.label}
                  href={item.href()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between gap-2 px-4 py-3 bg-white hover:bg-[#0a1b34] border border-slate-200 hover:border-[#0a1b34] rounded-md text-xs sm:text-sm font-semibold text-[#0a1b34] hover:text-white transition-colors"
                >
                  <span>{item.label}</span>
                  <ArrowUpRight className="w-4 h-4 text-[#9f791e] group-hover:text-[#fccd6f] shrink-0" />
                </a>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href={portalLink('membership')}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 bg-[#fccd6f] hover:bg-[#f2be56] text-[#050f1e] text-sm font-bold rounded-md transition-colors shadow-sm"
              >
                <span>Open www.wbcportal.com</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>
              <a
                href={`mailto:${OFFICIAL_INBOX_EMAIL}`}
                className="inline-flex items-center gap-2 px-5 py-3 border border-slate-300 bg-white hover:border-[#c59b38] text-[#0a1b34] text-sm font-semibold rounded-md transition-colors"
              >
                <Mail className="w-4 h-4 text-[#9f791e]" />
                <span className="notranslate wbc-ltr-isolate">{OFFICIAL_INBOX_EMAIL}</span>
              </a>
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 bg-[#25D366] hover:bg-[#1ebe5d] text-white text-sm font-semibold rounded-md transition-colors"
              >
                <WhatsAppIcon className="w-4 h-4 shrink-0" />
                <span>WhatsApp {WHATSAPP_DISPLAY}</span>
              </a>
            </div>

            {/* Social Media Links row */}
            <div className="pt-5 mt-5 border-t border-slate-200">
              <div className="text-xs font-semibold text-slate-600 mb-2.5">Official Channels</div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
                {SOCIAL_LINKS.map((s) => (
                  <a
                    key={s.name}
                    href={s.name === 'WhatsApp' ? WHATSAPP_URL : s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex items-center gap-1.5 font-medium underline underline-offset-4 ${
                      s.name === 'WhatsApp'
                        ? 'text-[#128c45] font-semibold hover:text-[#0f7438]'
                        : 'text-[#0a1b34] hover:text-[#9f791e]'
                    }`}
                  >
                    {s.name === 'WhatsApp' && <WhatsAppIcon className="w-4 h-4 shrink-0" />}
                    <span>{s.name === 'WhatsApp' ? `WhatsApp (${WHATSAPP_DISPLAY})` : s.name}</span>
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* 2 Medium Size TO LET Flyer Slots (Medium Flyer 16 & 17) below WBC Portal Hub */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {PORTAL_BOTTOM_FLYER_SLOTS.map((slot) => {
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
                      <span>Booking Portal</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
