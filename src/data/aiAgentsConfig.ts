/**
 * WBC International — Role-Based AI Agents Ecosystem
 * Strictly 5 Central AI Agents:
 *   4 Member-Facing Agents (2 also open with public-only scope)
 *   1 Admin-Only Command & Intelligence Agent
 *
 * All knowledge base entries are derived directly from approved project data modules
 * (never inventing membership fees, suppliers, prices, or legal terms).
 */

import { MEMBERSHIP_TIERS, KEY_MEMBERSHIP_BENEFITS_2027 } from './wbcData';
import { DEDICATED_PAGES } from './programPagesData';
import { SERVICES_CATALOG_25 } from './servicesDetailData';
import { WBC_COMMISSION_POLICY } from './automationTypes';
import { WBC_LINKS, WBC_BASE_URL, WBC_PORTAL_URL } from './wbcLinks';

export type AiAgentId =
  | 'portal-guide'
  | 'marketplace-trade'
  | 'global-expansion'
  | 'careers-community'
  | 'admin-command';

export type AiAccessTier = 'public' | 'member' | 'admin';
export type AiLanguage = 'en' | 'ur';
export type AiActionLevel = 'level_1_read' | 'level_2_request' | 'level_3_admin_only';

export type AiActionRequestType =
  | 'support_request'
  | 'b2b_matching_request'
  | 'jv_proposal_draft'
  | 'followup_task'
  | 'marketing_campaign_draft'
  | 'monthly_report_request';

export interface AiAgentDefinition {
  id: AiAgentId;
  number: number;
  name: string;
  urduName: string;
  shortTitle: string;
  accessLabel: string;
  allowedTiers: AiAccessTier[];
  description: string;
  urduDescription: string;
  responsibilitiesCount: number;
  suggestedQuestionsEn: string[];
  suggestedQuestionsUr: string[];
  restrictedNotice?: string;
}

export const WBC_AI_AGENTS: AiAgentDefinition[] = [
  {
    id: 'portal-guide',
    number: 1,
    name: 'WBC Portal Guide & Membership Agent',
    urduName: 'ڈبلیو بی سی پورٹل گائیڈ اور ممبرشپ ایجنٹ',
    shortTitle: 'Portal Guide',
    accessLabel: 'Public & Members',
    allowedTiers: ['public', 'member', 'admin'],
    description:
      'Explains all 5 membership plans, 2027 benefits, QR verification, referrals, 5%–20% partner discounts, expos, advertising packages, and 25 global services.',
    urduDescription:
      'تمام 5 ممبرشپ کارڈز، 2027 کے فوائد، QR ویری فکیشن، ریفرل بونس، 5%–20% ڈسکاؤنٹ، ایکسپو، اشتہاری پیکجز اور 25 گلوبل سروسز کی مکمل رہنمائی۔',
    responsibilitiesCount: 17,
    suggestedQuestionsEn: [
      'Compare all 5 WBC membership cards and official fees.',
      'How do I verify a Digital Membership Card via QR code?',
      'Explain the TO LET flyer and video advertising packages.',
      'How does the Member Referral & Bonus Program work?',
    ],
    suggestedQuestionsUr: [
      'پانچوں ڈبلیو بی سی ممبرشپ کارڈز اور ان کی آفیشل فیس بتائیں۔',
      'QR کوڈ کے ذریعے ڈیجیٹل کارڈ کیسے تصدیق ہوتا ہے؟',
      'ایڈورٹیزمنٹ اور TO LET پیکجز کی تفصیل بتائیں۔',
      'ممبر ریفرل اور بونس پروگرام کیسے کام کرتا ہے؟',
    ],
  },
  {
    id: 'marketplace-trade',
    number: 2,
    name: 'Global Marketplace & Trade Agent',
    urduName: 'گلوبل مارکیٹ پلیس اور ٹریڈ ایجنٹ',
    shortTitle: 'Marketplace & Trade',
    accessLabel: 'Registered Members',
    allowedTiers: ['member', 'admin'],
    description:
      'Connects buyers, manufacturers, wholesalers, importers, and exporters. Searches real approved directory & marketplace records, prepares RFQs, and drafts trade introductions.',
    urduDescription:
      'خریداروں، مینوفیکچررز، ہول سیلرز، امپورٹرز اور ایکسپورٹرز کے لیے حقیقی منظور شدہ فہرستوں سے تلاش، RFQ کی تیاری اور تجارتی تعارفی پیغامات۔',
    responsibilitiesCount: 16,
    suggestedQuestionsEn: [
      'Search approved WBC directory companies and show verified listings.',
      'Help me draft a professional RFQ enquiry with MOQ and shipping terms.',
      'How do I connect with logistics or trade-finance service providers?',
      'Write a B2B supplier introduction message for export expansion.',
    ],
    suggestedQuestionsUr: [
      'منظور شدہ ڈبلیو بی سی ڈائریکٹری کمپنیاں دکھائیں۔',
      'MOQ اور شپنگ شرائط کے ساتھ ایک پروفیشنل RFQ تیار کریں۔',
      'لاجسٹکس اور ٹریڈ سروس پرووائیڈرز سے کیسے رابطہ کریں؟',
      'ایکسپورٹ کے لیے B2B سپلائر تعارفی پیغام لکھیں۔',
    ],
    restrictedNotice:
      'Uses actual approved records only. Unverified listings are flagged clearly. Never guarantees transactions, quality, or delivery.',
  },
  {
    id: 'global-expansion',
    number: 3,
    name: 'Global Partnership & Expansion Agent',
    urduName: 'گلوبل پارٹنرشپ اور ایکسپینشن ایجنٹ',
    shortTitle: 'Global Expansion',
    accessLabel: 'Registered Members',
    allowedTiers: ['member', 'admin'],
    description:
      'Guides Country & City Joint Ventures, Ambassadorship, City Coordinators, Franchise Development, Investor Collaboration, and Official Service Provider eligibility.',
    urduDescription:
      'کنٹری اور سٹی جوائنٹ وینچر، گلوبل ایمبیسیڈر، سٹی کوآرڈینیٹر، فرنچائز، انویسٹر کولیابوریشن اور آفیشل سروس پرووائیڈر پروگرام کی رہنمائی۔',
    responsibilitiesCount: 20,
    suggestedQuestionsEn: [
      'Explain the Country & City Joint Venture framework and revenue sharing.',
      'What are the tracks inside the Global City Coordinators Program?',
      'Outline Presidential VIP and Official Service Provider eligibility.',
      'Help me draft a Country JV proposal summary.',
    ],
    suggestedQuestionsUr: [
      'کنٹری اور سٹی جوائنٹ وینچر فریم ورک اور ریونیو شیئرنگ بتائیں۔',
      'گلوبل سٹی کوآرڈینیٹر پروگرام کے تمام ٹریکس کیا ہیں؟',
      'پریزیڈنشل وی آئی پی اور آفیشل سروس پرووائیڈر کی اہلیت بتائیں۔',
      'کنٹری JV تجویز کا خلاصہ تیار کرنے میں مدد کریں۔',
    ],
    restrictedNotice:
      'Uses approved WBC policy only. Never guarantees investment returns, JV approvals, franchises, or appointments.',
  },
  {
    id: 'careers-community',
    number: 4,
    name: 'Careers, Youth & Community Agent',
    urduName: 'کیریئرز، یوتھ اور کمیونٹی ایجنٹ',
    shortTitle: 'Careers & Community',
    accessLabel: 'Public & Members',
    allowedTiers: ['public', 'member', 'admin'],
    description:
      'Supports Global Jobs, Internships, Youth & Student Programs, Study Abroad providers, Women Leadership, Competitions, Events, and privacy-safe Matrimonial navigation.',
    urduDescription:
      'گلوبل جابز، انٹرن شپس، یوتھ و اسٹوڈنٹ پروگرام، اسٹڈی ابراڈ، ویمن لیڈرشپ، ایونٹس اور پرائیویسی محفوظ میٹری مونیل رہنمائی۔',
    responsibilitiesCount: 15,
    suggestedQuestionsEn: [
      'How do job seekers and employers use WBC Global Jobs?',
      'Explain the Study Abroad directory and non-visa compliance policy.',
      'What leadership and entrepreneurship programs exist for students and women?',
      'How does privacy work on the WBC Global Life Partner portal?',
    ],
    suggestedQuestionsUr: [
      'جاب سیکرز اور ایمپلائرز WBC گلوبل جابز کیسے استعمال کریں؟',
      'اسٹڈی ابراڈ ڈائریکٹری اور نان ویزا پالیسی سمجھائیں۔',
      'طلبہ اور خواتین کے لیے کون سے پروگرام دستیاب ہیں؟',
      'لائف پارٹنر پورٹل پر پرائیویسی کیسے محفوظ رکھی جاتی ہے؟',
    ],
    restrictedNotice:
      'Private matrimonial profiles are strictly locked. WBC does not process visas or guarantee job placement.',
  },
  {
    id: 'admin-command',
    number: 5,
    name: 'WBC Admin Command & Intelligence Agent',
    urduName: 'ڈبلیو بی سی ایڈمن کمانڈ اینڈ انٹیلی جنس ایجنٹ',
    shortTitle: 'Admin Command',
    accessLabel: 'Admin Only',
    allowedTiers: ['admin'],
    description:
      'Executive intelligence across Memberships, Directory, Marketplace, JVs/Coordinators, Service Providers, Programs, Marketing drafts, Finance summaries, Events, and BI Reports.',
    urduDescription:
      'ممبرشپ، ڈائریکٹری، مارکیٹ پلیس، JV، سروس پرووائیڈرز، مارکیٹنگ، فنانس رپورٹس اور ایونٹس کے لیے مرکزی ایڈمن انٹیلی جنس ایجنٹ۔',
    responsibilitiesCount: 10,
    suggestedQuestionsEn: [
      'How many active members, pending applications, and verified payments do we have?',
      'Which countries have the highest membership and directory representation?',
      'Summarize pending JV, coordinator, and service provider queues.',
      'Prepare a monthly WBC executive management report from live data.',
    ],
    suggestedQuestionsUr: [
      'ہمارے پاس کتنے ایکٹیو ممبرز، زیر التواء درخواستیں اور تصدیق شدہ ادائیگیاں ہیں؟',
      'کن ممالک سے سب سے زیادہ رجسٹریشنز اور کمپنیاں موجود ہیں؟',
      'JV، کوآرڈینیٹر اور سروس پرووائیڈر کی زیر التواء فہرست کا خلاصہ دیں۔',
      'لائیو ڈیٹا کی بنیاد پر ماہانہ ایگزیکٹو رپورٹ تیار کریں۔',
    ],
    restrictedNotice:
      'Level 3 Guardrail Active: Cannot verify payments, approve commissions, release payouts, change prices, or publish ads independently.',
  },
];

export const AI_AGENT_MAP: Record<AiAgentId, AiAgentDefinition> = {
  'portal-guide': WBC_AI_AGENTS[0],
  'marketplace-trade': WBC_AI_AGENTS[1],
  'global-expansion': WBC_AI_AGENTS[2],
  'careers-community': WBC_AI_AGENTS[3],
  'admin-command': WBC_AI_AGENTS[4],
};

export const AI_ACTION_TYPE_LABELS: Record<AiActionRequestType, string> = {
  support_request: 'Support Request (Human Desk)',
  b2b_matching_request: 'B2B Buyer-Supplier Matching Request',
  jv_proposal_draft: 'Country / City JV Proposal Draft',
  followup_task: 'Automation Follow-Up Task',
  marketing_campaign_draft: 'Marketing Campaign Draft (Approval Required)',
  monthly_report_request: 'Monthly Management Report Draft',
};

export function canAccessAgent(tier: AiAccessTier, agentId: AiAgentId): boolean {
  const def = AI_AGENT_MAP[agentId];
  return Boolean(def && def.allowedTiers.includes(tier));
}

export function getAllowedAgentsForTier(tier: AiAccessTier): AiAgentDefinition[] {
  return WBC_AI_AGENTS.filter((a) => a.allowedTiers.includes(tier));
}

export interface AiAgentSettingRecord {
  agentId: AiAgentId;
  enabled: boolean;
  allowMembers: boolean;
  allowStaff: boolean;
  dailyLimitPerUser: number;
  supportedLanguages: AiLanguage[];
  customInstruction: string;
  escalationContact: string;
  updatedByUid: string;
  updatedAt?: unknown;
}

export const DEFAULT_AGENT_SETTINGS: Record<AiAgentId, Omit<AiAgentSettingRecord, 'updatedByUid' | 'updatedAt'>> = {
  'portal-guide': {
    agentId: 'portal-guide',
    enabled: true,
    allowMembers: true,
    allowStaff: true,
    dailyLimitPerUser: 50,
    supportedLanguages: ['en', 'ur'],
    customInstruction: '',
    escalationContact: 'global@wbcintl.com',
  },
  'marketplace-trade': {
    agentId: 'marketplace-trade',
    enabled: true,
    allowMembers: true,
    allowStaff: true,
    dailyLimitPerUser: 50,
    supportedLanguages: ['en', 'ur'],
    customInstruction: '',
    escalationContact: 'global@wbcintl.com',
  },
  'global-expansion': {
    agentId: 'global-expansion',
    enabled: true,
    allowMembers: true,
    allowStaff: true,
    dailyLimitPerUser: 50,
    supportedLanguages: ['en', 'ur'],
    customInstruction: '',
    escalationContact: 'global@wbcintl.com',
  },
  'careers-community': {
    agentId: 'careers-community',
    enabled: true,
    allowMembers: true,
    allowStaff: true,
    dailyLimitPerUser: 50,
    supportedLanguages: ['en', 'ur'],
    customInstruction: '',
    escalationContact: 'global@wbcintl.com',
  },
  'admin-command': {
    agentId: 'admin-command',
    enabled: true,
    allowMembers: false,
    allowStaff: true,
    dailyLimitPerUser: 100,
    supportedLanguages: ['en', 'ur'],
    customInstruction: '',
    escalationContact: 'wbcisd@gmail.com',
  },
};

export interface AiKnowledgeEntry {
  id: string;
  category: string;
  title: string;
  content: string;
  sourceUrl: string;
  isActive: boolean;
  isBuiltIn?: boolean;
  updatedByUid?: string;
  updatedAt?: unknown;
}

/**
 * Generates the verified built-in WBC Knowledge Base directly from approved code constants
 * so the AI never fabricates fees, benefits, programs, or compliance policies.
 */
export function buildDefaultWbcKnowledgeBase(): AiKnowledgeEntry[] {
  const membershipText = MEMBERSHIP_TIERS.map(
    (t) =>
      `${t.name} (${t.sectionCode}): Fee ${t.pkrFee} / ${t.usdFee} / ${t.eurFee} / ${t.gbpFee}${t.feeNote ? ` (${t.feeNote})` : ''}. Audience: ${t.targetAudience}. Key benefits: ${t.benefits.slice(0, 4).join('; ')}`
  ).join('\n');

  const keyBenefitsText = KEY_MEMBERSHIP_BENEFITS_2027.map((b) => `${b.num}. ${b.en}`).join(' | ');

  const programsText = DEDICATED_PAGES.filter((p) => p.id !== 'home' && p.id !== 'admin')
    .map((p) => `- ${p.shortTitle}: ${p.description} (Kicker: ${p.kicker})`)
    .join('\n');

  const servicesText = SERVICES_CATALOG_25.map(
    (s) => `${s.number}. ${s.title}`
  ).join('\n');

  const commissionText = Object.entries(WBC_COMMISSION_POLICY)
    .map(([, v]) => `- ${v.label}: ${v.defaultPct}% (${v.note})`)
    .join('\n');

  return [
    {
      id: 'kb-membership-tiers',
      category: 'Membership Plans & Fees 2027',
      title: 'Official 5 WBC Membership Cards & Annual Fees',
      content: `${membershipText}\n12 Core Benefits: ${keyBenefitsText}\nPartner Discount Range: 5% to 20% at approved corporate partners.`,
      sourceUrl: WBC_LINKS.membership2027,
      isActive: true,
      isBuiltIn: true,
    },
    {
      id: 'kb-programs',
      category: 'Dedicated Programs & Platforms',
      title: 'WBC International Programs & Pages',
      content: programsText,
      sourceUrl: WBC_BASE_URL,
      isActive: true,
      isBuiltIn: true,
    },
    {
      id: 'kb-services-25',
      category: '25 Global Services',
      title: 'Official 25 WBC Global Professional Services',
      content: servicesText,
      sourceUrl: `${WBC_PORTAL_URL}/services`,
      isActive: true,
      isBuiltIn: true,
    },
    {
      id: 'kb-commission-jv',
      category: 'JV, Referral & Commission Policy',
      title: 'Approved Referral Bonus & JV Revenue Sharing',
      content: `Country & City JV: 10% Country JV, 15% City JV, 75% WBC (subject to formal written agreement).\nMember Referral Program: 10%–15% direct commission + $100 / PKR 15,000 bonus & renewal credit after 10 verified members.\n${commissionText}\nSTRICT RULE: Payable commissions are NEVER calculated from unverified transactions and require authorized Admin approval.`,
      sourceUrl: WBC_LINKS.countryCityJv,
      isActive: true,
      isBuiltIn: true,
    },
    {
      id: 'kb-advertising',
      category: 'Advertising Packages & TO LET',
      title: 'Official Advertising Rate Card',
      content:
        'Small Flyer: $100 / PKR 25k (30s rotation). Medium Flyer: $200 / PKR 50k (50s rotation). Large Flyer: $350 / PKR 95k (1 min rotation). Up to 100 ads per flyer slot. Business Class 10s Video: $250 / PKR 65k. Executive Class 10s Video: $500 / PKR 125k. Member Discounts: Women 5%, Business Dev 10%, CEO/Executive 15%, Presidential VIP 20%.',
      sourceUrl: WBC_LINKS.advertisingRates,
      isActive: true,
      isBuiltIn: true,
    },
    {
      id: 'kb-compliance',
      category: 'Legal, Compliance & Non-Visa Policy',
      title: 'Mandatory Disclaimers & Privacy Rules',
      content:
        'WBC International (Private) Limited is an independent private business networking & facilitation platform — NOT a government agency, embassy, bank, immigration authority, or law firm. WBC does NOT issue visas, work permits, or guarantee jobs, investments, JV approvals, franchises, or transaction outcomes. Private matrimonial profiles are strictly confidential and never disclosed to unauthorized users. Official contact: global@wbcintl.com | WhatsApp: +92 305 5544475 | Portal: www.wbcportal.com.',
      sourceUrl: WBC_LINKS.legalStatus,
      isActive: true,
      isBuiltIn: true,
    },
  ];
}
