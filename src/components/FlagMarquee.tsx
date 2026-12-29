import { GLOBAL_COUNTRIES, TOTAL_COUNTRIES, type CountryEntry } from '../data/globalNetwork';
import { CountryFlag } from './CountryFlag';

interface FlagMarqueeProps {
  onSelectCountry: (country: CountryEntry) => void;
}

export function FlagMarquee({ onSelectCountry }: FlagMarqueeProps) {
  const rowA = GLOBAL_COUNTRIES;
  const rowB = [...GLOBAL_COUNTRIES, ...GLOBAL_COUNTRIES];

  return (
    <section
      aria-label={`${TOTAL_COUNTRIES} Countries Global Flag Showcase`}
      className="bg-[#f8f6f0] border-y border-[#c59b38]/30 py-6 overflow-hidden select-none"
    >
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 mb-4 flex items-center justify-between gap-4">
        <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.18em] text-[#0a1b34]">
          {TOTAL_COUNTRIES} Target Countries <span className="text-[#9f791e] mx-1.5">·</span> 1,000 Major Business Cities
        </span>
        <span className="hidden sm:inline text-xs font-medium text-slate-600">
          Hover to pause · Select any flag to inspect cities
        </span>
      </div>

      <div dir="ltr" className="relative w-full overflow-hidden wbc-marquee-ltr">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-12 sm:w-28 bg-gradient-to-r from-[#f8f6f0] to-transparent z-10"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-12 sm:w-28 bg-gradient-to-l from-[#f8f6f0] to-transparent z-10"
        />

        <div className="animate-wbc-marquee flex items-center gap-3.5 py-1">
          {rowB.map((country, idx) => (
            <button
              key={`${country.code}-${idx}`}
              type="button"
              onClick={() => onSelectCountry(country)}
              aria-label={`View ${country.name} business cities`}
              title={`${country.name} — ${country.cities.length} cities`}
              className="group flex items-center gap-3.5 px-4 py-2.5 rounded-lg bg-white border border-slate-200/90 hover:border-[#c59b38] hover:shadow-[0_6px_18px_-10px_rgba(10,27,52,0.22)] transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <CountryFlag
                code={country.code}
                label={country.name}
                className="w-12 h-8 sm:w-14 sm:h-9 rounded-[3px] shrink-0 shadow-[0_1px_4px_rgba(10,27,52,0.12)] border border-slate-100"
              />
              <div className="flex flex-col items-start leading-tight">
                <span className="text-[13px] font-semibold text-[#0a1b34] group-hover:text-[#9f791e] transition-colors">
                  {country.name}
                </span>
                <span className="text-[11px] font-medium text-slate-500 mt-0.5 tabular-nums">
                  {country.cities.length} cities
                  {country.hub && idx < rowA.length ? ' · Hub' : ''}
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
