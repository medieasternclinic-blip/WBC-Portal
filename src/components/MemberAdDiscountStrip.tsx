import { Percent } from 'lucide-react';
import { MEMBER_AD_DISCOUNTS } from '../data/adSlotsData';

interface MemberAdDiscountStripProps {
  theme?: 'dark' | 'light';
  compact?: boolean;
  label?: string;
}

export function MemberAdDiscountStrip({
  theme = 'light',
  compact = false,
  label = 'Member Discount on TO LET Flyers, Videos & Ad Dept.:',
}: MemberAdDiscountStripProps) {
  const isDark = theme === 'dark';

  return (
    <div
      className={`rounded-md border px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 ${
        compact ? 'text-[11px]' : 'text-xs'
      } ${
        isDark
          ? 'bg-[#071529] border-[#c59b38]/40 text-slate-200'
          : 'bg-amber-50/60 border-[#c59b38]/45 text-[#0a1b34]'
      }`}
    >
      <div className="inline-flex items-center gap-1.5 font-semibold shrink-0">
        <Percent
          className={`w-3.5 h-3.5 shrink-0 ${isDark ? 'text-[#ebd189]' : 'text-[#9f791e]'}`}
        />
        <span className={isDark ? 'text-[#ebd189]' : 'text-[#0a1b34]'}>{label}</span>
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono tabular-nums">
        {MEMBER_AD_DISCOUNTS.map((tier) => (
          <span key={tier.id} className="whitespace-nowrap">
            <span className={isDark ? 'font-sans text-slate-300' : 'font-sans text-slate-700'}>
              {tier.shortLabel}:{' '}
            </span>
            <strong className={isDark ? 'text-[#ebd189]' : 'text-[#9f791e]'}>
              {tier.percent}% OFF
            </strong>
          </span>
        ))}
      </div>
    </div>
  );
}
