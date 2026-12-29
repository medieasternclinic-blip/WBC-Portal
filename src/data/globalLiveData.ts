import type { PageRoute } from './programPagesData';

export const WBC_GLOBAL_LIVE_META = {
  brandTitle: 'WBC GLOBAL LIVE',
  headline: 'WORLD BUSINESS EXPO & LIVE SHOW',
  tagline: 'One World. One Business Platform. Unlimited Opportunities.',
  issuedBy: 'WBC INTERNATIONAL (PVT.) LTD.',
  organization: 'World Business Collaboration',
  projectType: 'International Digital Business Ecosystem',
  businessModel: 'B2B + B2C + Multi-Vendor + Virtual Events + Live Broadcasting',
};

export interface GlobalLivePillar {
  num: string;
  title: string;
  subtitle: string;
  description: string;
  actionLabel: string;
  target: 'expo-3d' | 'live-tv' | 'marketplace';
}

export const GLOBAL_LIVE_PILLARS: GlobalLivePillar[] = [
  {
    num: '01',
    title: 'WBC Global Virtual Exhibition',
    subtitle: '3D Convention Center + Fast 2D Digital Expo',
    description:
      'Explore an interactive 3D atrium with avatar navigation, country pavilions, 50 industry halls, 3D product showcases, and fast 2D searchable booths with free audio/video meetings.',
    actionLabel: 'Enter 3D Virtual Expo',
    target: 'expo-3d',
  },
  {
    num: '02',
    title: 'WBC International Live Business Show',
    subtitle: 'Live Business TV · 10 Flagship Programs',
    description:
      '24/7 international business broadcasting featuring CEO talks, investor shows, trade launches, women in business, startup pitches, country spotlights, awards, and live expo tours.',
    actionLabel: 'Watch Live Business TV',
    target: 'live-tv',
  },
  {
    num: '03',
    title: 'WBC Global B2B & Investment Marketplace',
    subtitle: 'Wholesale + Retail + Real Estate + Investment',
    description:
      'Connect international buyers, factories, wholesalers, retailers, investors, property sellers, and service providers for RFQs, MOQs, B2C orders, free rent ads, and project partnerships.',
    actionLabel: 'Open Marketplace',
    target: 'marketplace',
  },
];

export interface EcosystemModuleItem {
  id: string;
  title: string;
  subtitle: string;
  route?: PageRoute;
  lveTab?: string;
  portalAction?: string;
}

export const ECOSYSTEM_14_MODULES: EcosystemModuleItem[] = [
  { id: 'global-live', title: 'WBC Global Live', subtitle: 'Central Live Portal', lveTab: '3d' },
  { id: 'virtual-expo', title: 'Global Virtual Expo', subtitle: '3D & 2D Exhibition', lveTab: '3d' },
  { id: 'exhibition-halls', title: 'Exhibition Halls', subtitle: '50 Industry Halls', lveTab: 'halls' },
  { id: 'company-booths', title: 'Company Booths', subtitle: '10-Feature Digital Stalls', lveTab: 'gallery' },
  { id: 'live-tv', title: 'Live Business TV', subtitle: 'Live Broadcasts (10 Shows)', lveTab: 'tv' },
  { id: 'interviews', title: 'Business Interviews', subtitle: 'CEO Talks & Panels', lveTab: 'tv' },
  { id: 'marketplace', title: 'Global Marketplace', subtitle: 'B2B, B2C & Real Estate', route: 'global-mart' },
  { id: 'investment', title: 'Investment Pavilion', subtitle: 'Investor & Project Matching', route: 'investor-collaboration' },
  { id: 'service-providers', title: 'Service Providers', subtitle: 'Global Professional Services', route: 'vip-service-providers' },
  { id: 'directory', title: 'Business Directory', subtitle: 'Global Company Directory', portalAction: 'directory' },
  { id: 'events', title: 'Global Events', subtitle: 'Seminars, Conferences & Awards', route: 'events' },
  { id: 'vip', title: 'VIP Membership', subtitle: 'Exclusive VIP Access & Lounge', lveTab: 'vip' },
  { id: 'ai-assistant', title: 'AI Business Assistant', subtitle: 'Smart Expo & Trade Agents', lveTab: 'assistant' },
  { id: 'admin', title: 'Admin Control Center', subtitle: 'Complete Management Portal', route: 'admin' },
];

export interface LiveTvShow {
  id: string;
  code: string;
  title: string;
  topic: string;
  schedule: string;
  hostFormat: string;
  roomSlug: string;
  description: string;
}

export const LIVE_BUSINESS_TV_SHOWS: LiveTvShow[] = [
  {
    id: 'business-news',
    code: 'TV-01',
    title: 'WBC Business News',
    topic: 'Global Business Headlines',
    schedule: 'Daily · 09:00 & 19:00 PKT',
    hostFormat: 'Live Anchor Briefing',
    roomSlug: 'wbc-global-live-business-news',
    description: 'Daily trade updates, export corridor developments, market signals, and global chamber announcements.',
  },
  {
    id: 'ceo-talk',
    code: 'TV-02',
    title: 'WBC CEO Talk',
    topic: 'Executive & Founder Interviews',
    schedule: 'Mon & Thu · 20:00 PKT',
    hostFormat: '1-on-1 Video Interview',
    roomSlug: 'wbc-global-live-ceo-talk',
    description: 'In-depth conversations with company owners, industrialists, and international CEOs on scaling globally.',
  },
  {
    id: 'investor-show',
    code: 'TV-03',
    title: 'WBC Investor Show',
    topic: 'Vetted Investment Opportunities',
    schedule: 'Tue · 21:00 PKT',
    hostFormat: 'Deal Desk Showcase',
    roomSlug: 'wbc-global-live-investor-show',
    description: 'Controlled project briefings connecting verified founders and joint venture owners with qualified investors.',
  },
  {
    id: 'trade-show',
    code: 'TV-04',
    title: 'WBC Trade Show',
    topic: 'Product Launches & Demos',
    schedule: 'Wed · 18:00 PKT',
    hostFormat: 'Live Product Launch',
    roomSlug: 'wbc-global-live-trade-show',
    description: 'Manufacturers and exporters demonstrate new products, pricing tiers, MOQs, and export packaging live.',
  },
  {
    id: 'women-in-business',
    code: 'TV-05',
    title: 'WBC Women in Business',
    topic: 'Women Founders & Leaders',
    schedule: 'Wed · 20:30 PKT',
    hostFormat: 'Panel & Mentorship',
    roomSlug: 'wbc-global-live-women-in-business',
    description: 'Spotlighting women entrepreneurs, e-commerce leaders, corporate directors, and empowerment ambassadors.',
  },
  {
    id: 'startup-show',
    code: 'TV-06',
    title: 'WBC Startup Show',
    topic: 'Emerging Ventures & Student Ideas',
    schedule: 'Thu · 17:00 PKT',
    hostFormat: 'Pitch & Feedback',
    roomSlug: 'wbc-global-live-startup-show',
    description: 'New business plans and student innovation showcases presented to mentors and ecosystem advisors.',
  },
  {
    id: 'global-summit',
    code: 'TV-07',
    title: 'WBC Global Summit',
    topic: 'International Conferences',
    schedule: 'Monthly Special Broadcast',
    hostFormat: 'Keynote & Roundtable',
    roomSlug: 'wbc-global-live-global-summit',
    description: 'Cross-border trade conferences uniting chambers, joint venture partners, and policy thought leaders.',
  },
  {
    id: 'country-spotlight',
    code: 'TV-08',
    title: 'WBC Country Spotlight',
    topic: 'National Pavilion Highlights',
    schedule: 'Fri · 19:30 PKT',
    hostFormat: 'Pavilion Feature',
    roomSlug: 'wbc-global-live-country-spotlight',
    description: 'Focused trade tours covering Pakistan, UAE, USA, China, Germany, Malaysia, UK, and 100 target nations.',
  },
  {
    id: 'business-awards',
    code: 'TV-09',
    title: 'WBC Business Awards',
    topic: 'Global Recognition & Honors',
    schedule: 'Seasonal Live Gala',
    hostFormat: 'Award Ceremony',
    roomSlug: 'wbc-global-live-business-awards',
    description: 'Celebrating outstanding exporters, SMEs, innovation leaders, ambassadors, and community builders.',
  },
  {
    id: 'live-expo-tour',
    code: 'TV-10',
    title: 'WBC Live Expo Tour',
    topic: 'Guided Walkthrough of Booths',
    schedule: 'Sat · 16:00 PKT',
    hostFormat: 'Live Virtual Tour',
    roomSlug: 'wbc-global-live-expo-tour',
    description: 'Guided live tours visiting featured 3D booths, Real Estate Hall 36, and newly approved exhibitor stalls.',
  },
];

export const BOOTH_10_FEATURES: { num: string; title: string; detail: string }[] = [
  { num: '01', title: 'Company Logo & Banner', detail: 'High-resolution brand identity header across 3D & 2D booths.' },
  { num: '02', title: 'Company Intro & Registration', detail: 'Verified profile, representative name, and registration record.' },
  { num: '03', title: 'Product & Service Gallery', detail: 'Multiple product images with category tagging and quick zoom.' },
  { num: '04', title: 'Product Videos & PDF Catalogue', detail: 'Embedded presentation videos and downloadable PDF brochures.' },
  { num: '05', title: 'Pricing & Quotation (RFQ)', detail: 'Indicative wholesale pricing tiers and instant quote requests.' },
  { num: '06', title: 'Buy Now & Contact Seller', detail: 'Direct bridge into WBC International Marketplace checkout & inquiries.' },
  { num: '07', title: 'WhatsApp & Live Chat', detail: 'Instant chat through WBC International Chat and verified WhatsApp.' },
  { num: '08', title: 'Free Video Meeting Booking', detail: 'Direct free WebRTC audio/video conference rooms with no extra software.' },
  { num: '09', title: 'Digital Business Card Exchange', detail: 'Share and copy structured company contact cards in one click.' },
  { num: '10', title: 'Visitor Analytics & Lead Reports', detail: 'Structured booth readiness and enquiry tracking via the Admin & Portal.' },
];

export const VIP_EXPERIENCE_BENEFITS: { num: string; title: string; detail: string }[] = [
  { num: '01', title: 'VIP Digital Business Card', detail: 'Official QR-verified Presidential VIP credential for instant networking.' },
  { num: '02', title: 'Premium 3D Booth', detail: 'Priority front-row atrium placement with gold signage and 3D pedestal.' },
  { num: '03', title: 'VIP Business Lounge', detail: 'Exclusive digital lounge for executive networking and private briefings.' },
  { num: '04', title: 'Priority Business Meetings', detail: 'Fast-tracked B2B video scheduling with verified buyers and delegates.' },
  { num: '05', title: 'CEO Interview Opportunities', detail: 'Featured invitations to WBC CEO Talk and Live Business TV segments.' },
  { num: '06', title: 'Global Business Promotion', detail: 'Cross-channel visibility across expo tours, flyers, and partner desks.' },
  { num: '07', title: 'VIP Event Invitations', detail: 'Preferred entry to WBC summits, seminars, conferences, and award galas.' },
  { num: '08', title: 'Investor Networking Access', detail: 'Priority briefings in the controlled Investor & Project Collaboration Pavilion.' },
  { num: '09', title: 'Featured Company Listing', detail: 'Highlighted placement in the 2D gallery, 3D atrium, and directory.' },
  { num: '10', title: 'Dedicated WBC Concierge', detail: 'Direct coordination support for scheduling, onboarding, and partner introductions.' },
];

export interface SsoAccountRole {
  id: string;
  title: string;
  summary: string;
  destinationLabel: string;
  route?: PageRoute;
  lveTab?: string;
  portalAction?: string;
}

export const SSO_8_ACCOUNTS: SsoAccountRole[] = [
  {
    id: 'buyer',
    title: 'Buyer Account',
    summary: 'Source products, submit RFQs, attend booths, and buy via Marketplace.',
    destinationLabel: 'Go to Marketplace',
    route: 'global-mart',
  },
  {
    id: 'seller',
    title: 'Seller Account',
    summary: 'List wholesale or retail products, post free rent/service ads, and manage quotes.',
    destinationLabel: 'Seller Portal',
    portalAction: 'global-mart',
  },
  {
    id: 'company',
    title: 'Company Account',
    summary: 'Publish official corporate profile inside the World Business Directory.',
    destinationLabel: 'Business Directory',
    portalAction: 'directory',
  },
  {
    id: 'exhibitor',
    title: 'Exhibitor Account',
    summary: 'Operate a 3D & 2D booth across 50 halls with free video meetings.',
    destinationLabel: '3D Virtual Expo',
    lveTab: '3d',
  },
  {
    id: 'investor',
    title: 'Investor Account',
    summary: 'Review vetted projects through the controlled Investor Collaboration Pavilion.',
    destinationLabel: 'Investment Pavilion',
    route: 'investor-collaboration',
  },
  {
    id: 'service-provider',
    title: 'Service Provider',
    summary: 'Offer approved legal, IT, Study Abroad, consultancy, or trade services.',
    destinationLabel: 'Service Providers',
    route: 'vip-service-providers',
  },
  {
    id: 'vip-member',
    title: 'VIP Member',
    summary: 'Access Presidential VIP Lounge, referral commissions, and CEO Talk priority.',
    destinationLabel: 'VIP Lounge',
    lveTab: 'vip',
  },
  {
    id: 'admin',
    title: 'Admin Account',
    summary: 'Authorized admins manage flyers, exhibitors, real estate, and live media.',
    destinationLabel: 'Admin Control Center',
    route: 'admin',
  },
];

export function buildFreeVideoRoomUrl(roomSlug: string): string {
  const safe = roomSlug
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
  return `https://meet.jit.si/${safe || 'wbc-global-live-lobby'}`;
}
