import { portalLink } from './wbcData';

export type AdCurrency = 'USD' | 'GBP' | 'EUR' | 'PKR';

export type AdSlotId =
  | 'executive-10s'
  | 'public-announcement'
  | 'flyer-double'
  | 'flyer'
  | 'flyer-2'
  | 'flyer-3'
  | 'flyer-4'
  | 'flyer-5'
  | 'flyer-6'
  | 'flyer-7'
  | 'flyer-8'
  | 'flyer-9'
  | 'flyer-10'
  | 'flyer-11'
  | 'flyer-12'
  | 'flyer-13'
  | 'flyer-14'
  | 'flyer-15'
  | 'flyer-16'
  | 'flyer-17'
  | 'flyer-18'
  | 'flyer-19'
  | 'video-10s-1'
  | 'video-10s-2'
  | 'video-10s-3'
  | 'video-10s-4';

export type FlyerSizeCategory = 'small' | 'medium' | 'large';

export type AdPaymentMethodId = 'wbc-portal' | 'bank-transfer' | 'mobile-wallet' | 'qr-pay';

export interface AdSlotOption {
  id: AdSlotId;
  type: 'flyer' | 'video';
  flyerSize?: FlyerSizeCategory;
  shortLabel: string;
  title: string;
  slotTag: string;
  durationLabel: string;
  summary: string;
  pricing: Record<AdCurrency, number>;
  features: string[];
  defaultVideoId?: string;
  defaultVideoUrl?: string;
  defaultVideoTitle?: string;
}

export type MemberDiscountTierId =
  | 'none'
  | 'women-empowerment'
  | 'business-development'
  | 'ceo-executive'
  | 'presidential-vip';

export interface MemberAdDiscount {
  id: Exclude<MemberDiscountTierId, 'none'>;
  label: string;
  shortLabel: string;
  percent: number;
  note: string;
}

export const MEMBER_AD_DISCOUNTS: MemberAdDiscount[] = [
  {
    id: 'women-empowerment',
    label: 'Global Women Empowerment Card',
    shortLabel: 'Women',
    percent: 5,
    note: '5% discount on all TO LET Flyers, Videos & Advertising Dept. bookings',
  },
  {
    id: 'business-development',
    label: 'Global Business Development Card',
    shortLabel: 'Business Dev',
    percent: 10,
    note: '10% discount on all TO LET Flyers, Videos & Advertising Dept. bookings',
  },
  {
    id: 'ceo-executive',
    label: 'CEO & Executive Membership',
    shortLabel: 'CEO Executive',
    percent: 15,
    note: '15% discount on all TO LET Flyers, Videos & Advertising Dept. bookings',
  },
  {
    id: 'presidential-vip',
    label: 'Presidential VIP Membership',
    shortLabel: 'Presidential VIP',
    percent: 20,
    note: '20% discount on all TO LET Flyers, Videos & Advertising Dept. bookings',
  },
];

export function getMemberDiscountPercent(tierId: MemberDiscountTierId): number {
  const found = MEMBER_AD_DISCOUNTS.find((t) => t.id === tierId);
  return found ? found.percent : 0;
}

export const FLYER_SIZE_META: Record<
  FlyerSizeCategory,
  { label: string; intl: number; pkr: number; format: string; summary: string }
> = {
  small: {
    label: 'Small Flyer',
    intl: 100,
    pkr: 25000,
    format: 'Small Size · 16:9 Card · 30s Page Flip · Up to 100 Ads · 30 Days',
    summary:
      'Compact homepage grid placement ideal for daily offers, product promos, services, and brand flyers supporting up to 100 rotating ads (30-second page flip, pause on hover/touch).',
  },
  medium: {
    label: 'Medium Flyer',
    intl: 200,
    pkr: 50000,
    format: 'Medium Size · Featured Card · 50s Page Flip · Up to 100 Ads · 30 Days',
    summary:
      'Prominent featured placement on the Front Page, above Live Virtual Exhibition, beside the Presidential VIP Card, above Innovation Forum, and below WBC Portal Hub (50s page flip, pause on hover/touch).',
  },
  large: {
    label: 'Large Flyer',
    intl: 350,
    pkr: 95000,
    format: 'Large Full-Width Banner · 21:9 · 1 Min (60s) Page Flip · Up to 100 Ads · 30 Days',
    summary:
      'Full-width flagship banners for Public Announcements, below Business Class Videos 1 & 2 (above Upcoming Global Events), and the Global Presence & Contact showcase (1 min / 60s page flip, pause on hover/touch).',
  },
};

export const CURRENCY_META: Record<AdCurrency, { symbol: string; label: string; region: string }> = {
  USD: { symbol: '$', label: 'USD ($)', region: 'International' },
  GBP: { symbol: '£', label: 'GBP (£)', region: 'United Kingdom' },
  EUR: { symbol: '€', label: 'EUR (€)', region: 'Europe' },
  PKR: { symbol: 'PKR ', label: 'PKR', region: 'Pakistan' },
};

export const FREE_WBC_VIDEOS = [
  {
    slotId: 'video-10s-1' as AdSlotId,
    slotNumber: '1',
    youtubeId: 'nQSYqC52LZU',
    watchUrl: 'https://youtu.be/nQSYqC52LZU?si=tYXSbcWhzflOUalq',
    title: 'WBC International — Business Class Video 1',
    subtitle: 'Free WBC showcase running until booked by an advertiser',
  },
  {
    slotId: 'video-10s-2' as AdSlotId,
    slotNumber: '2',
    youtubeId: 'FXqQAdZuQX0',
    watchUrl: 'https://youtu.be/FXqQAdZuQX0?si=z1ETmt8KA_B7zFtv',
    title: 'WBC International — Business Class Video 2',
    subtitle: 'Free WBC showcase running until booked by an advertiser',
  },
];

export const AD_SLOT_OPTIONS: AdSlotOption[] = [
  {
    id: 'executive-10s',
    type: 'video',
    shortLabel: 'Executive Class Video',
    title: 'Executive Class Video — 10-Second Slot',
    slotTag: 'Executive Class Video',
    durationLabel: '10-second promo video · 30 days',
    summary:
      'Flagship Executive Class video placement right beneath the World-Leading Companies recognition showcase on the WBC International home page.',
    pricing: {
      USD: 500,
      GBP: 500,
      EUR: 500,
      PKR: 125000,
    },
    features: [
      'Top Executive Class homepage placement',
      'Up to 100 rotating videos · 10-second loop',
      'Member Discounts: 5% (Women) · 10% (Biz Dev) · 15% (CEO Exec) · 20% (VIP)',
      'Global reach across 100 target countries',
    ],
  },
  {
    id: 'public-announcement',
    type: 'flyer',
    flyerSize: 'large',
    shortLabel: 'Large Flyer 1 (Public Announcement)',
    title: 'Large Flyer 1 — Public Announcement Banner',
    slotTag: 'Large Flyer 1',
    durationLabel: '30-day homepage display · Large full-width size · 1 min (60s) page flip',
    summary:
      'Executive full-width Large Flyer 1 (Public Announcement banner) directly below the Executive Class Video on the WBC International home page. Supports up to 100 rotating ads (1 min / 60s page flip, pause on hover/touch).',
    pricing: {
      USD: 350,
      GBP: 350,
      EUR: 350,
      PKR: 95000,
    },
    features: [
      'Prime placement directly below Executive Class Video (Large Flyer 1)',
      'Full-width large banner size (21:9 · highest visibility)',
      '1-minute (60s) page-flip rotation supporting up to 100 ads · Pause on hover/touch',
      'Direct click-through link to your website or WhatsApp',
    ],
  },
  {
    id: 'flyer-18',
    type: 'flyer',
    flyerSize: 'large',
    shortLabel: 'Large Flyer 2 (Above Global Events)',
    title: 'Large Flyer 2 — Below Business Videos 1 & 2',
    slotTag: 'Large Flyer 2',
    durationLabel: '30-day homepage display · Large full-width size · 1 min (60s) page flip',
    summary:
      'Full-width TO LET Large Flyer 2 directly below Business Class Video 1 & 2 and directly above Upcoming Global Events. Supports up to 100 rotating ads (1 min / 60s page flip, pause on hover/touch).',
    pricing: {
      USD: 350,
      GBP: 350,
      EUR: 350,
      PKR: 95000,
    },
    features: [
      'Prime full-width placement below Business Class Videos 1 & 2 (Large Flyer 2)',
      'Positioned directly above Upcoming Global Events',
      '1-minute (60s) page-flip rotation supporting up to 100 ads · Pause on hover/touch',
      'Direct click-through link to your website or WhatsApp',
    ],
  },
  {
    id: 'flyer-double',
    type: 'flyer',
    flyerSize: 'large',
    shortLabel: 'Large Flyer 3 (Contact Banner)',
    title: 'Large Flyer 3 — Featured Poster Banner',
    slotTag: 'Large Flyer 3',
    durationLabel: '30-day homepage display · Large full-width size · 1 min (60s) page flip',
    summary:
      'Full-width Large Flyer 3 displayed prominently in the Global Presence & Contact section on the WBC International home page. Supports up to 100 rotating ads (1 min / 60s page flip, pause on hover/touch).',
    pricing: {
      USD: 350,
      GBP: 350,
      EUR: 350,
      PKR: 95000,
    },
    features: [
      'Full-width large banner in Contact section (Large Flyer 3)',
      '1-minute (60s) page-flip rotation supporting up to 100 ads · Pause on hover/touch',
      'Direct click-through link to your website or WhatsApp',
      'Global audience across 100 target countries',
    ],
  },
  {
    id: 'flyer',
    type: 'flyer',
    flyerSize: 'medium',
    shortLabel: 'Medium Flyer 1',
    title: 'Medium Flyer 1 (Front Page — Left)',
    slotTag: 'Medium Flyer 1',
    durationLabel: '30-day homepage display · Medium size · 50-sec page flip',
    summary:
      'Display your company flyer, trade offer, event banner, or product poster in Medium Flyer 1 (Front Page Left) on the WBC International home page. Flips every 50 seconds.',
    pricing: {
      USD: 200,
      GBP: 200,
      EUR: 200,
      PKR: 50000,
    },
    features: [
      'Front page Medium Flyer placement — Top Left (Medium Flyer 1)',
      '50-second page-flip rotation supporting up to 100 ads',
      'Direct click-through link to your website or WhatsApp',
      'High-resolution poster or flyer display (JPG / PNG / WebP)',
    ],
  },
  {
    id: 'flyer-2',
    type: 'flyer',
    flyerSize: 'medium',
    shortLabel: 'Medium Flyer 2',
    title: 'Medium Flyer 2 (Front Page — Right)',
    slotTag: 'Medium Flyer 2',
    durationLabel: '30-day homepage display · Medium size · 50-sec page flip',
    summary:
      'Display your company flyer, trade offer, event banner, or product poster in Medium Flyer 2 (Front Page Right) on the WBC International home page. Flips every 50 seconds.',
    pricing: {
      USD: 200,
      GBP: 200,
      EUR: 200,
      PKR: 50000,
    },
    features: [
      'Front page Medium Flyer placement — Top Right (Medium Flyer 2)',
      '50-second page-flip rotation supporting up to 100 ads',
      'Direct click-through link to your website or WhatsApp',
      'High-resolution poster or flyer display (JPG / PNG / WebP)',
    ],
  },
  {
    id: 'flyer-3',
    type: 'flyer',
    flyerSize: 'medium',
    shortLabel: 'Medium Flyer 3',
    title: 'Medium Flyer 3 (Above Live Virtual Exhibition — Left)',
    slotTag: 'Medium Flyer 3',
    durationLabel: '30-day homepage display · Medium size · 50-sec page flip',
    summary:
      'Display your company flyer, trade offer, event banner, or product poster in Medium Flyer 3 directly above the Live Virtual Exhibition (Left). Flips every 50 seconds.',
    pricing: {
      USD: 200,
      GBP: 200,
      EUR: 200,
      PKR: 50000,
    },
    features: [
      'Homepage Medium Flyer placement above Live Virtual Exhibition — Left (Medium Flyer 3)',
      '50-second page-flip rotation supporting up to 100 ads',
      'Direct click-through link to your website or WhatsApp',
      'High-resolution poster or flyer display (JPG / PNG / WebP)',
    ],
  },
  {
    id: 'flyer-4',
    type: 'flyer',
    flyerSize: 'medium',
    shortLabel: 'Medium Flyer 4',
    title: 'Medium Flyer 4 (Above Live Virtual Exhibition — Right)',
    slotTag: 'Medium Flyer 4',
    durationLabel: '30-day homepage display · Medium size · 50-sec page flip',
    summary:
      'Display your company flyer, trade offer, event banner, or product poster in Medium Flyer 4 directly above the Live Virtual Exhibition (Right). Flips every 50 seconds.',
    pricing: {
      USD: 200,
      GBP: 200,
      EUR: 200,
      PKR: 50000,
    },
    features: [
      'Homepage Medium Flyer placement above Live Virtual Exhibition — Right (Medium Flyer 4)',
      '50-second page-flip rotation supporting up to 100 ads',
      'Direct click-through link to your website or WhatsApp',
      'High-resolution poster or flyer display (JPG / PNG / WebP)',
    ],
  },
  {
    id: 'flyer-5',
    type: 'flyer',
    flyerSize: 'small',
    shortLabel: 'Small Flyer 5',
    title: 'Small Flyer 5 (Above Membership — Left)',
    slotTag: 'Small Flyer 5',
    durationLabel: '30-day homepage display · Small size · 30-sec page flip',
    summary:
      'Display your company flyer, trade offer, event banner, or product poster in Small Flyer 5 (Programs Directory Left, above Membership). Flips every 30 seconds · Pause on hover/touch.',
    pricing: {
      USD: 100,
      GBP: 100,
      EUR: 100,
      PKR: 25000,
    },
    features: [
      'Homepage placement in Programs Directory above Membership — Left (Small Flyer 5)',
      '30-second page-flip rotation supporting up to 100 ads · Pause on hover/touch',
      'Direct click-through link to your website or WhatsApp',
      'High-resolution poster or flyer display (JPG / PNG / WebP)',
    ],
  },
  {
    id: 'flyer-6',
    type: 'flyer',
    flyerSize: 'small',
    shortLabel: 'Small Flyer 6',
    title: 'Small Flyer 6 (Above Membership — Center)',
    slotTag: 'Small Flyer 6',
    durationLabel: '30-day homepage display · Small size · 30-sec page flip',
    summary:
      'Display your company flyer, trade offer, event banner, or product poster in Small Flyer 6 (Programs Directory Center, above Membership). Flips every 30 seconds · Pause on hover/touch.',
    pricing: {
      USD: 100,
      GBP: 100,
      EUR: 100,
      PKR: 25000,
    },
    features: [
      'Homepage placement in Programs Directory above Membership — Center (Small Flyer 6)',
      '30-second page-flip rotation supporting up to 100 ads · Pause on hover/touch',
      'Direct click-through link to your website or WhatsApp',
      'High-resolution poster or flyer display (JPG / PNG / WebP)',
    ],
  },
  {
    id: 'flyer-16',
    type: 'flyer',
    flyerSize: 'small',
    shortLabel: 'Small Flyer 7',
    title: 'Small Flyer 7 (Above Membership — Right)',
    slotTag: 'Small Flyer 7',
    durationLabel: '30-day homepage display · Small size · 30-sec page flip',
    summary:
      'Display your company flyer, trade offer, event banner, or product poster in Small Flyer 7 (Programs Directory Right, beside Flyer 6). Flips every 30 seconds · Pause on hover/touch.',
    pricing: {
      USD: 100,
      GBP: 100,
      EUR: 100,
      PKR: 25000,
    },
    features: [
      'Homepage placement in Programs Directory beside Flyer 6 (Small Flyer 7)',
      '30-second page-flip rotation supporting up to 100 ads · Pause on hover/touch',
      'Direct click-through link to your website or WhatsApp',
      'High-resolution poster or flyer display (JPG / PNG / WebP)',
    ],
  },
  {
    id: 'flyer-7',
    type: 'flyer',
    flyerSize: 'medium',
    shortLabel: 'Medium Flyer 8',
    title: 'Medium Flyer 8 (Beside Presidential VIP Card)',
    slotTag: 'Medium Flyer 8',
    durationLabel: '30-day homepage display · Medium size · 50-sec page flip',
    summary:
      'Display your company flyer, trade offer, event banner, or product poster in Medium Flyer 8 directly beside the Presidential VIP Membership Card. Flips every 50 seconds.',
    pricing: {
      USD: 200,
      GBP: 200,
      EUR: 200,
      PKR: 50000,
    },
    features: [
      'Prime Medium Flyer placement beside Presidential VIP Membership Card (Medium Flyer 8)',
      '50-second page-flip rotation supporting up to 100 ads',
      'Direct click-through link to your website or WhatsApp',
      'High-resolution poster or flyer display (JPG / PNG / WebP)',
    ],
  },
  {
    id: 'flyer-8',
    type: 'flyer',
    flyerSize: 'small',
    shortLabel: 'Small Flyer 9',
    title: 'Small Flyer 9 (Beside Service 25 — Left)',
    slotTag: 'Small Flyer 9',
    durationLabel: '30-day homepage display · Small size · 30-sec page flip',
    summary:
      'Display your company flyer, trade offer, event banner, or product poster in Small Flyer 9 beside Service 25 (Legal & Compliance Services). Flips every 30 seconds · Pause on hover/touch.',
    pricing: {
      USD: 100,
      GBP: 100,
      EUR: 100,
      PKR: 25000,
    },
    features: [
      'Homepage Small Flyer placement beside Service 25 (Small Flyer 9)',
      '30-second page-flip rotation supporting up to 100 ads · Pause on hover/touch',
      'Direct click-through link to your website or WhatsApp',
      'High-resolution poster or flyer display (JPG / PNG / WebP)',
    ],
  },
  {
    id: 'flyer-9',
    type: 'flyer',
    flyerSize: 'small',
    shortLabel: 'Small Flyer 10',
    title: 'Small Flyer 10 (Beside Service 25 — Right)',
    slotTag: 'Small Flyer 10',
    durationLabel: '30-day homepage display · Small size · 30-sec page flip',
    summary:
      'Display your company flyer, trade offer, event banner, or product poster in Small Flyer 10 beside Service 25 (Legal & Compliance Services). Flips every 30 seconds · Pause on hover/touch.',
    pricing: {
      USD: 100,
      GBP: 100,
      EUR: 100,
      PKR: 25000,
    },
    features: [
      'Homepage Small Flyer placement beside Service 25 (Small Flyer 10)',
      '30-second page-flip rotation supporting up to 100 ads · Pause on hover/touch',
      'Direct click-through link to your website or WhatsApp',
      'High-resolution poster or flyer display (JPG / PNG / WebP)',
    ],
  },
  {
    id: 'flyer-19',
    type: 'flyer',
    flyerSize: 'small',
    shortLabel: 'Small Flyer 10B',
    title: 'Small Flyer 10B (Beside Small Flyer 10)',
    slotTag: 'Small Flyer 10B',
    durationLabel: '30-day homepage display · Small size · 30-sec page flip',
    summary:
      'Display your company flyer, trade offer, event banner, or product poster in Small Flyer 10B directly beside Small Flyer 10. Flips every 30 seconds · Pause on hover/touch.',
    pricing: {
      USD: 100,
      GBP: 100,
      EUR: 100,
      PKR: 25000,
    },
    features: [
      'Homepage Small Flyer placement directly beside Small Flyer 10',
      '30-second page-flip rotation supporting up to 100 ads · Pause on hover/touch',
      'Direct click-through link to your website or WhatsApp',
      'High-resolution poster or flyer display (JPG / PNG / WebP)',
    ],
  },
  {
    id: 'flyer-10',
    type: 'flyer',
    flyerSize: 'small',
    shortLabel: 'Small Flyer 11',
    title: 'Small Flyer 11 (After Services — Left)',
    slotTag: 'Small Flyer 11',
    durationLabel: '30-day homepage display · Small size · 30-sec page flip',
    summary:
      'Display your company flyer, trade offer, event banner, or product poster in Small Flyer 11 directly below Service 25 (Left). Flips every 30 seconds · Pause on hover/touch.',
    pricing: {
      USD: 100,
      GBP: 100,
      EUR: 100,
      PKR: 25000,
    },
    features: [
      'Homepage placement right after Service 25 — Left (Small Flyer 11)',
      '30-second page-flip rotation supporting up to 100 ads · Pause on hover/touch',
      'Direct click-through link to your website or WhatsApp',
      'High-resolution poster or flyer display (JPG / PNG / WebP)',
    ],
  },
  {
    id: 'flyer-11',
    type: 'flyer',
    flyerSize: 'small',
    shortLabel: 'Small Flyer 12',
    title: 'Small Flyer 12 (After Services — Center)',
    slotTag: 'Small Flyer 12',
    durationLabel: '30-day homepage display · Small size · 30-sec page flip',
    summary:
      'Display your company flyer, trade offer, event banner, or product poster in Small Flyer 12 directly below Service 25 (Center). Flips every 30 seconds · Pause on hover/touch.',
    pricing: {
      USD: 100,
      GBP: 100,
      EUR: 100,
      PKR: 25000,
    },
    features: [
      'Homepage placement right after Service 25 — Center (Small Flyer 12)',
      '30-second page-flip rotation supporting up to 100 ads · Pause on hover/touch',
      'Direct click-through link to your website or WhatsApp',
      'High-resolution poster or flyer display (JPG / PNG / WebP)',
    ],
  },
  {
    id: 'flyer-17',
    type: 'flyer',
    flyerSize: 'small',
    shortLabel: 'Small Flyer 13',
    title: 'Small Flyer 13 (After Services — Right)',
    slotTag: 'Small Flyer 13',
    durationLabel: '30-day homepage display · Small size · 30-sec page flip',
    summary:
      'Display your company flyer, trade offer, event banner, or product poster in Small Flyer 13 directly below Service 25 (Right, beside Flyer 12). Flips every 30 seconds · Pause on hover/touch.',
    pricing: {
      USD: 100,
      GBP: 100,
      EUR: 100,
      PKR: 25000,
    },
    features: [
      'Homepage placement right after Service 25 — Right (Small Flyer 13)',
      '30-second page-flip rotation supporting up to 100 ads · Pause on hover/touch',
      'Direct click-through link to your website or WhatsApp',
      'High-resolution poster or flyer display (JPG / PNG / WebP)',
    ],
  },
  {
    id: 'flyer-12',
    type: 'flyer',
    flyerSize: 'medium',
    shortLabel: 'Medium Flyer 14',
    title: 'Medium Flyer 14 (Above Innovation Forum — Left)',
    slotTag: 'Medium Flyer 14',
    durationLabel: '30-day homepage display · Medium size · 50-sec page flip',
    summary:
      'Display your company flyer, trade offer, event banner, or product poster in Medium Flyer 14 above the Student Innovation Forum (Left). Flips every 50 seconds.',
    pricing: {
      USD: 200,
      GBP: 200,
      EUR: 200,
      PKR: 50000,
    },
    features: [
      'Elevated Medium Flyer placement above Innovation Forum — Left (Medium Flyer 14)',
      '50-second page-flip rotation supporting up to 100 ads',
      'Direct click-through link to your website or WhatsApp',
      'High-resolution poster or flyer display (JPG / PNG / WebP)',
    ],
  },
  {
    id: 'flyer-13',
    type: 'flyer',
    flyerSize: 'medium',
    shortLabel: 'Medium Flyer 15',
    title: 'Medium Flyer 15 (Above Innovation Forum — Right)',
    slotTag: 'Medium Flyer 15',
    durationLabel: '30-day homepage display · Medium size · 50-sec page flip',
    summary:
      'Display your company flyer, trade offer, event banner, or product poster in Medium Flyer 15 above the Student Innovation Forum (Right). Flips every 50 seconds.',
    pricing: {
      USD: 200,
      GBP: 200,
      EUR: 200,
      PKR: 50000,
    },
    features: [
      'Elevated Medium Flyer placement above Innovation Forum — Right (Medium Flyer 15)',
      '50-second page-flip rotation supporting up to 100 ads',
      'Direct click-through link to your website or WhatsApp',
      'High-resolution poster or flyer display (JPG / PNG / WebP)',
    ],
  },
  {
    id: 'flyer-14',
    type: 'flyer',
    flyerSize: 'medium',
    shortLabel: 'Medium Flyer 16',
    title: 'Medium Flyer 16 (Below WBC Portal Hub — Left)',
    slotTag: 'Medium Flyer 16',
    durationLabel: '30-day homepage display · Medium size · 50-sec page flip',
    summary:
      'Display your company flyer, trade offer, event banner, or product poster in Medium Flyer 16 below the WBC Portal Hub (Left). Flips every 50 seconds.',
    pricing: {
      USD: 200,
      GBP: 200,
      EUR: 200,
      PKR: 50000,
    },
    features: [
      'Elevated Medium Flyer placement below WBC Portal Hub — Left (Medium Flyer 16)',
      '50-second page-flip rotation supporting up to 100 ads',
      'Direct click-through link to your website or WhatsApp',
      'High-resolution poster or flyer display (JPG / PNG / WebP)',
    ],
  },
  {
    id: 'flyer-15',
    type: 'flyer',
    flyerSize: 'medium',
    shortLabel: 'Medium Flyer 17',
    title: 'Medium Flyer 17 (Below WBC Portal Hub — Right)',
    slotTag: 'Medium Flyer 17',
    durationLabel: '30-day homepage display · Medium size · 50-sec page flip',
    summary:
      'Display your company flyer, trade offer, event banner, or product poster in Medium Flyer 17 below the WBC Portal Hub (Right). Flips every 50 seconds.',
    pricing: {
      USD: 200,
      GBP: 200,
      EUR: 200,
      PKR: 50000,
    },
    features: [
      'Elevated Medium Flyer placement below WBC Portal Hub — Right (Medium Flyer 17)',
      '50-second page-flip rotation supporting up to 100 ads',
      'Direct click-through link to your website or WhatsApp',
      'High-resolution poster or flyer display (JPG / PNG / WebP)',
    ],
  },
  {
    id: 'video-10s-1',
    type: 'video',
    shortLabel: 'Business Class Video 1',
    title: 'Business Class Video 1 — 10-Second Slot',
    slotTag: 'Business Class Video 1',
    durationLabel: '10-second promo video · 30 days',
    summary:
      'Feature your 10-second promotional video in Business Class Video 1 on the WBC International home page.',
    pricing: {
      USD: 250,
      GBP: 250,
      EUR: 250,
      PKR: 65000,
    },
    features: [
      'Dedicated 16:9 homepage video slot (Business Class Video 1)',
      'Up to 100 rotating videos · 10-second loop per video',
      'Member Discounts: 5% (Women) · 10% (Biz Dev) · 15% (CEO Exec) · 20% (VIP)',
      '30-day global display across 100 target countries',
    ],
    defaultVideoId: 'nQSYqC52LZU',
    defaultVideoUrl: 'https://youtu.be/nQSYqC52LZU?si=tYXSbcWhzflOUalq',
    defaultVideoTitle: 'WBC International — Business Class Video 1',
  },
  {
    id: 'video-10s-2',
    type: 'video',
    shortLabel: 'Business Class Video 2',
    title: 'Business Class Video 2 — 10-Second Slot',
    slotTag: 'Business Class Video 2',
    durationLabel: '10-second promo video · 30 days',
    summary:
      'Feature your 10-second promotional video in Business Class Video 2 on the WBC International home page.',
    pricing: {
      USD: 250,
      GBP: 250,
      EUR: 250,
      PKR: 65000,
    },
    features: [
      'Dedicated 16:9 homepage video slot (Business Class Video 2)',
      'Up to 100 rotating videos · 10-second loop per video',
      'Member Discounts: 5% (Women) · 10% (Biz Dev) · 15% (CEO Exec) · 20% (VIP)',
      '30-day global display across 100 target countries',
    ],
    defaultVideoId: 'FXqQAdZuQX0',
    defaultVideoUrl: 'https://youtu.be/FXqQAdZuQX0?si=z1ETmt8KA_B7zFtv',
    defaultVideoTitle: 'WBC International — Business Class Video 2',
  },
  {
    id: 'video-10s-3',
    type: 'video',
    shortLabel: 'Business Class Video 3',
    title: 'Business Class Video 3 — 10-Second Slot',
    slotTag: 'Business Class Video 3',
    durationLabel: '10-second promo video · 30 days',
    summary:
      'Placed directly above the WBC Student Innovation & Investor Forum section. Reserve Business Class Video 3 for your 10-second brand video.',
    pricing: {
      USD: 250,
      GBP: 250,
      EUR: 250,
      PKR: 65000,
    },
    features: [
      'Prime placement above Student Innovation & Investor Forum (Video 3)',
      'Up to 100 rotating videos · 10-second loop per video',
      'Member Discounts: 5% (Women) · 10% (Biz Dev) · 15% (CEO Exec) · 20% (VIP)',
      '30-day global display across 100 target countries',
    ],
  },
  {
    id: 'video-10s-4',
    type: 'video',
    shortLabel: 'Business Class Video 4',
    title: 'Business Class Video 4 — 10-Second Slot',
    slotTag: 'Business Class Video 4',
    durationLabel: '10-second promo video · 30 days',
    summary:
      'Placed directly above the WBC Student Innovation & Investor Forum section. Reserve Business Class Video 4 for your 10-second brand video.',
    pricing: {
      USD: 250,
      GBP: 250,
      EUR: 250,
      PKR: 65000,
    },
    features: [
      'Prime placement above Student Innovation & Investor Forum (Video 4)',
      'Up to 100 rotating videos · 10-second loop per video',
      'Member Discounts: 5% (Women) · 10% (Biz Dev) · 15% (CEO Exec) · 20% (VIP)',
      '30-day global display across 100 target countries',
    ],
  },
];

export interface AdPaymentMethod {
  id: AdPaymentMethodId;
  label: string;
  subtitle: string;
  instructions: string;
  requiresRef?: boolean;
  refPlaceholder?: string;
}

export const AD_PAYMENT_METHODS: AdPaymentMethod[] = [
  {
    id: 'wbc-portal',
    label: 'Online Checkout (WBC Portal)',
    subtitle: 'Card / International Payment on www.wbcportal.com',
    instructions:
      'Complete your booking registration here and open the secure checkout directly on www.wbcportal.com with your booking reference and selected package attached.',
  },
  {
    id: 'bank-transfer',
    label: 'Bank Transfer / IBAN Wire',
    subtitle: 'USD / GBP / EUR / PKR corporate account transfer',
    instructions:
      'Submit your booking to generate your official reference number. Share the transfer slip via WhatsApp (+92-305-55-444-75) or email wbcdeusa@gmail.com (global@wbcintl.com) for slot activation after payment verification on www.wbcportal.com.',
    requiresRef: true,
    refPlaceholder: 'Optional: Bank transfer / wire reference ID',
  },
  {
    id: 'mobile-wallet',
    label: 'EasyPaisa / JazzCash (Pakistan)',
    subtitle: 'Small PKR 25k · Medium PKR 50k · Large PKR 95k · Video PKR 65k / 125k',
    instructions:
      'For Pakistan advertisers paying in PKR. Confirm the official wallet number on www.wbcportal.com or via WhatsApp (+92-305-55-444-75) before transferring, then enter your transaction ID below.',
    requiresRef: true,
    refPlaceholder: 'Optional: EasyPaisa / JazzCash TID',
  },
  {
    id: 'qr-pay',
    label: 'Official WBC QR Payment',
    subtitle: 'Scan the official WBC QR code to open the payment portal',
    instructions:
      'Scan the official WBC QR code shown below to open the payment desk and confirm your booking reference.',
    requiresRef: true,
    refPlaceholder: 'Optional: Payment receipt or reference ID',
  },
];

export interface SavedAdBooking {
  reference: string;
  createdAt: string;
  slotId: AdSlotId;
  slotLabel: string;
  currency: AdCurrency;
  months: number;
  unitPrice: number;
  totalPrice: number;
  fullName: string;
  companyName: string;
  email: string;
  phone: string;
  countryCity: string;
  targetUrl: string;
  creativeTitle: string;
  videoUrl: string;
  notes: string;
  paymentMethod: AdPaymentMethodId;
  paymentRef: string;
  portalBookingUrl: string;
}

export function formatAdPrice(amount: number, currency: AdCurrency): string {
  const { symbol } = CURRENCY_META[currency];
  return `${symbol}${amount.toLocaleString('en-US')}`;
}

export function extractYouTubeId(url: string): string | null {
  const trimmed = url.trim();
  if (!trimmed) return null;
  const match = trimmed.match(
    /(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/|live\/))([a-zA-Z0-9_-]{11})/
  );
  return match ? match[1] : null;
}

export const SITE_BASE_URL = 'https://www.wbcintl.com';

export function isValidAdSlotId(value: string | null | undefined): value is AdSlotId {
  if (!value) return false;
  return AD_SLOT_OPTIONS.some((option) => option.id === value);
}

export function buildSiteAdvertiseDeepLink(slot?: AdSlotId, currency?: AdCurrency): string {
  const params = new URLSearchParams();
  if (slot) params.set('slot', slot);
  if (currency) params.set('currency', currency);
  const qs = params.toString();
  return qs ? `${SITE_BASE_URL}/advertise?${qs}` : `${SITE_BASE_URL}/advertise`;
}

export function buildAdPortalBookingUrl(params: {
  slot?: AdSlotId;
  currency?: AdCurrency;
  months?: number;
  reference?: string;
  paymentMethod?: AdPaymentMethodId;
  memberTier?: MemberDiscountTierId;
  discountPercent?: number;
}): string {
  const query: Record<string, string> = { type: 'to-let-ad' };
  if (params.slot) query.slot = params.slot;
  if (params.currency) query.currency = params.currency;
  if (params.months) query.months = String(params.months);
  if (params.reference) query.ref = params.reference;
  if (params.paymentMethod) query.payment = params.paymentMethod;
  if (params.memberTier && params.memberTier !== 'none') {
    query.memberTier = params.memberTier;
    if (params.discountPercent) query.discount = String(params.discountPercent);
  }
  return portalLink('ad-booking', query);
}

export const AD_BOOKING_STORAGE_KEY = 'wbc_to_let_ad_bookings_v1';

export function loadSavedAdBookings(): SavedAdBooking[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(AD_BOOKING_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function persistAdBooking(booking: SavedAdBooking): SavedAdBooking[] {
  const existing = loadSavedAdBookings().filter((b) => b.reference !== booking.reference);
  const next = [booking, ...existing].slice(0, 10);
  try {
    window.localStorage.setItem(AD_BOOKING_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage quota failures
  }
  return next;
}
