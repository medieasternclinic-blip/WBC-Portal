import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Mail,
  MessageSquare,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {
  getServiceSupportLinks,
  SERVICES_CATALOG_25,
  type ServiceCatalogEntry,
} from '../data/servicesDetailData';
import type { PageRoute } from '../data/programPagesData';
import { WHATSAPP_DISPLAY } from './WhatsAppIcon';

interface ServiceDetailPageProps {
  service: ServiceCatalogEntry;
  onBack: () => void;
  onNavigate: (page: PageRoute) => void;
  onOpenService: (serviceNumber: string) => void;
  onOpenAdmin: () => void;
}

export function ServiceDetailPage({
  service,
  onBack,
  onNavigate,
  onOpenService,
  onOpenAdmin,
}: ServiceDetailPageProps) {
  const support = getServiceSupportLinks(service);
  const currentIdx = SERVICES_CATALOG_25.findIndex((s) => s.number === service.number);
  const moreServices = SERVICES_CATALOG_25.filter((s) => s.number !== service.number).slice(
    Math.max(0, currentIdx - 1),
    Math.max(0, currentIdx - 1) + 4,
  );
  const displayMore =
    moreServices.length >= 3 ? moreServices : SERVICES_CATALOG_25.filter((s) => s.number !== service.number).slice(0, 4);

  return (
    <div className="min-h-screen bg-[#f8f6f0] text-slate-900">
      {/* Executive Hero Banner */}
      <section className="relative bg-[#050f1e] text-white overflow-hidden border-b border-[#c59b38]/30">
        <img
          src={service.image}
          alt={service.title}
          className="absolute inset-0 w-full h-full object-cover opacity-30"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#050f1e] via-[#050f1e]/92 to-[#050f1e]/60"
          aria-hidden="true"
        />

        <div className="relative max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-16 lg:pb-20">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#ebd189] hover:text-white transition-colors mb-8 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to All 25 Global Services</span>
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-5">
              <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.16em]">
                <span className="font-mono text-[#ebd189] tabular-nums">
                  Service {service.number} / 25
                </span>
                <span className="text-slate-500">·</span>
                <span className="text-slate-200">{service.category}</span>
                {service.hasFreeAccess && service.freeAccessLabel && (
                  <>
                    <span className="text-slate-500">·</span>
                    <span className="inline-flex items-center gap-1 text-emerald-300">
                      <Sparkles className="w-3 h-3" />
                      <span>{service.freeAccessLabel}</span>
                    </span>
                  </>
                )}
              </div>

              <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-white tracking-tight leading-[1.12]">
                {service.title}
              </h1>

              <p className="text-base sm:text-lg text-[#ebd189] font-medium leading-relaxed max-w-2xl">
                {service.tagline}
              </p>

              <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
                {service.overview}
              </p>

              <div className="pt-3 flex flex-wrap items-center gap-3">
                <a
                  href={support.portal}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-[#c59b38] hover:bg-[#d9b65c] text-[#050f1e] text-xs sm:text-sm font-bold tracking-wide rounded-md transition-colors shadow-md"
                >
                  <span>{service.portalLabel}</span>
                  <ArrowUpRight className="w-4 h-4" />
                </a>

                {service.freeActionRoute && (
                  <button
                    type="button"
                    onClick={() => onNavigate(service.freeActionRoute!)}
                    className="inline-flex items-center gap-2 px-5 py-3 bg-white/10 hover:bg-white/20 border border-white/25 text-white text-xs sm:text-sm font-semibold rounded-md transition-colors cursor-pointer"
                  >
                    <MessageSquare className="w-4 h-4 text-[#ebd189]" />
                    <span>Open Free Website Access</span>
                  </button>
                )}

                {service.adminModule && (
                  <button
                    type="button"
                    onClick={onOpenAdmin}
                    className="inline-flex items-center gap-2 px-5 py-3 border border-[#c59b38]/60 text-[#ebd189] hover:bg-[#c59b38]/15 text-xs sm:text-sm font-semibold rounded-md transition-colors cursor-pointer"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>Admin Control Panel</span>
                  </button>
                )}
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-300">
                <a
                  href={support.whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[#4ade80] hover:text-[#86efac] font-semibold"
                >
                  <span>WhatsApp Desk: {WHATSAPP_DISPLAY}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
                <a
                  href={support.email}
                  className="inline-flex items-center gap-1.5 text-slate-200 hover:text-[#ebd189]"
                >
                  <Mail className="w-3.5 h-3.5 text-[#c59b38]" />
                  <span>global@wbcintl.com</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-xl overflow-hidden border border-[#c59b38]/40 shadow-2xl bg-[#0a1b34]">
                <img
                  src={service.image}
                  alt={service.title}
                  className="w-full aspect-[16/10] object-cover"
                />
                <div className="px-5 py-4 border-t border-white/10 flex items-center justify-between gap-3 text-xs">
                  <span className="text-slate-300">Official Bookings &amp; Registration</span>
                  <a
                    href={support.portal}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono font-semibold text-[#ebd189] hover:text-white underline underline-offset-4 whitespace-nowrap"
                  >
                    www.wbcportal.com ↗
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Deliverables & Scope */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 pb-5 border-b border-slate-300/70">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#9f791e] mb-2">
              Service Scope &amp; Deliverables
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#0a1b34]">
              What Is Included
            </h2>
          </div>
          <a
            href={support.portal}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#0a1b34] hover:text-[#9f791e] underline decoration-[#c59b38]/70 underline-offset-4"
          >
            <span>Submit Request on Portal</span>
            <ArrowUpRight className="w-4 h-4" />
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {service.deliverables.map((item, idx) => (
            <div
              key={item.title}
              className="bg-white border border-slate-200/90 rounded-lg p-6 space-y-2.5 shadow-sm"
            >
              <div className="font-mono text-xs font-semibold text-[#9f791e] tabular-nums">
                {String(idx + 1).padStart(2, '0')}
              </div>
              <h3 className="font-display text-lg font-semibold text-[#0a1b34] leading-snug">
                {item.title}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">{item.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Who It's For + 4-Step Portal Process */}
      <section className="bg-white border-y border-slate-200/80 py-16 lg:py-20">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-5 space-y-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#9f791e]">
              Ideal Participants
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#0a1b34]">
              Who This Service Is Built For
            </h2>
            <ul className="space-y-3.5 pt-2">
              {service.idealFor.map((point) => (
                <li key={point} className="flex items-start gap-3 text-sm text-slate-700 leading-relaxed">
                  <span className="mt-0.5 w-5 h-5 rounded-full bg-[#0a1b34] text-[#ebd189] flex items-center justify-center shrink-0">
                    <Check className="w-3 h-3" strokeWidth={2.5} />
                  </span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>

            {service.relatedPages.length > 0 && (
              <div className="pt-6 border-t border-slate-200 space-y-2.5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">
                  Related Internal Programs
                </p>
                <div className="flex flex-wrap gap-2">
                  {service.relatedPages.map((rel) => (
                    <button
                      key={rel.label}
                      type="button"
                      onClick={() => onNavigate(rel.route)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#f8f6f0] hover:bg-[#0a1b34] text-[#0a1b34] hover:text-[#ebd189] border border-slate-300/70 rounded-md transition-colors cursor-pointer"
                    >
                      <span>{rel.label}</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-span-7 space-y-6">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#9f791e] mb-2">
                Simple 4-Step Process
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#0a1b34]">
                How to Book &amp; Access
              </h2>
            </div>

            <div className="divide-y divide-slate-200 border-t border-slate-200">
              {service.steps.map((st) => (
                <div key={st.step} className="py-5 flex items-start gap-5">
                  <span className="font-display text-2xl font-semibold text-[#9f791e] tabular-nums shrink-0 w-9">
                    {st.step}
                  </span>
                  <div>
                    <h3 className="text-base font-bold text-[#0a1b34]">{st.title}</h3>
                    <p className="mt-1 text-sm text-slate-600 leading-relaxed">{st.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Portal Booking CTA & Compliance Notice */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-8">
        <div className="rounded-xl bg-[#050f1e] text-white border border-[#c59b38]/40 p-8 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#ebd189]">
              Centralized Official Booking · www.wbcportal.com
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold">
              Ready to Get Started With {service.title}?
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Submit your inquiry, registration, or service booking securely through the official WBC International Portal.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href={support.portal}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#c59b38] hover:bg-[#d9b65c] text-[#050f1e] text-sm font-bold rounded-md transition-colors whitespace-nowrap"
            >
              <span>{service.portalLabel}</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
            <button
              type="button"
              onClick={() => onNavigate('chat')}
              className="inline-flex items-center gap-2 px-5 py-3 border border-white/25 hover:bg-white/10 text-white text-sm font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap"
            >
              <MessageSquare className="w-4 h-4 text-[#ebd189]" />
              <span>Ask in Live Chat</span>
            </button>
          </div>
        </div>

        {service.complianceNote && (
          <div className="rounded-lg bg-amber-50 border border-amber-200 px-5 py-4 flex items-start gap-3 text-xs text-amber-950 leading-relaxed">
            <ShieldCheck className="w-4 h-4 text-[#9f791e] shrink-0 mt-0.5" />
            <p>
              <strong>Important Notice:</strong> {service.complianceNote}
            </p>
          </div>
        )}

        {/* Explore More Services */}
        <div className="pt-6">
          <div className="flex items-center justify-between gap-4 mb-6">
            <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#0a1b34]">
              Explore More Global Services
            </h3>
            <button
              type="button"
              onClick={onBack}
              className="text-xs font-semibold text-[#9f791e] hover:text-[#0a1b34] underline underline-offset-4 cursor-pointer"
            >
              View All 25 →
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {displayMore.map((other) => (
              <button
                key={other.number}
                type="button"
                onClick={() => {
                  if (other.existingPage) onNavigate(other.existingPage);
                  else onOpenService(other.number);
                }}
                className="group bg-white border border-slate-200 hover:border-[#c59b38] rounded-lg overflow-hidden text-left transition-colors cursor-pointer flex flex-col"
              >
                <div className="aspect-[16/10] overflow-hidden bg-slate-100">
                  <img
                    src={other.image}
                    alt={other.title}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="p-4 flex flex-col gap-1.5 flex-1">
                  <span className="font-mono text-[10px] font-semibold text-[#9f791e] tabular-nums">
                    {other.number} · {other.category}
                  </span>
                  <div className="font-display text-sm font-semibold text-[#0a1b34] group-hover:text-[#9f791e] transition-colors leading-snug">
                    {other.title}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
