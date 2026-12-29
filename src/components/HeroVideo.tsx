import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { ASSETS, portalLink } from '../data/wbcData';
import type { CoreUiTranslation, LocaleCode } from '../data/languagesData';
import { LanguageSelector } from './LanguageSelector';

const HERO_NIGHT_SKYLINE_BG = '/assets/aistudio/image_5191bbab.png';

interface HeroVideoProps {
  t: CoreUiTranslation;
  locale: LocaleCode;
  onChangeLocale: (next: LocaleCode) => void;
}

const GOLD_TEXT_SHADOW = {
  textShadow: '0 2px 16px rgba(5, 15, 30, 0.96), 0 1px 4px rgba(0, 0, 0, 0.95)',
};

export function HeroVideo({ t, locale, onChangeLocale }: HeroVideoProps) {
  const [bgSrc, setBgSrc] = useState(HERO_NIGHT_SKYLINE_BG);

  return (
    <section
      id="home"
      className="relative w-full min-h-[72vh] lg:min-h-[78vh] bg-[#050f1e] flex flex-col justify-between"
    >
      {/* Night cityscape hero backdrop */}
      <div className="relative flex-1 flex flex-col justify-between min-h-[58vh] lg:min-h-[64vh] overflow-hidden">
        <img
          src={bgSrc}
          alt="Illuminated international city skyline at night"
          referrerPolicy="no-referrer"
          onError={() => {
            if (bgSrc !== ASSETS.worldMap) {
              setBgSrc(ASSETS.worldMap);
            }
          }}
          className="absolute inset-0 w-full h-full object-cover object-[center_45%] brightness-[1.06] contrast-[1.06] saturate-[1.14] transition-all"
        />

        {/* Subtle midnight vignette to keep gold identity sharp while letting skyline lights sparkle */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none bg-gradient-to-b from-[#050f1e]/35 via-transparent to-[#050f1e]/55"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none bg-gradient-to-r from-[#050f1e]/55 via-[#050f1e]/15 to-transparent"
        />

        {/* Main Content: top metadata higher up, centered brand on left, Join button in bottom-left corner */}
        <div className="relative z-10 w-full max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-5 pb-5 sm:pb-6 flex-1 flex flex-col justify-between">
          {/* Top line moved slightly higher */}
          <div
            className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm sm:text-base text-[#fccd6f] font-extrabold tracking-wide"
            style={GOLD_TEXT_SHADOW}
          >
            <span className="notranslate wbc-ltr-isolate">www.wbcintl.com</span>
            <span aria-hidden="true">·</span>
            <span>100 Countries</span>
            <span aria-hidden="true">·</span>
            <span>1,000 Cities</span>
          </div>

          {/* Center-left WBC Brand Identity */}
          <div className="max-w-2xl my-auto py-8 sm:py-10">
            <div className="flex items-center gap-4 sm:gap-5">
              <img
                src={ASSETS.logo}
                alt="WBC International"
                referrerPolicy="no-referrer"
                className="h-20 sm:h-24 md:h-28 lg:h-32 w-auto object-contain shrink-0 drop-shadow-[0_6px_22px_rgba(0,0,0,0.85)]"
              />
              <div className="leading-tight min-w-0">
                <div
                  className="flex flex-wrap items-baseline gap-x-2.5 sm:gap-x-3 leading-none notranslate wbc-ltr-isolate"
                  style={GOLD_TEXT_SHADOW}
                >
                  <span
                    className="font-display font-extrabold tracking-tight text-[#fccd6f]"
                    style={{ fontSize: 'clamp(2.6rem, 5.2vw, 4.4rem)' }}
                  >
                    WBC
                  </span>
                  <span
                    className="font-sans font-semibold tracking-[0.08em] uppercase text-[#fccd6f]"
                    style={{ fontSize: 'clamp(1.15rem, 2.15vw, 1.85rem)' }}
                  >
                    International
                  </span>
                </div>
                <div
                  aria-hidden="true"
                  className="my-2.5 h-[1.5px] w-full bg-gradient-to-r from-[#fccd6f] via-[#fccd6f]/70 to-transparent shadow-[0_1px_6px_rgba(0,0,0,0.65)]"
                />
                <p
                  className="font-sans font-medium uppercase tracking-[0.16em] sm:tracking-[0.22em] text-[11px] sm:text-xs md:text-[13px] text-[#fccd6f]"
                  style={GOLD_TEXT_SHADOW}
                >
                  {t.heroSubtitle}
                </p>
              </div>
            </div>

            <h1 className="font-display font-bold tracking-tight text-[#fccd6f] leading-[1.08] sr-only">
              {t.heroTitle}
            </h1>
          </div>

          {/* Bottom-left corner Join via WBC International Portal button */}
          <div className="flex items-center justify-start">
            <a
              href={portalLink('register')}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-8 sm:px-10 py-1.5 bg-[#fccd6f] hover:bg-[#f2be56] text-[#050f1e] border border-[#fccd6f] font-semibold text-xs sm:text-[13px] leading-tight rounded-md whitespace-nowrap shrink-0 shadow-lg transition-colors"
            >
              <span>{t.ctaJoin}</span>
              <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
            </a>
          </div>
        </div>
      </div>

      {/* Compact dark tagline & description strip directly below the flags image with translation selector on the right */}
      <div className="relative z-20 w-full bg-[#050f1e] border-t border-[#c59b38]/40">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-2.5 sm:py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-5">
          <div className="min-w-0 flex-1 space-y-0.5 text-center sm:text-start">
            <p className="text-[11px] sm:text-xs text-[#fccd6f] font-bold tracking-[0.06em] uppercase leading-tight">
              {t.heroTagline}
            </p>
            <p className="text-[11px] sm:text-xs text-slate-200 leading-snug font-medium">
              An independent private global business networking, trade, investment, and collaboration platform connecting entrepreneurs, companies, investors, women leaders, and students worldwide.
            </p>
          </div>
          <div className="flex justify-center sm:justify-end shrink-0">
            <LanguageSelector
              value={locale}
              onChange={onChangeLocale}
              variant="header"
            />
          </div>
        </div>
      </div>

      {/* Bottom KPI strip */}
      <div className="relative z-10 w-full bg-white border-t border-slate-200/90">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-7">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-y-6 sm:gap-y-0 sm:divide-x sm:divide-slate-200/90">
            <div className="sm:pr-8">
              <div className="font-display text-3xl sm:text-[2.15rem] font-semibold text-[#0a1b34] leading-none tabular-nums notranslate wbc-ltr-isolate">
                500<span className="text-[#9f791e]">+</span>
              </div>
              <div className="text-[11px] uppercase tracking-[0.14em] text-slate-600 font-semibold mt-2">
                Member Companies
              </div>
            </div>
            <div className="sm:px-8">
              <div className="font-display text-3xl sm:text-[2.15rem] font-semibold text-[#0a1b34] leading-none tabular-nums notranslate wbc-ltr-isolate">
                20<span className="text-[#9f791e]">+</span>
              </div>
              <div className="text-[11px] uppercase tracking-[0.14em] text-slate-600 font-semibold mt-2">
                Global Representatives
              </div>
            </div>
            <div className="sm:px-8">
              <div className="font-display text-3xl sm:text-[2.15rem] font-semibold text-[#0a1b34] leading-none tabular-nums notranslate wbc-ltr-isolate">
                100
              </div>
              <div className="text-[11px] uppercase tracking-[0.14em] text-slate-600 font-semibold mt-2">
                Target Countries
              </div>
            </div>
            <div className="sm:pl-8">
              <div className="font-display text-3xl sm:text-[2.15rem] font-semibold text-[#0a1b34] leading-none tabular-nums notranslate wbc-ltr-isolate">
                1,000
              </div>
              <div className="text-[11px] uppercase tracking-[0.14em] text-slate-600 font-semibold mt-2">
                Global Business Cities
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
