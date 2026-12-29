import { useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  ExternalLink,
  Layers,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {
  SERVICES_CATALOG_25,
  type AdminQuickModule,
} from '../data/servicesDetailData';
import type { PageRoute } from '../data/programPagesData';
import type { ServiceCategory } from '../data/wbcData';

const CATEGORIES: ServiceCategory[] = [
  'All',
  'Trade & Networking',
  'Corporate & Finance',
  'Digital & IT',
  'Programs & Events',
  'Advisory & Legal',
];

interface AdminServicesPanelProps {
  onSwitchAdminTab: (tab: AdminQuickModule) => void;
  onOpenPage?: (page: PageRoute) => void;
  onOpenService?: (serviceNumber: string) => void;
}

export function AdminServicesPanel({
  onSwitchAdminTab,
  onOpenPage,
  onOpenService,
}: AdminServicesPanelProps) {
  const [catFilter, setCatFilter] = useState<ServiceCategory>('All');
  const [accessFilter, setAccessFilter] = useState<'all' | 'free' | 'portal'>('all');

  const existingCount = SERVICES_CATALOG_25.filter((s) => Boolean(s.existingPage)).length;
  const newPagesCount = SERVICES_CATALOG_25.length - existingCount;
  const freeCount = SERVICES_CATALOG_25.filter((s) => s.hasFreeAccess).length;

  const filtered = SERVICES_CATALOG_25.filter((s) => {
    if (catFilter !== 'All' && s.category !== catFilter) return false;
    if (accessFilter === 'free' && !s.hasFreeAccess) return false;
    if (accessFilter === 'portal' && s.hasFreeAccess) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Executive Summary KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Global Services', value: SERVICES_CATALOG_25.length, tone: 'text-[#0a1b34]' },
          { label: 'Dedicated Service Pages', value: newPagesCount, tone: 'text-[#9f791e]' },
          { label: 'Existing Flagship Pages', value: existingCount, tone: 'text-[#0a1b34]' },
          { label: 'Free Website Features', value: freeCount, tone: 'text-emerald-700' },
        ].map((kpi) => (
          <div key={kpi.label} className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm">
            <div className="text-xs font-semibold text-slate-500">{kpi.label}</div>
            <div className={`font-display text-3xl font-bold mt-1.5 tabular-nums ${kpi.tone}`}>
              {kpi.value}
            </div>
          </div>
        ))}
      </div>

      {/* Quick Admin-Connected Free Modules */}
      <div className="bg-[#050f1e] text-white rounded-xl border border-[#c59b38]/40 p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5 text-[#ebd189]" />
            <h2 className="font-display text-lg font-semibold text-[#ebd189]">
              Free Modules Managed Directly Inside This Website Admin
            </h2>
          </div>
          <span className="text-[11px] text-slate-300">
            Paid bookings &amp; registrations run on <strong className="text-white">www.wbcportal.com</strong>
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          {[
            {
              title: 'Flyers & Videos Hub',
              desc: 'Upload free announcements or booked ads live.',
              tab: 'upload' as AdminQuickModule,
            },
            {
              title: 'Live Exhibition Stalls',
              desc: 'Approve & manage exhibitor company booths.',
              tab: 'exhibition' as AdminQuickModule,
            },
            {
              title: 'Business Directory',
              desc: 'Approve & edit Service 02 directory listings.',
              tab: 'directory' as AdminQuickModule,
            },
            {
              title: 'Real Estate & Rent',
              desc: 'Manage property & commercial classified listings.',
              tab: 'classifieds' as AdminQuickModule,
            },
          ].map((mod) => (
            <button
              key={mod.tab}
              type="button"
              onClick={() => onSwitchAdminTab(mod.tab)}
              className="p-4 rounded-lg bg-white/5 hover:bg-white/15 border border-white/15 text-left transition-colors cursor-pointer space-y-1"
            >
              <div className="font-bold text-[#ebd189] flex items-center justify-between gap-2">
                <span>{mod.title}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
              <p className="text-[11px] text-slate-300 leading-relaxed">{mod.desc}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white border border-slate-200 rounded-lg p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCatFilter(c)}
              className={`px-3 py-1.5 rounded text-xs font-semibold cursor-pointer transition-colors ${
                catFilter === c
                  ? 'bg-[#0a1b34] text-[#ebd189]'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {(
            [
              ['all', 'All (25)'],
              ['free', `Free Modules (${freeCount})`],
              ['portal', `Portal Only (${SERVICES_CATALOG_25.length - freeCount})`],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setAccessFilter(key)}
              className={`px-3 py-1.5 rounded text-[11px] font-semibold cursor-pointer ${
                accessFilter === key
                  ? 'bg-[#c59b38] text-[#050f1e]'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* All 25 Services Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((s) => (
          <article
            key={s.number}
            className="bg-white border border-slate-200 rounded-lg overflow-hidden shadow-sm flex flex-col"
          >
            <div className="relative aspect-[16/9] bg-slate-100 overflow-hidden">
              <img
                src={s.image}
                alt={s.title}
                loading="lazy"
                className="w-full h-full object-cover"
              />
              <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-[#050f1e]/90 text-[#ebd189] font-mono text-[10px] font-bold">
                {s.number}
              </span>
              {s.hasFreeAccess && (
                <span className="absolute top-2 right-2 px-2 py-0.5 rounded bg-emerald-700 text-white text-[10px] font-bold inline-flex items-center gap-1">
                  <Sparkles className="w-3 h-3" />
                  <span>Free Module</span>
                </span>
              )}
            </div>

            <div className="p-4 flex flex-col gap-3 flex-1">
              <div className="space-y-1 flex-1">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  {s.category} · {s.existingPage ? 'Flagship Page' : 'Service Page'}
                </div>
                <h3 className="font-display text-base font-semibold text-[#0a1b34] leading-snug">
                  {s.title}
                </h3>
                <p className="text-xs text-slate-600 line-clamp-2">{s.shortDescription}</p>
                {s.number === '11' && onOpenPage && (
                  <div className="pt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[10px] font-semibold">
                    {s.relatedPages.map((rel) => (
                      <button
                        key={rel.label}
                        type="button"
                        onClick={() => onOpenPage(rel.route)}
                        className="text-[#9f791e] hover:text-[#0a1b34] underline underline-offset-2 cursor-pointer whitespace-nowrap"
                      >
                        {rel.label} →
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (s.existingPage && onOpenPage) onOpenPage(s.existingPage);
                    else if (onOpenService) onOpenService(s.number);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-[#0a1b34] hover:bg-[#142d52] text-white text-[11px] font-semibold rounded cursor-pointer"
                >
                  <ExternalLink className="w-3 h-3 text-[#ebd189]" />
                  <span>Open Page</span>
                </button>

                <a
                  href={s.portalPath}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 border border-slate-300 hover:border-[#c59b38] text-[#0a1b34] text-[11px] font-semibold rounded"
                >
                  <span>Portal</span>
                  <ArrowUpRight className="w-3 h-3" />
                </a>

                {s.adminModule && (
                  <button
                    type="button"
                    onClick={() => onSwitchAdminTab(s.adminModule!)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-amber-50 hover:bg-amber-100 border border-[#c59b38]/60 text-[#7f5f12] text-[11px] font-semibold rounded cursor-pointer"
                  >
                    <ShieldCheck className="w-3 h-3" />
                    <span>Manage</span>
                  </button>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
