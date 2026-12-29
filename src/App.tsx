/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Check, ChevronDown, Mail, MapPin, Menu, ShieldCheck, X } from 'lucide-react';
import {
  ASSETS,
  PORTAL_BASE_URL,
  SOCIAL_LINKS,
  officeMailtoHref,
  portalLink,
} from './data/wbcData';
import {
  DEFAULT_LOCALE,
  getLanguageByCode,
  persistLocale,
  readStoredLocale,
  type LocaleCode,
} from './data/languagesData';
import { LanguageSelector } from './components/LanguageSelector';
import {
  TranslationStatusBanner,
  type TranslationIssueReason,
} from './components/TranslationStatusBanner';
import type { CountryEntry } from './data/globalNetwork';
import { DEDICATED_PAGES, type PageRoute } from './data/programPagesData';
import { CountryFlag } from './components/CountryFlag';
import { HeroVideo } from './components/HeroVideo';
import { FlagMarquee } from './components/FlagMarquee';
import { VideoAdSection } from './components/VideoAdSection';
import { PublicAnnouncementBanner } from './components/PublicAnnouncementBanner';
import { ToLetAdsSection } from './components/ToLetAdsSection';
import { ToLetVideoSlots34 } from './components/ToLetVideoSlots34';
import { AdvertisingPage } from './components/AdvertisingPage';
import { AdBookingPage } from './components/AdBookingPage';
import { AdminPortalPage } from './components/AdminPortalPage';
import { PromoSlider } from './components/PromoSlider';
import { isValidAdSlotId, type AdSlotId } from './data/adSlotsData';
import { listPublicActiveMedia, type CloudMediaItem } from './data/adminMediaStore';
import { ServicesSection } from './components/ServicesSection';
import { ServiceDetailPage } from './components/ServiceDetailPage';
import {
  SERVICES_CATALOG_25,
  getServiceByNumber,
  getServiceBySlug,
  getServiceSlug,
} from './data/servicesDetailData';
import { MembershipSection } from './components/MembershipSection';
import { DigitalCardVerificationSection } from './components/DigitalCardVerificationSection';
import { WorldBusinessDirectorySection } from './components/WorldBusinessDirectorySection';
import { GlobalMartBannerSection } from './components/GlobalMartBannerSection';
import {
  EMPLOYERS_PORTAL_URL,
  GlobalPlatformsSection,
  JOBS_INFO_URL,
  JOBS_PORTAL_URL,
  LIFE_PARTNER_INFO_URL,
  LIFE_PARTNER_PORTAL_URL,
} from './components/GlobalPlatformsSection';
import { GlobalJobsPage } from './components/GlobalJobsPage';
import { LifePartnerPage } from './components/LifePartnerPage';
import { EventsPage } from './components/EventsPage';
import { GlobalExpoPage } from './components/GlobalExpoPage';
import { ReferralProgramPage } from './components/ReferralProgramPage';
import { LiveVirtualExhibitionPage } from './components/LiveVirtualExhibitionPage';
import { LiveVirtualExhibitionHomeSection } from './components/LiveVirtualExhibitionHomeSection';
import { LiveExhibitionTopFlyers } from './components/LiveExhibitionTopFlyers';
import { ExhibitorStallPage } from './components/ExhibitorStallPage';
import {
  listApprovedExhibitors,
  type ExhibitorRecord,
} from './data/liveExhibitionStore';
import { MembershipProfilePage } from './components/MembershipProfilePage';
import { LegalTermsPage } from './components/LegalTermsPage';
import { LegalAndInnovationSection } from './components/LegalAndInnovationSection';
import { GlobalChamberMouSection } from './components/GlobalChamberMouSection';
import { GlobalNetworkSection } from './components/GlobalNetworkSection';
import { ProgramsDirectoryGrid } from './components/ProgramsDirectoryGrid';
import {
  AmbassadorsPage,
  CorporatePartnersPage,
  CoordinatorsPage,
  FranchiseSalesPage,
  GlobalMartPage,
  JointVenturePage,
  ServiceProvidersPage,
  StudentInternshipPage,
} from './components/ProgramPages';
import { WHATSAPP_DISPLAY, WHATSAPP_URL, WhatsAppFloatButton, WhatsAppIcon } from './components/WhatsAppIcon';
import { OfficesAndContact } from './components/OfficesAndContact';
import { LegalModal } from './components/LegalModal';
import { WbcChatApp } from './components/chat/WbcChatApp';
import { WbcChatFloatButton } from './components/WbcChatFloatButton';
import { WbcAiEcosystemPage } from './components/ai/WbcAiEcosystemPage';
import { WbcAiFloatButton } from './components/ai/WbcAiFloatButton';
import { InvestorCollaborationPage } from './components/InvestorCollaborationPage';
import { StudyAbroadPage } from './components/StudyAbroadPage';
import {
  VipServiceProvidersPage,
  type VipPageTab,
} from './components/vip/VipServiceProvidersPage';

const ACTIVE_HUBS = [
  { code: 'US', name: 'USA' },
  { code: 'NL', name: 'Netherlands (Under Process)' },
  { code: 'DE', name: 'Germany' },
  { code: 'MY', name: 'Malaysia' },
  { code: 'ZA', name: 'South Africa' },
  { code: 'PK', name: 'Pakistan' },
];

const VALID_PAGES: PageRoute[] = [
  'home',
  'membership',
  'ambassadors',
  'joint-venture',
  'corporate-partners',
  'coordinators',
  'service-providers',
  'franchise-sales',
  'student-internship',
  'study-abroad',
  'global-mart',
  'global-jobs',
  'life-partner',
  'events',
  'global-expo',
  'live-virtual-exhibition',
  'referral-program',
  'vip-service-providers',
  'investor-collaboration',
  'advertising',
  'ad-booking',
  'admin',
  'chat',
  'ai-assistant',
  'legal-terms',
  'service-detail',
];

const CLEAN_PATH_ROUTES: Partial<Record<PageRoute, string>> = {
  membership: '/membership-benefits-2027',
  ambassadors: '/global-ambassadorship',
  'joint-venture': '/country-city-jv',
  'corporate-partners': '/discount-card',
  coordinators: '/city-coordinators',
  'service-providers': '/official-service-providers',
  'franchise-sales': '/sell-franchise',
  'student-internship': '/student-youth-program',
  'study-abroad': '/study-abroad',
  'global-mart': '/marketplace',
  'global-jobs': '/global-jobs',
  'life-partner': '/life-partner',
  events: '/events-conferences',
  'global-expo': '/global-expo',
  'live-virtual-exhibition': '/virtual-exhibition',
  'referral-program': '/referral-bonus',
  'vip-service-providers': '/presidential-vip',
  'investor-collaboration': '/global-investor-program',
  advertising: '/advertising-rates',
  'ad-booking': '/to-let-booking',
  'legal-terms': '/legal-status',
  admin: '/admin',
  chat: '/chat',
  'ai-assistant': '/ai-assistant',
};

const DEFAULT_SEO = {
  title: 'WBC International — World Business Collaboration',
  description:
    'WBC International connects businesses, entrepreneurs, investors, professionals, and global opportunities across 100 target countries and 1,000 major business cities.',
  url: 'https://www.wbcintl.com/',
};

const ROUTE_SEO: Partial<Record<PageRoute, { title: string; description: string; url: string }>> = {
  'global-jobs': {
    title: 'WBC Global Jobs & Careers | WBC International',
    description:
      'Discover global employment opportunities and connect with employers through WBC Global Jobs. Explore careers and register as a job seeker or employer.',
    url: 'https://www.wbcintl.com/global-jobs',
  },
  'life-partner': {
    title: 'WBC Global Life Partner & Matrimonial | WBC International',
    description:
      'Find meaningful connections and explore suitable life partner profiles through WBC Global Life Partner, a dignified and privacy-focused matrimonial platform.',
    url: 'https://www.wbcintl.com/life-partner',
  },
  'global-mart': {
    title: 'WBC International Marketplace | Global Digital Trade & Shopping Platform',
    description:
      'Global digital marketplace connecting international buyers, manufacturers, wholesalers, retailers, importers & exporters, investors, consultants, and individual customers worldwide across 50 categories.',
    url: 'https://www.wbcintl.com/marketplace',
  },
  events: {
    title: 'Events, Competitions, Conferences & Leadership Seminar | WBC International',
    description:
      'One unified page for World Business Leadership Competition, Conference & Seminar plus all WBC Events, Competitions & Conferences with 10 award categories and booking on www.wbcportal.com.',
    url: 'https://www.wbcintl.com/events-conferences',
  },
  'global-expo': {
    title: 'WBC International – Global Expo | 50 Industry Categories',
    description:
      'Dedicated Global Expo page featuring 50 Global Industry Exhibition Categories, flagship sectors, planned host countries, and stall booking on www.wbcportal.com.',
    url: 'https://www.wbcintl.com/global-expo',
  },
  'referral-program': {
    title: 'Member Referral & Bonus Program | WBC International',
    description:
      'International-standard single-level member referral system: earn 10%–15% direct commission plus $100 / PKR 15,000 bonus and free renewal credit after 10 verified members.',
    url: 'https://www.wbcintl.com/referral-bonus',
  },
  'live-virtual-exhibition': {
    title: 'WBC Global Live — World Business Expo & Live Show | WBC International',
    description:
      'One World. One Business Platform. 3D + 2D Virtual Exhibition, 10 Live Business TV shows, Real Estate Hall 36, VIP Lounge, Single Sign-On, and AI Business Assistant.',
    url: 'https://www.wbcintl.com/virtual-exhibition',
  },
  'ai-assistant': {
    title: 'WBC AI Agents Ecosystem | 5 Role-Based AI Assistants',
    description:
      'Access the 5 central WBC International AI Agents for membership guidance, B2B trade, global expansion, careers, and executive admin intelligence in English and Urdu.',
    url: 'https://www.wbcportal.com/ai-assistant',
  },
  advertising: {
    title: 'Advertising & Direct Booking Deep Links | WBC International',
    description:
      'Official advertising rate card and direct booking deep links for Small ($100 · 30s), Medium ($200 · 50s), and Large ($350 · 1 min) Flyers (100 ads), Business Class Videos ($250 / PKR 65k), Executive Class Video ($500 / PKR 125k), and 5%–20% member discounts on www.wbcintl.com.',
    url: 'https://www.wbcintl.com/advertising-rates',
  },
  'ad-booking': {
    title: 'TO LET Ad Booking & Payment | WBC International',
    description:
      'Register and book flyer and 10-second video advertising slots on www.wbcintl.com via www.wbcportal.com/advertise.',
    url: 'https://www.wbcintl.com/to-let-booking',
  },
  'vip-service-providers': {
    title: 'Presidential VIP Membership & Official Service Providers | WBC International',
    description:
      'Official WBC Presidential VIP Membership and Global Official Service Provider Network featuring 50 categories across 10 departments, digital QR credentials, and public verification.',
    url: 'https://www.wbcintl.com/presidential-vip',
  },
  'investor-collaboration': {
    title: 'Global Investor & Project Collaboration Program | WBC International',
    description:
      'Controlled, vetted project matching platform with 8 defined core services led from Islamabad, Pakistan with Presidential VIP Membership priority access.',
    url: 'https://www.wbcintl.com/global-investor-program',
  },
  'study-abroad': {
    title: 'Study Abroad & Consultancy Service Providers | WBC International',
    description:
      'Connect students with verified universities, colleges, institutes, and licensed consultancy providers. Guidance and introductions only — no visas or jobs.',
    url: 'https://www.wbcintl.com/study-abroad',
  },
  membership: {
    title: 'Membership Profile & Benefits 2027 | WBC International',
    description:
      'Complete 2027 Membership Profile with English & Urdu benefits, 5 official cards, verification steps, and 10 discount sectors (5%–20%).',
    url: 'https://www.wbcintl.com/membership-benefits-2027',
  },
  ambassadors: {
    title: 'Global Ambassadorship Program | WBC International',
    description:
      '20 Global Business Ambassador sectors and 24 Life & Society Ambassador sectors connecting leaders worldwide.',
    url: 'https://www.wbcintl.com/global-ambassadorship',
  },
  'joint-venture': {
    title: 'Country & City Joint Venture | WBC International',
    description:
      'Full 15-section JV framework, fees, revenue-sharing policy, implementation plan, and USA 5-region franchise structure.',
    url: 'https://www.wbcintl.com/country-city-jv',
  },
  'corporate-partners': {
    title: 'Discount Card & Corporate Partners | WBC International',
    description:
      'Join the WBC Membership & Shopping Discount Card partner network across 33 categories with 5%–20% member offers.',
    url: 'https://www.wbcintl.com/discount-card',
  },
  coordinators: {
    title: 'Global City Coordinators Program | WBC International',
    description:
      'Student, Women Business, Business Development, and Executive Elite Coordinator tracks across 100 countries and 20,000 positions.',
    url: 'https://www.wbcintl.com/city-coordinators',
  },
  'service-providers': {
    title: 'Official WBC Services Provider | WBC International',
    description:
      'Register as an accredited Call Center, Marketing, IT, Legal, Audit, Education, or Trade service provider across 20 departments.',
    url: 'https://www.wbcintl.com/official-service-providers',
  },
  'franchise-sales': {
    title: 'Sell Your Company Franchise | WBC International',
    description:
      'Franchise development, investor matchmaking, and global brand expansion across 20 major industries.',
    url: 'https://www.wbcintl.com/sell-franchise',
  },
  'student-internship': {
    title: 'Student Development & Global Youth Program | WBC International',
    description:
      'Practical internships, Study Abroad institute connections, and global youth mentorship (consultancy guidance only — no visas or jobs).',
    url: 'https://www.wbcintl.com/student-youth-program',
  },
  'legal-terms': {
    title: 'Legal Status & Membership Terms | WBC International',
    description:
      'Official Legal Status Notice, Pakistan-only Discount Card expansion policy, and the complete 24-clause Business Membership Terms & Conditions.',
    url: 'https://www.wbcintl.com/legal-status',
  },
  admin: {
    title: 'Admin Control Center | WBC International',
    description: 'Authorized administration panel for WBC International.',
    url: 'https://www.wbcintl.com/admin',
  },
  chat: {
    title: 'WBC International Chat | Connect Globally. Collaborate Instantly.',
    description:
      'Private and group business text messaging with approved document and image sharing for verified WBC International members.',
    url: 'https://www.wbcintl.com/chat',
  },
};

function upsertMetaTag(attr: 'name' | 'property', key: string, content: string): void {
  let tag = document.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attr, key);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

function readCurrentPage(): PageRoute {
  const path = window.location.pathname.replace(/\/+$/, '').toLowerCase();
  if (
    path === '/global-jobs' ||
    path === '/jobs' ||
    path === '/employer-registration' ||
    path === '/jobs-faq'
  ) {
    return 'global-jobs';
  }
  if (path === '/life-partner' || path === '/matrimonial-faq') {
    return 'life-partner';
  }
  if (
    path === '/events' ||
    path === '/events-conferences' ||
    path === '/leadership-conference'
  ) {
    return 'events';
  }
  if (path === '/global-expo') return 'global-expo';
  if (path === '/referral-program' || path === '/referral-bonus') {
    return 'referral-program';
  }
  if (path === '/vip-service-providers' || path === '/presidential-vip') {
    return 'vip-service-providers';
  }
  if (
    path === '/investor-collaboration' ||
    path === '/global-investor-program'
  ) {
    return 'investor-collaboration';
  }
  if (
    path === '/advertise' ||
    path === '/advertising' ||
    path === '/advertising-rates'
  ) {
    return 'advertising';
  }
  if (path === '/ad-booking' || path === '/to-let-booking') return 'ad-booking';
  if (
    path === '/membership' ||
    path === '/membership-benefits-2027' ||
    path === '/membership-portal' ||
    path === '/register' ||
    path === '/login'
  ) {
    return 'membership';
  }
  if (
    path === '/ambassador' ||
    path === '/ambassadors' ||
    path === '/global-ambassadorship'
  ) {
    return 'ambassadors';
  }
  if (
    path === '/joint-venture' ||
    path === '/country-city-jv' ||
    path === '/country-jv' ||
    path === '/country-jv-form' ||
    path === '/city-jv-form'
  ) {
    return 'joint-venture';
  }
  if (path === '/discount-card' || path === '/discount-partners') {
    return 'corporate-partners';
  }
  if (path === '/coordinator' || path === '/city-coordinators') {
    return 'coordinators';
  }
  if (path === '/service-providers' || path === '/official-service-providers') {
    return 'service-providers';
  }
  if (path === '/franchise' || path === '/sell-franchise') {
    return 'franchise-sales';
  }
  if (path === '/student-youth-program' || path === '/student-internship') {
    return 'student-internship';
  }
  if (path === '/study-abroad') return 'study-abroad';
  if (path === '/marketplace' || path === '/global-mart') return 'global-mart';
  if (path === '/b2b-matching') return 'service-detail';
  if (
    path === '/legal-status' ||
    path === '/legal-terms' ||
    path === '/terms' ||
    path === '/privacy-policy' ||
    path === '/refund-policy' ||
    path === '/code-of-conduct'
  ) {
    return 'legal-terms';
  }
  if (path === '/admin') return 'admin';
  if (path === '/chat') return 'chat';
  if (path === '/ai-assistant' || path === '/ai-agents') return 'ai-assistant';
  if (/^\/service\/(\d{1,2})$/i.test(path)) return 'service-detail';
  if (/^\/services\/[a-z0-9-]+$/i.test(path)) return 'service-detail';
  if (
    path === '/live-virtual-exhibition' ||
    path === '/virtual-exhibition' ||
    path === '/global-live' ||
    path.startsWith('/virtual-exhibition/') ||
    path.startsWith('/exhibitor/')
  ) {
    return 'live-virtual-exhibition';
  }
  const hashRaw = window.location.hash.replace(/^#\/?/, '').split('?')[0].trim();
  if (/^service\/(\d{1,2})$/i.test(hashRaw)) return 'service-detail';
  if (/^services\/[a-z0-9-]+$/i.test(hashRaw)) return 'service-detail';
  const hash = hashRaw as PageRoute;
  return VALID_PAGES.includes(hash) ? hash : 'home';
}

function readInitialLveTabFromLocation(): string | undefined {
  const path = window.location.pathname.replace(/\/+$/, '').toLowerCase();
  const hallMatch = path.match(/^\/virtual-exhibition\/hall-(\d{1,2})(?:-[a-z0-9-]+)?$/);
  if (hallMatch) {
    return `hall:${hallMatch[1].padStart(2, '0')}`;
  }
  if (
    path === '/virtual-exhibition' ||
    path === '/live-virtual-exhibition' ||
    path === '/global-live'
  ) {
    const hallParam = new URLSearchParams(window.location.search).get('hall');
    if (hallParam && /^\d{1,2}$/.test(hallParam.trim())) {
      return `hall:${hallParam.trim().padStart(2, '0')}`;
    }
  }
  return undefined;
}

function readLocationSideEffect():
  | { type: 'scroll'; id: string }
  | { type: 'legal-modal'; docId: string }
  | null {
  const path = window.location.pathname.replace(/\/+$/, '').toLowerCase();
  if (path === '/business-directory') return { type: 'scroll', id: 'business-directory' };
  if (path === '/innovation-forum') return { type: 'scroll', id: 'innovation-forum' };
  if (path === '/verify-qr') return { type: 'scroll', id: 'digital-card-verification' };
  if (path === '/terms') return { type: 'scroll', id: 'terms-clauses' };
  if (path === '/cookie-notice') return { type: 'legal-modal', docId: 'privacy' };
  if (path === '/non-visa-disclaimer') return { type: 'legal-modal', docId: 'official-notice' };
  if (path === '/intellectual-property') return { type: 'legal-modal', docId: 'terms' };
  return null;
}

function readServiceNumberFromLocation(): string {
  const path = window.location.pathname.replace(/\/+$/, '');
  if (path.toLowerCase() === '/b2b-matching') return '03';
  const pathMatch = path.match(/^\/service\/(\d{1,2})$/i);
  if (pathMatch) return pathMatch[1].padStart(2, '0');
  const slugMatch = path.match(/^\/services\/([a-z0-9-]+)$/i);
  if (slugMatch) {
    const byNum = /^\d{1,2}$/.test(slugMatch[1])
      ? getServiceByNumber(slugMatch[1])
      : undefined;
    const bySlug = getServiceBySlug(slugMatch[1]);
    if (byNum || bySlug) return (byNum ?? bySlug)!.number;
  }
  const hashRaw = window.location.hash.replace(/^#\/?/, '').split('?')[0].trim();
  const hashMatch = hashRaw.match(/^service\/(\d{1,2})$/i);
  if (hashMatch) return hashMatch[1].padStart(2, '0');
  const hashSlugMatch = hashRaw.match(/^services\/([a-z0-9-]+)$/i);
  if (hashSlugMatch) {
    const bySlug = getServiceBySlug(hashSlugMatch[1]);
    if (bySlug) return bySlug.number;
  }
  return '01';
}

function readSlotFromLocation(): AdSlotId | null {
  const searchParams = new URLSearchParams(window.location.search);
  const directSlot = searchParams.get('slot');
  if (isValidAdSlotId(directSlot)) return directSlot;
  const hashQuery = window.location.hash.split('?')[1];
  if (hashQuery) {
    const hashSlot = new URLSearchParams(hashQuery).get('slot');
    if (isValidAdSlotId(hashSlot)) return hashSlot;
  }
  return null;
}

function readExhibitorSlug(): string | null {
  const path = window.location.pathname.replace(/\/+$/, '');
  const match = path.match(/^\/exhibitor\/([a-zA-Z0-9-]+)$/i);
  return match ? match[1].toLowerCase() : null;
}

function clearGoogleTranslateCookies(): void {
  const host = window.location.hostname;
  document.cookie = 'googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
  document.cookie = `googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; domain=${host}; path=/;`;
  document.cookie = `googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; domain=.${host}; path=/;`;
}

function setGoogleTranslateCookie(gtCode: string): void {
  const value = `/en/${gtCode}`;
  const host = window.location.hostname;
  document.cookie = `googtrans=${value}; path=/;`;
  if (host.includes('.')) {
    document.cookie = `googtrans=${value}; domain=.${host}; path=/;`;
  }
}

function getGoogleTranslateFlags(): { ready: boolean; error: boolean } {
  const win = window as unknown as { __wbcGtReady?: boolean; __wbcGtError?: boolean };
  return { ready: Boolean(win.__wbcGtReady), error: Boolean(win.__wbcGtError) };
}

function reloadGoogleTranslateScript(): void {
  const win = window as unknown as { __wbcGtReady?: boolean; __wbcGtError?: boolean };
  win.__wbcGtError = false;
  const old = document.getElementById('wbc-gt-script');
  if (old) old.remove();
  const script = document.createElement('script');
  script.id = 'wbc-gt-script';
  script.type = 'text/javascript';
  script.async = true;
  script.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
  script.onerror = () => {
    win.__wbcGtError = true;
  };
  document.body.appendChild(script);
}

export default function App() {
  const [locale, setLocale] = useState<LocaleCode>(() =>
    typeof window !== 'undefined' ? readStoredLocale() : DEFAULT_LOCALE
  );
  const [activePage, setActivePage] = useState<PageRoute>(() =>
    typeof window !== 'undefined' ? readCurrentPage() : 'home'
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [platformsMenuOpen, setPlatformsMenuOpen] = useState(false);
  const [selectedCountryCode, setSelectedCountryCode] = useState<string | null>(null);
  const [selectedAdSlot, setSelectedAdSlot] = useState<AdSlotId>(() =>
    typeof window !== 'undefined' ? (readSlotFromLocation() ?? 'flyer') : 'flyer'
  );
  const [highlightedAdSlot, setHighlightedAdSlot] = useState<AdSlotId | undefined>(() =>
    typeof window !== 'undefined' ? (readSlotFromLocation() ?? undefined) : undefined
  );
  const [liveMedia, setLiveMedia] = useState<CloudMediaItem[]>([]);
  const [approvedExhibitors, setApprovedExhibitors] = useState<ExhibitorRecord[]>([]);
  const [exhibitorSlug, setExhibitorSlug] = useState<string | null>(() =>
    typeof window !== 'undefined' ? readExhibitorSlug() : null
  );
  const [selectedServiceNumber, setSelectedServiceNumber] = useState<string>(() =>
    typeof window !== 'undefined' ? readServiceNumberFromLocation() : '01'
  );
  const [lveInitialTab, setLveInitialTab] = useState<string | undefined>(() =>
    typeof window !== 'undefined' ? readInitialLveTabFromLocation() : undefined
  );
  const [vipInitialTab, setVipInitialTab] = useState<VipPageTab>('overview');
  const [legalOpen, setLegalOpen] = useState(false);
  const [legalInitialDoc, setLegalInitialDoc] = useState<string>('official-notice');
  const [translationIssue, setTranslationIssue] = useState<{
    locale: LocaleCode;
    reason: TranslationIssueReason;
  } | null>(null);
  const pollTimerRef = useRef<number | null>(null);
  const platformsMenuRef = useRef<HTMLDivElement | null>(null);

  const reloadLiveMedia = () => {
    listPublicActiveMedia().then(setLiveMedia);
  };

  const reloadApprovedExhibitors = () => {
    listApprovedExhibitors().then(setApprovedExhibitors);
  };

  useEffect(() => {
    reloadLiveMedia();
    reloadApprovedExhibitors();
    return () => {
      if (pollTimerRef.current !== null) {
        window.clearTimeout(pollTimerRef.current);
      }
    };
  }, []);

  const currentLang = getLanguageByCode(locale);
  const t = currentLang.ui;

  useEffect(() => {
    document.documentElement.dir = currentLang.dir;
    document.documentElement.lang = currentLang.code;
  }, [currentLang.code, currentLang.dir]);

  const stopPolling = () => {
    if (pollTimerRef.current !== null) {
      window.clearTimeout(pollTimerRef.current);
      pollTimerRef.current = null;
    }
  };

  const triggerGoogleCombo = (
    targetLocale: LocaleCode,
    gtCode: string,
    attemptsLeft = 14,
    reportFailures = true
  ) => {
    stopPolling();
    const combo = document.querySelector<HTMLSelectElement>('.goog-te-combo');
    if (combo) {
      const hasOption = Array.from(combo.options).some((opt) => opt.value === gtCode);
      if (!hasOption) {
        if (reportFailures) {
          setTranslationIssue({ locale: targetLocale, reason: 'unsupported' });
        }
        return;
      }
      setTranslationIssue(null);
      if (combo.value !== gtCode) {
        combo.value = gtCode;
        combo.dispatchEvent(new Event('change'));
      }
      return;
    }

    const { error } = getGoogleTranslateFlags();
    if (error) {
      if (reportFailures) {
        setTranslationIssue({ locale: targetLocale, reason: 'blocked' });
      }
      return;
    }

    if (attemptsLeft > 0) {
      pollTimerRef.current = window.setTimeout(
        () => triggerGoogleCombo(targetLocale, gtCode, attemptsLeft - 1, reportFailures),
        450
      );
    } else if (reportFailures) {
      setTranslationIssue({ locale: targetLocale, reason: 'blocked' });
    }
  };

  // Restore saved non-English translation cleanly when the page loads/refreshes
  useEffect(() => {
    const option = getLanguageByCode(locale);
    if (option.isEnglishVariant || option.googleCode === 'en') {
      clearGoogleTranslateCookies();
      return;
    }
    setGoogleTranslateCookie(option.googleCode);
    triggerGoogleCombo(option.code, option.googleCode);
    // Intentionally run once on mount to hydrate Google Translate from stored preference
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep Google Translate synced when switching between dedicated SPA pages
  useEffect(() => {
    const option = getLanguageByCode(locale);
    if (!option.isEnglishVariant && option.googleCode !== 'en') {
      const timer = window.setTimeout(() => {
        triggerGoogleCombo(option.code, option.googleCode, 4, false);
      }, 150);
      return () => window.clearTimeout(timer);
    }
    return undefined;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activePage, locale]);

  const applyLanguage = (nextLocale: LocaleCode) => {
    stopPolling();
    const nextOption = getLanguageByCode(nextLocale);
    const prevOption = getLanguageByCode(locale);
    setLocale(nextLocale);
    persistLocale(nextLocale);
    setTranslationIssue(null);
    document.documentElement.dir = nextOption.dir;
    document.documentElement.lang = nextOption.code;

    if (nextOption.isEnglishVariant || nextOption.googleCode === 'en') {
      clearGoogleTranslateCookies();
      const wasTranslatedDom =
        !prevOption.isEnglishVariant ||
        document.documentElement.classList.contains('translated-ltr') ||
        document.documentElement.classList.contains('translated-rtl');
      const combo = document.querySelector<HTMLSelectElement>('.goog-te-combo');
      if (combo) {
        combo.value = 'en';
        combo.dispatchEvent(new Event('change'));
      }
      // Guarantee pristine original English copy when reverting from a translated DOM
      if (wasTranslatedDom) {
        window.setTimeout(() => {
          if (
            document.documentElement.classList.contains('translated-ltr') ||
            document.documentElement.classList.contains('translated-rtl')
          ) {
            window.location.reload();
          }
        }, 250);
      }
      return;
    }

    setGoogleTranslateCookie(nextOption.googleCode);
    triggerGoogleCombo(nextOption.code, nextOption.googleCode);
  };

  const retryTranslation = () => {
    const option = getLanguageByCode(locale);
    if (option.isEnglishVariant || option.googleCode === 'en') return;
    setTranslationIssue(null);
    const combo = document.querySelector<HTMLSelectElement>('.goog-te-combo');
    if (!combo) {
      reloadGoogleTranslateScript();
    }
    setGoogleTranslateCookie(option.googleCode);
    triggerGoogleCombo(option.code, option.googleCode, 14, true);
  };

  useEffect(() => {
    const applyLocationSideEffects = () => {
      const effect = readLocationSideEffect();
      if (!effect) return;
      if (effect.type === 'legal-modal') {
        setLegalInitialDoc(effect.docId);
        setLegalOpen(true);
      } else {
        window.setTimeout(() => {
          const el = document.getElementById(effect.id);
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 120);
      }
    };

    applyLocationSideEffects();

    const onLocationChange = () => {
      setActivePage(readCurrentPage());
      setLveInitialTab(readInitialLveTabFromLocation());
      setExhibitorSlug(readExhibitorSlug());
      setSelectedServiceNumber(readServiceNumberFromLocation());
      const locSlot = readSlotFromLocation();
      if (locSlot) {
        setSelectedAdSlot(locSlot);
        setHighlightedAdSlot(locSlot);
      } else {
        setHighlightedAdSlot(undefined);
      }
      applyLocationSideEffects();
    };
    window.addEventListener('hashchange', onLocationChange);
    window.addEventListener('popstate', onLocationChange);
    return () => {
      window.removeEventListener('hashchange', onLocationChange);
      window.removeEventListener('popstate', onLocationChange);
    };
  }, []);

  useEffect(() => {
    let seo = ROUTE_SEO[activePage] ?? DEFAULT_SEO;
    if (activePage === 'service-detail') {
      const svc = getServiceByNumber(selectedServiceNumber) ?? SERVICES_CATALOG_25[0];
      seo = {
        title: `Service ${svc.number}: ${svc.title} | WBC International`,
        description: svc.shortDescription,
        url: `https://www.wbcintl.com/services/${getServiceSlug(svc)}`,
      };
    }
    document.title = seo.title;
    upsertMetaTag('name', 'description', seo.description);
    upsertMetaTag('property', 'og:title', seo.title);
    upsertMetaTag('property', 'og:description', seo.description);
    upsertMetaTag('property', 'og:url', seo.url);
  }, [activePage, selectedServiceNumber]);

  useEffect(() => {
    if (!platformsMenuOpen) return undefined;
    const onClickOutside = (event: MouseEvent) => {
      if (platformsMenuRef.current && !platformsMenuRef.current.contains(event.target as Node)) {
        setPlatformsMenuOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setPlatformsMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onClickOutside);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [platformsMenuOpen]);

  const navigateTo = (page: PageRoute) => {
    setMobileMenuOpen(false);
    setPlatformsMenuOpen(false);
    setExhibitorSlug(null);
    if (page !== 'live-virtual-exhibition') setLveInitialTab(undefined);
    if (page !== 'vip-service-providers') setVipInitialTab('overview');
    setActivePage(page);
    const cleanPath = CLEAN_PATH_ROUTES[page];
    if (page === 'home') {
      window.history.pushState(null, '', '/');
    } else if (cleanPath) {
      window.history.pushState(null, '', cleanPath);
    } else {
      window.history.pushState(null, '', `/#/${page}`);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openExhibitionTab = (tab?: string) => {
    setLveInitialTab(tab);
    setExhibitorSlug(null);
    setActivePage('live-virtual-exhibition');
    window.history.pushState(null, '', '/virtual-exhibition');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openVipTab = (tab: VipPageTab) => {
    setMobileMenuOpen(false);
    setPlatformsMenuOpen(false);
    setExhibitorSlug(null);
    setVipInitialTab(tab);
    setActivePage('vip-service-providers');
    window.history.pushState(null, '', '/presidential-vip');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openExhibitorStall = (slug: string) => {
    setExhibitorSlug(slug.toLowerCase());
    setActivePage('live-virtual-exhibition');
    window.history.pushState(null, '', `/exhibitor/${encodeURIComponent(slug.toLowerCase())}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openServiceDetail = (serviceNumber: string) => {
    const padded = serviceNumber.padStart(2, '0');
    const entry = getServiceByNumber(padded);
    setMobileMenuOpen(false);
    setPlatformsMenuOpen(false);
    setExhibitorSlug(null);
    if (entry?.existingPage) {
      navigateTo(entry.existingPage);
      return;
    }
    setSelectedServiceNumber(padded);
    setActivePage('service-detail');
    const slug = entry ? getServiceSlug(entry) : padded;
    window.history.pushState(null, '', `/services/${slug}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToHomeSection = (id: string) => {
    setMobileMenuOpen(false);
    setPlatformsMenuOpen(false);
    if (activePage !== 'home') {
      setActivePage('home');
      window.history.pushState(null, '', '/');
      window.setTimeout(() => {
        const el = document.getElementById(id);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
      return;
    }
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSelectCountryFromMarquee = (country: CountryEntry) => {
    setSelectedCountryCode(country.code);
    scrollToHomeSection('network');
  };

  const renderActivePage = () => {
    const shared = { onBack: () => navigateTo('home'), onNavigate: navigateTo };
    switch (activePage) {
      case 'membership':
        return (
          <MembershipProfilePage
            onBack={() => navigateTo('home')}
            onOpenTermsPage={() => navigateTo('legal-terms')}
            onOpenReferralProgram={() => navigateTo('referral-program')}
          />
        );
      case 'referral-program':
        return (
          <ReferralProgramPage
            onBack={() => navigateTo('home')}
            onOpenMembership={() => navigateTo('membership')}
            onNavigate={navigateTo}
          />
        );
      case 'vip-service-providers':
        return (
          <VipServiceProvidersPage
            onBack={() => navigateTo('home')}
            initialTab={vipInitialTab}
            onNavigate={navigateTo}
          />
        );
      case 'investor-collaboration':
        return (
          <InvestorCollaborationPage
            onBack={() => navigateTo('home')}
            onOpenMembership={() => navigateTo('membership')}
            onOpenChat={() => navigateTo('chat')}
            onNavigate={navigateTo}
          />
        );
      case 'legal-terms':
        return <LegalTermsPage onBack={() => navigateTo('home')} />;
      case 'ambassadors':
        return <AmbassadorsPage {...shared} />;
      case 'joint-venture':
        return <JointVenturePage {...shared} />;
      case 'corporate-partners':
        return <CorporatePartnersPage {...shared} />;
      case 'coordinators':
        return <CoordinatorsPage {...shared} />;
      case 'service-providers':
        return <ServiceProvidersPage {...shared} />;
      case 'franchise-sales':
        return <FranchiseSalesPage {...shared} />;
      case 'student-internship':
        return <StudentInternshipPage {...shared} />;
      case 'study-abroad':
        return (
          <StudyAbroadPage
            onBack={() => navigateTo('home')}
            onNavigate={navigateTo}
          />
        );
      case 'global-mart':
        return <GlobalMartPage {...shared} />;
      case 'global-jobs':
        return <GlobalJobsPage onBack={() => navigateTo('home')} />;
      case 'life-partner':
        return <LifePartnerPage onBack={() => navigateTo('home')} />;
      case 'events':
        return (
          <EventsPage
            onBack={() => navigateTo('home')}
            onOpenGlobalExpo={() => navigateTo('global-expo')}
            onNavigate={navigateTo}
          />
        );
      case 'global-expo':
        return (
          <GlobalExpoPage
            onBack={() => navigateTo('home')}
            onOpenLeadership={() => navigateTo('events')}
            onNavigate={navigateTo}
          />
        );
      case 'live-virtual-exhibition': {
        if (exhibitorSlug) {
          const found = approvedExhibitors.find(
            (e) => e.slug.toLowerCase() === exhibitorSlug.toLowerCase()
          );
          if (found) {
            return (
              <ExhibitorStallPage
                exhibitor={found}
                onBack={() => openExhibitionTab('halls')}
                onOpenMarketplace={() => navigateTo('global-mart')}
                onOpenChat={() => navigateTo('chat')}
              />
            );
          }
        }
        return (
          <LiveVirtualExhibitionPage
            approvedExhibitors={approvedExhibitors}
            initialTab={lveInitialTab}
            onBack={() => navigateTo('home')}
            onOpenExhibitor={openExhibitorStall}
            onOpenMarketplace={() => navigateTo('global-mart')}
            onOpenChat={() => navigateTo('chat')}
            onNavigate={navigateTo}
          />
        );
      }
      case 'advertising':
        return (
          <AdvertisingPage
            initialSlot={highlightedAdSlot}
            onBack={() => navigateTo('home')}
            onBookSlot={(slotId) => {
              setSelectedAdSlot(slotId);
              navigateTo('ad-booking');
            }}
          />
        );
      case 'ad-booking':
        return (
          <AdBookingPage
            initialSlot={selectedAdSlot}
            onBack={() => navigateTo('home')}
            onOpenAdvertising={() => navigateTo('advertising')}
          />
        );
      case 'service-detail': {
        const svc = getServiceByNumber(selectedServiceNumber) ?? SERVICES_CATALOG_25[0];
        return (
          <ServiceDetailPage
            service={svc}
            onBack={() => scrollToHomeSection('services')}
            onNavigate={navigateTo}
            onOpenService={openServiceDetail}
            onOpenAdmin={() => navigateTo('admin')}
          />
        );
      }
      case 'admin':
        return (
          <AdminPortalPage
            onBack={() => navigateTo('home')}
            onMediaChanged={reloadLiveMedia}
            onExhibitorsChanged={reloadApprovedExhibitors}
            onOpenPage={navigateTo}
            onOpenService={openServiceDetail}
          />
        );
      default:
        return null;
    }
  };

  if (activePage === 'chat') {
    return <WbcChatApp onExitToSite={() => navigateTo('home')} />;
  }

  if (activePage === 'ai-assistant') {
    return (
      <WbcAiEcosystemPage
        onBack={() => navigateTo('home')}
        onOpenAdmin={() => navigateTo('admin')}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      {/* Strict 3-Zone Top Navigation Bar */}
      <header className="sticky top-0 z-40 h-20 bg-[#050f1e]/95 backdrop-blur-md border-b border-[#c59b38]/25 text-white shadow-[0_6px_24px_-16px_rgba(0,0,0,0.6)]">
        <div className="max-w-[1320px] mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-6">
          {/* Zone 1: Larger WBC logo + single-line brand wordmark */}
          <button
            type="button"
            onClick={() => navigateTo('home')}
            className="flex items-center gap-3 text-white hover:text-[#ebd189] transition-colors whitespace-nowrap shrink-0 cursor-pointer notranslate"
          >
            <img
              src={ASSETS.logo}
              alt="WBC International"
              referrerPolicy="no-referrer"
              className="h-11 sm:h-12 w-auto object-contain shrink-0"
            />
            <span className="font-display text-lg sm:text-xl font-semibold tracking-tight whitespace-nowrap shrink-0">
              WBC International
            </span>
          </button>

          {/* Zone 2: Concise single-line nav links + Global Platforms dropdown */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-4 xl:gap-6 text-sm font-medium text-slate-200"
          >
            <button
              type="button"
              onClick={() => navigateTo('home')}
              className={`hover:text-[#ebd189] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activePage === 'home' ? 'text-[#ebd189]' : ''
              }`}
            >
              {t.navHome}
            </button>
            <a
              href={portalLink('membership')}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#ebd189] transition-colors whitespace-nowrap shrink-0"
            >
              {t.navMembership}
            </a>
            <button
              type="button"
              onClick={() => scrollToHomeSection('partnerships')}
              className="hover:text-[#ebd189] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.navPrograms}
            </button>
            <div ref={platformsMenuRef} className="relative shrink-0">
              <button
                type="button"
                aria-expanded={platformsMenuOpen}
                aria-haspopup="menu"
                onClick={() => setPlatformsMenuOpen((open) => !open)}
                className={`inline-flex items-center gap-1 hover:text-[#ebd189] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activePage === 'global-jobs' ||
                  activePage === 'life-partner' ||
                  activePage === 'vip-service-providers' ||
                  activePage === 'investor-collaboration' ||
                  activePage === 'events' ||
                  activePage === 'live-virtual-exhibition'
                    ? 'text-[#ebd189]'
                    : ''
                }`}
              >
                <span>Global Platforms</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-150 ${
                    platformsMenuOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {platformsMenuOpen && (
                <div
                  role="menu"
                  className="absolute top-full left-0 mt-3 w-72 rounded-lg bg-[#071529] border border-white/15 shadow-xl py-1.5 z-50 max-h-[82vh] overflow-y-auto"
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => navigateTo('global-jobs')}
                    className={`block w-full text-left px-4 py-2 text-sm transition-colors cursor-pointer ${
                      activePage === 'global-jobs'
                        ? 'bg-white/10 text-[#ebd189] font-semibold'
                        : 'text-slate-100 hover:bg-white/10 hover:text-[#ebd189]'
                    }`}
                  >
                    Global Jobs
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => navigateTo('life-partner')}
                    className={`block w-full text-left px-4 py-2 text-sm transition-colors cursor-pointer ${
                      activePage === 'life-partner'
                        ? 'bg-white/10 text-[#ebd189] font-semibold'
                        : 'text-slate-100 hover:bg-white/10 hover:text-[#ebd189]'
                    }`}
                  >
                    Life Partner
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => navigateTo('events')}
                    className={`block w-full text-left px-4 py-2 text-sm transition-colors cursor-pointer ${
                      activePage === 'events'
                        ? 'bg-white/10 text-[#ebd189] font-semibold'
                        : 'text-slate-100 hover:bg-white/10 hover:text-[#ebd189]'
                    }`}
                  >
                    Events &amp; Conferences
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => openExhibitionTab('halls')}
                    className={`block w-full text-left px-4 py-2 text-sm transition-colors cursor-pointer ${
                      activePage === 'live-virtual-exhibition'
                        ? 'bg-white/10 text-[#ebd189] font-semibold'
                        : 'text-slate-100 hover:bg-white/10 hover:text-[#ebd189]'
                    }`}
                  >
                    Live Exhibition
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => navigateTo('investor-collaboration')}
                    className={`block w-full text-left px-4 py-2 text-sm transition-colors cursor-pointer ${
                      activePage === 'investor-collaboration'
                        ? 'bg-white/10 text-[#ebd189] font-semibold'
                        : 'text-slate-100 hover:bg-white/10 hover:text-[#ebd189]'
                    }`}
                  >
                    Investor Collaboration
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => navigateTo('ai-assistant')}
                    className="block w-full text-left px-4 py-2 text-sm text-[#ebd189] hover:bg-white/10 hover:text-white font-semibold transition-colors cursor-pointer"
                  >
                    WBC AI Agents (5)
                  </button>

                  <div className="my-1.5 pt-2 pb-1 px-4 border-t border-white/10 text-[11px] font-semibold uppercase tracking-wider text-[#ebd189]">
                    Official Service Providers
                  </div>
                  {(
                    [
                      { label: 'Become an Official Service Provider', tab: 'apply' },
                      { label: 'Presidential VIP Membership', tab: 'vip' },
                      { label: 'Service Provider Categories', tab: 'categories' },
                      { label: 'Registration & Application', tab: 'apply' },
                      { label: 'Global Service Provider Directory', tab: 'directory' },
                      { label: 'Membership Benefits', tab: 'overview' },
                      { label: 'Verification & Approval', tab: 'verify' },
                    ] as Array<{ label: string; tab: VipPageTab }>
                  ).map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      role="menuitem"
                      onClick={() => openVipTab(item.tab)}
                      className="block w-full text-left px-4 py-1.5 text-xs text-slate-200 hover:bg-white/10 hover:text-[#ebd189] transition-colors cursor-pointer"
                    >
                      {item.label}
                    </button>
                  ))}

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => navigateTo('chat')}
                    className="block w-full text-left px-4 py-2.5 mt-1.5 text-sm text-[#ebd189] font-semibold border-t border-white/10 hover:bg-white/10 transition-colors cursor-pointer"
                  >
                    WBC International Chat
                  </button>
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => openExhibitionTab('halls')}
              className={`hover:text-[#ebd189] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activePage === 'live-virtual-exhibition' ? 'text-[#ebd189]' : ''
              }`}
            >
              Live Exhibition
            </button>
            <button
              type="button"
              onClick={() => navigateTo('global-mart')}
              className={`hover:text-[#ebd189] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activePage === 'global-mart' ? 'text-[#ebd189]' : ''
              }`}
            >
              {t.navGlobalMart}
            </button>
            <button
              type="button"
              onClick={() => navigateTo('advertising')}
              className={`hover:text-[#ebd189] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activePage === 'advertising' ? 'text-[#ebd189]' : ''
              }`}
            >
              {t.navAdvertising}
            </button>
            <button
              type="button"
              onClick={() => scrollToHomeSection('contact')}
              className="hover:text-[#ebd189] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.navContact}
            </button>
          </nav>

          {/* Zone 3: 50-language selector (desktop + mobile) + primary portal CTA + mobile menu trigger */}
          <div className="flex items-center gap-2 shrink-0">
            {activePage !== 'home' && (
              <LanguageSelector
                value={locale}
                onChange={applyLanguage}
                variant="header"
              />
            )}
            <button
              type="button"
              onClick={() => navigateTo('admin')}
              title="Open WBC Website Admin Control Center"
              className={`hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 border text-xs font-bold tracking-wide rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activePage === 'admin'
                  ? 'border-[#ebd189] bg-[#c59b38] text-[#050f1e]'
                  : 'border-[#c59b38]/70 bg-white/5 hover:bg-[#c59b38] text-[#ebd189] hover:text-[#050f1e]'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
              <span>Admin</span>
            </button>
            <a
              href={PORTAL_BASE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 px-4.5 py-2 bg-[#c59b38] hover:bg-[#d9b65c] text-[#050f1e] text-xs font-bold tracking-wide rounded-md transition-colors whitespace-nowrap shrink-0 shadow-sm"
            >
              <span>{t.navPortal}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              className="lg:hidden w-10 h-10 rounded-md border border-white/20 flex items-center justify-center text-white hover:bg-white/10 cursor-pointer shrink-0"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Navigation */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-[#071529] border-b border-white/15 px-4 py-4 max-h-[80vh] overflow-y-auto space-y-1">
            <button
              type="button"
              onClick={() => navigateTo('home')}
              className="block w-full text-left px-3 py-2 text-sm font-semibold text-[#ebd189] hover:bg-white/5 rounded-md cursor-pointer"
            >
              Home Overview
            </button>
            <div className="pt-2 pb-1 px-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
              Dedicated Program Pages
            </div>
            {DEDICATED_PAGES.map((pg) => (
              <button
                key={pg.id}
                type="button"
                onClick={() => navigateTo(pg.id)}
                className={`block w-full text-left px-3 py-2 text-sm rounded-md cursor-pointer ${
                  activePage === pg.id
                    ? 'bg-white/10 text-[#ebd189] font-semibold'
                    : 'text-slate-200 hover:bg-white/5 hover:text-[#ebd189]'
                }`}
              >
                {pg.shortTitle}
              </button>
            ))}
            <div className="pt-3 mt-2 border-t border-white/10 space-y-2.5">
              <div className="flex flex-wrap gap-2">
                <a
                  href={portalLink('membership')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-2 text-xs text-slate-200 bg-white/5 hover:bg-white/10 rounded-md"
                >
                  Membership Cards
                </a>
                <button
                  type="button"
                  onClick={() => navigateTo('chat')}
                  className="px-3 py-2 text-xs font-semibold text-[#050f1e] bg-[#c59b38] hover:bg-[#d9b65c] rounded-md cursor-pointer"
                >
                  WBC Chat
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo('admin')}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-[#ebd189] border border-[#c59b38]/70 bg-white/10 hover:bg-[#c59b38] hover:text-[#050f1e] rounded-md cursor-pointer transition-colors"
                >
                  <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                  <span>Admin Control Center</span>
                </button>
                <button
                  type="button"
                  onClick={() => scrollToHomeSection('contact')}
                  className="px-3 py-2 text-xs text-slate-200 bg-white/5 rounded-md cursor-pointer"
                >
                  Contact &amp; Offices
                </button>
              </div>
              <a
                href={PORTAL_BASE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="sm:hidden inline-flex w-full items-center justify-center gap-1.5 px-4 py-2.5 bg-[#c59b38] hover:bg-[#d9b65c] text-[#050f1e] text-xs font-semibold rounded-md transition-colors"
              >
                <span>{t.navPortal}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
              <LanguageSelector
                value={locale}
                onChange={applyLanguage}
                variant="mobile-drawer"
                onAfterSelect={() => setMobileMenuOpen(false)}
              />
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        {translationIssue && (
          <TranslationStatusBanner
            locale={translationIssue.locale}
            reason={translationIssue.reason}
            onRetry={retryTranslation}
            onResetEnglish={() => applyLanguage(DEFAULT_LOCALE)}
            onDismiss={() => setTranslationIssue(null)}
          />
        )}
        {activePage !== 'home' ? (
          renderActivePage()
        ) : (
          <>
            {/* Hero with Static International Flags & White Buildings Backdrop */}
            <HeroVideo
              t={t}
              locale={locale}
              onChangeLocale={applyLanguage}
            />

            {/* 100 Countries Vector Flag Marquee Slider */}
            <FlagMarquee onSelectCountry={handleSelectCountryFromMarquee} />

            {/* Official WBC International Executive Class Video Section */}
            <VideoAdSection
              cloudMedia={liveMedia}
              onBookSlot={(slotId) => {
                setSelectedAdSlot(slotId);
                navigateTo('ad-booking');
              }}
            />

            {/* Large Flyer 1 — International Public Announcement Banner (Directly Below Executive Class Video) */}
            <PublicAnnouncementBanner
              cloudMedia={liveMedia}
              onBookSlot={(slotId) => {
                setSelectedAdSlot(slotId);
                navigateTo('ad-booking');
              }}
            />

            {/* Flyer Slot (Front Page) & Business Class Video Ad Slots */}
            <ToLetAdsSection
              cloudMedia={liveMedia}
              onBookSlot={(slotId) => {
                setSelectedAdSlot(slotId);
                navigateTo('ad-booking');
              }}
              onOpenAdvertising={() => navigateTo('advertising')}
            />

            {/* Official Flagship Events: Separate Leadership Conference & Global Expo Pages */}
            <PromoSlider
              onOpenEvents={() => navigateTo('events')}
              onOpenGlobalExpo={() => navigateTo('global-expo')}
              onOpenLeadership={() => navigateTo('events')}
            />

            {/* TO LET · Medium Flyer 3 & Medium Flyer 4 (Directly Above Live Virtual Exhibition) */}
            <LiveExhibitionTopFlyers cloudMedia={liveMedia} />

            {/* WBC International Global Live Virtual Exhibition Section */}
            <LiveVirtualExhibitionHomeSection
              approvedExhibitors={approvedExhibitors}
              onOpenExhibition={openExhibitionTab}
              onOpenExhibitor={openExhibitorStall}
              onOpenMarketplace={() => navigateTo('global-mart')}
              onNavigate={navigateTo}
            />

            {/* About, Vision, Mission & Why Join WBC */}
            <section id="about" className="bg-white py-20 lg:py-28 border-b border-slate-200/80">
              <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-stretch">
                  <div className="lg:col-span-6 flex flex-col justify-between gap-8">
                    <div className="space-y-5">
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#9f791e] mb-2.5">
                          About WBC International (Private) Limited
                        </p>
                        <h2 className="font-display text-3xl sm:text-[2.65rem] font-semibold text-[#0a1b34] tracking-tight leading-[1.12]">
                          One Network. Global Connections. Unlimited Possibilities.
                        </h2>
                      </div>

                      <p className="text-sm sm:text-base text-slate-600 leading-[1.75] max-w-xl">
                        WBC International is a global business development, networking, and professional services platform connecting companies, entrepreneurs, startups, investors, students, and women leaders worldwide. This website (<strong className="text-[#0a1b34] font-semibold">www.wbcintl.com</strong>) introduces our global ecosystem, while all operational registrations, member accounts, payments, and partner applications are processed securely through <strong className="text-[#0a1b34] font-semibold">www.wbcportal.com</strong>.
                      </p>
                    </div>

                    <div className="pt-6 border-t border-slate-200/90">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 mb-3.5">
                        Active Regional Presence &amp; Representatives
                      </p>
                      <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5">
                        {ACTIVE_HUBS.map((hub) => (
                          <div key={hub.code} className="inline-flex items-center gap-2 text-sm font-medium text-[#0a1b34]">
                            <CountryFlag code={hub.code} label={hub.name} className="w-6 h-4 rounded-[2px] shadow-xs" />
                            <span>{hub.name}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="p-7 bg-[#f8f6f0] border border-slate-200/90 rounded-xl">
                      <p className="font-mono text-[11px] font-semibold text-[#9f791e] mb-2">01</p>
                      <h3 className="font-display text-xl font-semibold text-[#0a1b34]">Our Vision</h3>
                      <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                        To establish and complete a connected international business network across 100 target countries and 1,000 major business cities, uniting entrepreneurs, investors, and corporate leaders under one platform.
                      </p>
                    </div>

                    <div className="p-7 bg-[#f8f6f0] border border-slate-200/90 rounded-xl">
                      <p className="font-mono text-[11px] font-semibold text-[#9f791e] mb-2">02</p>
                      <h3 className="font-display text-xl font-semibold text-[#0a1b34]">Our Mission</h3>
                      <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                        To facilitate bilateral trade, cross-border joint ventures, professional training, women entrepreneurship, and youth leadership through digital portals and global exhibitions.
                      </p>
                    </div>

                    <div className="relative overflow-hidden sm:col-span-2 p-7 sm:p-8 bg-gradient-to-br from-[#050f1e] via-[#0a1b34] to-[#050f1e] text-white border border-[#c59b38]/40 rounded-xl shadow-[0_18px_40px_-24px_rgba(5,15,30,0.45)]">
                      <div aria-hidden="true" className="wbc-gold-rule absolute inset-x-0 top-0" />
                      <h3 className="font-display text-xl font-semibold text-[#f3df9f]">Why Join WBC International?</h3>
                      <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5 text-xs sm:text-sm text-slate-200">
                        {[
                          'Build international business connections',
                          'Explore global trade & investment',
                          'Develop strategic joint ventures',
                          'Promote your business worldwide',
                          'Access professional training & events',
                          'Enjoy 5%–20% partner discounts',
                        ].map((benefit) => (
                          <div key={benefit} className="flex items-start gap-2.5">
                            <Check className="w-4 h-4 text-[#ebd189] shrink-0 mt-0.5" aria-hidden="true" />
                            <span>{benefit}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Global Chambers of Commerce, Business Councils & Women's Chambers MoU Collaboration Note */}
            <GlobalChamberMouSection onViewMembership={() => scrollToHomeSection('membership')} />

            {/* Dedicated Program Pages Hub + WBC Global Mart + Poster Ad Slot */}
            <ProgramsDirectoryGrid onNavigate={navigateTo} cloudMedia={liveMedia} />

            {/* Global Membership Cards (Compact on Home + Inline Benefits + Full Detail Modal) */}
            <MembershipSection
              cloudMedia={liveMedia}
              onOpenMembershipPage={() => navigateTo('membership')}
              onOpenReferralProgram={() => navigateTo('referral-program')}
              onOpenTermsPage={() => navigateTo('legal-terms')}
            />

            {/* WBC International World Business Directory (Members Only -> www.wbcportal.com) */}
            <WorldBusinessDirectorySection />

            {/* WBC International Global Marketplace (B2B + B2C + 8 Participant Groups + Exhibition Link) */}
            <GlobalMartBannerSection
              onOpenGlobalMart={() => navigateTo('global-mart')}
              onOpenExhibition={() => openExhibitionTab('halls')}
            />

            {/* Explore Our Global Platforms: WBC Global Jobs & WBC Global Life Partner */}
            <GlobalPlatformsSection onNavigate={navigateTo} />

            {/* Our 25 Global Services + Small Flyers 9, 10, 10B, 11, 12 & 13 */}
            <ServicesSection
              cloudMedia={liveMedia}
              onNavigate={navigateTo}
              onOpenService={openServiceDetail}
            />

            {/* Global Network Explorer (Gold World Map + 100 Target Countries + 1,000 Major Business Cities; 1,094 records) */}
            <GlobalNetworkSection
              selectedCountryCode={selectedCountryCode}
              onClearCountry={() => setSelectedCountryCode(null)}
            />

            {/* TO LET Video Slots 03 & 04 (Directly Above Student Innovation & Investor Forum) */}
            <ToLetVideoSlots34
              cloudMedia={liveMedia}
              onBookSlot={(slotId) => {
                setSelectedAdSlot(slotId);
                navigateTo('ad-booking');
              }}
              onOpenAdvertising={() => navigateTo('advertising')}
            />

            {/* Student Innovation & Investor Forum + Legal Status & International Expansion Notice */}
            <LegalAndInnovationSection
              onOpenTermsPage={() => navigateTo('legal-terms')}
              onOpenStudentInternship={() => navigateTo('student-internship')}
              onOpenStudyAbroad={() => navigateTo('study-abroad')}
            />

            {/* Global Offices, Large Flyer 3, Islamabad Map, QR Code, Portal Hub & Medium Flyers 16–17 */}
            <OfficesAndContact
              cloudMedia={liveMedia}
              onBookSlot={(slotId) => {
                setSelectedAdSlot(slotId);
                navigateTo('ad-booking');
              }}
            />

            {/* Automatic Digital Cards & QR Verification (Card Reader / Scan Section — above footer) */}
            <DigitalCardVerificationSection />
          </>
        )}
      </main>

      {/* Elite Deep Navy Corporate Footer with Full Copyright, Trademark & Compliance Disclosures */}
      <footer className="relative bg-[#040c18] text-slate-300">
        <div aria-hidden="true" className="wbc-gold-rule w-full" />

        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-10">
          {/* Top Executive Footer Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8 pb-12 border-b border-white/10">
            {/* Brand Identity & Global Operational Head Office */}
            <div className="lg:col-span-4 flex flex-col gap-5">
              <div className="flex items-center gap-3.5">
                <img
                  src={ASSETS.logo}
                  alt="WBC International"
                  referrerPolicy="no-referrer"
                  className="h-14 w-auto object-contain shrink-0"
                />
                <div className="min-w-0 notranslate wbc-ltr-isolate">
                  <div className="font-display text-2xl font-semibold text-white tracking-tight leading-none">
                    WBC <span className="font-sans text-sm uppercase tracking-[0.14em] text-[#ebd189] font-semibold">International</span>
                  </div>
                  <div className="mt-1.5 h-px w-full bg-gradient-to-r from-[#c59b38]/80 to-transparent" />
                  <div className="mt-1 text-[10px] uppercase tracking-[0.2em] text-slate-300 font-medium">
                    World Business Collaboration
                  </div>
                </div>
              </div>

              <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
                Independent private global business networking, trade, investment, and collaboration ecosystem connecting enterprises, investors, women leaders, and youth across 100 countries and 1,000 cities. All official registrations, memberships, and operational services are processed centrally via{' '}
                <a
                  href={PORTAL_BASE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#ebd189] hover:text-white underline underline-offset-4 transition-colors notranslate wbc-ltr-isolate"
                >
                  www.wbcportal.com
                </a>
                .
              </p>

              <div className="space-y-2.5 pt-2 border-t border-white/10 text-xs text-slate-300">
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#ebd189]">
                  Global Operational Head Office
                </p>
                <p className="flex items-start gap-2 text-slate-300 leading-relaxed">
                  <MapPin className="w-3.5 h-3.5 text-[#c59b38] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    WBC International (Private) Limited, Sector G, Commercial Area, Avenue 3, Bahria Enclave, Islamabad, Pakistan
                  </span>
                </p>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-0.5">
                  <a
                    href={officeMailtoHref('global@wbcintl.com')}
                    title="Send directly to wbcdeusa@gmail.com"
                    className="inline-flex items-center gap-1.5 text-slate-300 hover:text-[#ebd189] transition-colors notranslate wbc-ltr-isolate"
                  >
                    <Mail className="w-3.5 h-3.5 text-[#c59b38] shrink-0" aria-hidden="true" />
                    <span>global@wbcintl.com</span>
                  </a>
                  <a
                    href={WHATSAPP_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-[#4ade80] hover:text-[#86efac] font-semibold transition-colors notranslate wbc-ltr-isolate"
                  >
                    <WhatsAppIcon className="w-3.5 h-3.5 shrink-0" />
                    <span>{WHATSAPP_DISPLAY}</span>
                  </a>
                </div>
              </div>

              <div className="flex-1 flex items-center justify-center pt-5 pb-2">
                <img
                  src="/assets/aistudio/golden_7255f3c0.png"
                  alt="WBC International Official Golden Emblem"
                  referrerPolicy="no-referrer"
                  className="h-36 sm:h-[168px] w-auto max-w-full object-contain drop-shadow-[0_10px_28px_rgba(217,182,92,0.35)]"
                />
              </div>
            </div>

            {/* Dedicated Program Pages */}
            <div className="lg:col-span-3 space-y-2 text-xs">
              <h4 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#ebd189] mb-4">
                Programs &amp; Platforms
              </h4>
              {DEDICATED_PAGES.map((pg) => (
                <button
                  key={pg.id}
                  type="button"
                  onClick={() => navigateTo(pg.id)}
                  className="block text-left text-slate-300 hover:text-[#ebd189] transition-colors cursor-pointer py-0.5"
                >
                  {pg.shortTitle}
                </button>
              ))}
            </div>

            {/* Central Portal Actions */}
            <div className="lg:col-span-2 space-y-2 text-xs">
              <h4 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#ebd189] mb-4">
                Portal &amp; Services
              </h4>
              {[
                { label: 'Register / Join', href: portalLink('register') },
                { label: 'Membership Portal', href: portalLink('membership') },
                { label: 'Business Directory', href: portalLink('directory') },
                { label: 'Member Login', href: portalLink('login') },
                { label: 'Country JV Form', href: portalLink('country-jv') },
                { label: 'City JV Form', href: portalLink('city-jv') },
                { label: 'Sell Franchise', href: portalLink('sell-franchise') },
                { label: 'Global Marketplace', href: portalLink('global-mart') },
                { label: 'Global Jobs Portal', href: JOBS_PORTAL_URL },
                { label: 'Employer Registration', href: EMPLOYERS_PORTAL_URL },
                { label: 'Jobs Info & FAQ', href: JOBS_INFO_URL },
                { label: 'Life Partner Portal', href: LIFE_PARTNER_PORTAL_URL },
                { label: 'Matrimonial FAQ', href: LIFE_PARTNER_INFO_URL },
                { label: 'Virtual Exhibition', href: portalLink('exhibition') },
                { label: 'Book TO LET Ad Space', href: portalLink('ad-booking') },
                { label: 'Innovation Forum', href: portalLink('innovation-forum') },
                { label: 'Student Internship', href: portalLink('student-internship') },
              ].map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block text-slate-300 hover:text-[#ebd189] transition-colors py-0.5"
                >
                  {link.label} →
                </a>
              ))}
              <button
                type="button"
                onClick={() => navigateTo('chat')}
                className="block text-left text-[#ebd189] hover:text-white font-semibold cursor-pointer pt-2"
              >
                WBC International Chat →
              </button>
              <button
                type="button"
                onClick={() => navigateTo('admin')}
                className="inline-flex items-center gap-1.5 text-left text-[#ebd189] hover:text-white font-semibold cursor-pointer pt-1"
              >
                <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                <span>Admin Control Center →</span>
              </button>
            </div>

            {/* Legal, Governance, Translation & Social */}
            <div className="lg:col-span-3 space-y-6 text-xs">
              <div className="space-y-2">
                <h4 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#ebd189] mb-4">
                  Legal, Compliance &amp; Policies
                </h4>
                {[
                  { label: 'Terms & Conditions', action: () => navigateTo('legal-terms') },
                  { label: 'Privacy & Data Protection Policy', action: () => navigateTo('legal-terms') },
                  {
                    label: 'Cookie & Tracking Notice',
                    action: () => {
                      setLegalInitialDoc('privacy');
                      setLegalOpen(true);
                    },
                  },
                  { label: 'Refund & Cancellation Policy', action: () => navigateTo('legal-terms') },
                  {
                    label: 'Non-Visa & Regulatory Disclaimer',
                    action: () => {
                      setLegalInitialDoc('official-notice');
                      setLegalOpen(true);
                    },
                  },
                  { label: 'Member Code of Conduct', action: () => navigateTo('legal-terms') },
                  {
                    label: 'Intellectual Property & Trademarks',
                    action: () => {
                      setLegalInitialDoc('terms');
                      setLegalOpen(true);
                    },
                  },
                  {
                    label: 'Credential & QR Verification',
                    action: () => scrollToHomeSection('digital-card-verification'),
                  },
                ].map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={item.action}
                    className="block text-left text-slate-300 hover:text-[#ebd189] transition-colors cursor-pointer py-0.5"
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <div className="notranslate pt-3 border-t border-white/10">
                <h4 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-300 mb-3">
                  Language (50 Global Languages)
                </h4>
                <LanguageSelector
                  value={locale}
                  onChange={applyLanguage}
                  variant="footer"
                />
              </div>

              <div className="pt-3 border-t border-white/10">
                <h4 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-300 mb-2.5">
                  Official Social Channels
                </h4>
                <div className="flex flex-wrap items-center gap-x-3.5 gap-y-2">
                  {SOCIAL_LINKS.map((s) => (
                    <a
                      key={s.name}
                      href={s.name === 'WhatsApp' ? WHATSAPP_URL : s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex items-center gap-1.5 underline underline-offset-4 transition-colors ${
                        s.name === 'WhatsApp'
                          ? 'text-[#4ade80] font-semibold hover:text-[#86efac]'
                          : 'text-slate-300 hover:text-[#ebd189]'
                      }`}
                    >
                      {s.name === 'WhatsApp' && <WhatsAppIcon className="w-3.5 h-3.5 shrink-0" />}
                      <span className={s.name === 'WhatsApp' ? 'notranslate wbc-ltr-isolate' : ''}>
                        {s.name === 'WhatsApp' ? 'WhatsApp' : s.name}
                      </span>
                    </a>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-white/10 flex flex-col items-start gap-1.5">
                <div className="bg-white p-1 rounded-md shadow-md border border-[#c59b38]/50">
                  <img
                    src="/assets/aistudio/QR_WBC_e58710b4.jpeg"
                    alt="WBC International Official QR Code"
                    referrerPolicy="no-referrer"
                    className="w-[1in] h-[1in] object-contain block"
                  />
                </div>
                <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-[#ebd189]">
                  Scan Official QR
                </span>
              </div>
            </div>
          </div>

          {/* Authoritative Copyright, Trademark & Regulatory Compliance Strip */}
          <div className="py-7 border-b border-white/10 grid grid-cols-1 lg:grid-cols-12 gap-6 text-[11px] leading-relaxed text-slate-400">
            <div className="lg:col-span-6 space-y-1.5">
              <div className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#ebd189]">
                <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Copyright &amp; Intellectual Property Notice</span>
              </div>
              <p>
                All names, logos, seals, emblems, membership card designs, digital verification interfaces, editorial copy, photographs, videos, graphics, layouts, and software on <span className="text-slate-200 notranslate wbc-ltr-isolate">www.wbcintl.com</span> and <span className="text-slate-200 notranslate wbc-ltr-isolate">www.wbcportal.com</span> are the exclusive intellectual property and copyrighted works of <strong className="text-slate-200">WBC International (Private) Limited</strong>. <span className="text-slate-200">WBC International™</span> and <span className="text-slate-200">World Business Collaboration™</span> are proprietary marks. Any unauthorized copying, reproduction, redistribution, framing, scraping, trademark misuse, or commercial exploitation is strictly prohibited under applicable domestic and international copyright and intellectual property laws.
              </p>
            </div>
            <div className="lg:col-span-6 space-y-1.5">
              <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#ebd189]">
                Independent Platform, Non-Visa &amp; Risk Disclaimer
              </div>
              <p>
                WBC International (Private) Limited is an independent private business networking and facilitation platform — not a government agency, embassy, consulate, bank, financial regulator, licensed immigration authority, or law firm. WBC International does not issue visas, work permits, or guaranteed employment, and never guarantees investment returns, profits, or transaction outcomes. All memberships, joint ventures, sponsorships, exhibitions, advertising bookings, and business opportunities are subject to identity verification, due diligence, eligibility review, and separate written agreements.
              </p>
            </div>
          </div>

          {/* Bottom Copyright Ownership Line */}
          <div className="pt-6 pb-20 sm:pb-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 text-[11px] text-slate-400">
            <p className="notranslate wbc-ltr-isolate font-medium text-slate-300">
              © {new Date().getFullYear()} WBC International (Private) Limited. All Rights Reserved.
            </p>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <span className="notranslate wbc-ltr-isolate text-slate-400">
                Official Site: <span className="text-slate-200">www.wbcintl.com</span>
              </span>
              <span aria-hidden="true" className="text-white/20">·</span>
              <a
                href={PORTAL_BASE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="notranslate wbc-ltr-isolate text-slate-400 hover:text-[#ebd189] transition-colors"
              >
                Central Portal: <span className="text-slate-200">www.wbcportal.com</span>
              </a>
              <span aria-hidden="true" className="text-white/20">·</span>
              <button
                type="button"
                onClick={() => setLegalOpen(true)}
                className="text-slate-300 hover:text-[#ebd189] underline underline-offset-4 transition-colors cursor-pointer"
              >
                Legal &amp; Disclaimers
              </button>
              <span aria-hidden="true" className="text-white/20">·</span>
              <button
                type="button"
                onClick={() => navigateTo('legal-terms')}
                className="text-slate-300 hover:text-[#ebd189] underline underline-offset-4 transition-colors cursor-pointer"
              >
                Full Terms &amp; Policies
              </button>
              <span aria-hidden="true" className="text-white/20">·</span>
              <button
                type="button"
                onClick={() => scrollToHomeSection('digital-card-verification')}
                className="text-[#ebd189] hover:text-white underline underline-offset-4 transition-colors cursor-pointer"
              >
                Verify Credential
              </button>
            </div>
          </div>
        </div>
      </footer>

      <LegalModal
        open={legalOpen}
        initialDocId={legalInitialDoc}
        onClose={() => setLegalOpen(false)}
        onOpenTermsPage={() => navigateTo('legal-terms')}
      />

      <div className="wbc-wa-float fixed bottom-5 right-3 sm:right-5 z-40 flex items-end gap-2 sm:gap-3.5">
        <WbcAiFloatButton inline onClick={() => navigateTo('ai-assistant')} />
        <WbcChatFloatButton inline onClick={() => navigateTo('chat')} />
        <WhatsAppFloatButton inline />
      </div>
    </div>
  );
}
