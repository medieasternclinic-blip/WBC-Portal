/**
 * Centralized WBC International (www.wbcintl.com) and WBC Portal (www.wbcportal.com)
 * canonical URL registry covering core features, all 25 programs, all 25 services, and legal pages.
 */

export const WBC_BASE_URL = 'https://www.wbcintl.com';
export const WBC_PORTAL_URL = 'https://www.wbcportal.com';

export const WBC_LINKS = {
  home: `${WBC_BASE_URL}/`,

  // Core Portal / Feature Pages
  register: `${WBC_BASE_URL}/register`,
  login: `${WBC_BASE_URL}/login`,
  membershipPortal: `${WBC_BASE_URL}/membership-portal`,
  businessDirectory: `${WBC_BASE_URL}/business-directory`,
  qrVerify: `${WBC_BASE_URL}/verify-qr`,
  chat: `${WBC_BASE_URL}/chat`,
  innovationForum: `${WBC_BASE_URL}/innovation-forum`,
  employerRegistration: `${WBC_BASE_URL}/employer-registration`,
  jobsFaq: `${WBC_BASE_URL}/jobs-faq`,
  matrimonialFaq: `${WBC_BASE_URL}/matrimonial-faq`,
  countryJvForm: `${WBC_BASE_URL}/country-jv-form`,
  cityJvForm: `${WBC_BASE_URL}/city-jv-form`,
  hall36RealEstate: `${WBC_BASE_URL}/virtual-exhibition/hall-36-real-estate`,
  exhibitionHall: (hallNumber: string | number) =>
    `${WBC_BASE_URL}/virtual-exhibition?hall=${String(hallNumber).padStart(2, '0')}`,
  admin: `${WBC_BASE_URL}/#/admin`,

  // Programs & Platforms (01–22)
  jobs: `${WBC_BASE_URL}/jobs`,
  globalJobs: `${WBC_BASE_URL}/global-jobs`,
  lifePartner: `${WBC_BASE_URL}/life-partner`,
  events: `${WBC_BASE_URL}/events`,
  eventsConferences: `${WBC_BASE_URL}/events-conferences`,
  globalExpo: `${WBC_BASE_URL}/global-expo`,
  virtualExhibition: `${WBC_BASE_URL}/virtual-exhibition`,
  membership: `${WBC_BASE_URL}/membership`,
  membership2027: `${WBC_BASE_URL}/membership-benefits-2027`,
  referralProgram: `${WBC_BASE_URL}/referral-program`,
  referralBonus: `${WBC_BASE_URL}/referral-bonus`,
  ambassadors: `${WBC_BASE_URL}/ambassadors`,
  globalAmbassadorship: `${WBC_BASE_URL}/global-ambassadorship`,
  jointVenture: `${WBC_BASE_URL}/joint-venture`,
  countryCityJv: `${WBC_BASE_URL}/country-city-jv`,
  discountPartners: `${WBC_BASE_URL}/discount-partners`,
  discountCard: `${WBC_BASE_URL}/discount-card`,
  cityCoordinators: `${WBC_BASE_URL}/city-coordinators`,
  serviceProviders: `${WBC_BASE_URL}/service-providers`,
  officialServiceProviders: `${WBC_BASE_URL}/official-service-providers`,
  franchise: `${WBC_BASE_URL}/franchise`,
  sellFranchise: `${WBC_BASE_URL}/sell-franchise`,
  studentInternship: `${WBC_BASE_URL}/student-internship`,
  studentYouthProgram: `${WBC_BASE_URL}/student-youth-program`,
  studyAbroad: `${WBC_BASE_URL}/study-abroad`,
  marketplace: `${WBC_BASE_URL}/marketplace`,
  advertisingRates: `${WBC_BASE_URL}/advertising-rates`,
  toLetBooking: `${WBC_BASE_URL}/to-let-booking`,
  legalTerms: `${WBC_BASE_URL}/legal-terms`,
  presidentialVip: `${WBC_BASE_URL}/presidential-vip`,
  investorCollaboration: `${WBC_BASE_URL}/investor-collaboration`,
  globalInvestorProgram: `${WBC_BASE_URL}/global-investor-program`,
  globalLive: `${WBC_BASE_URL}/global-live`,

  // All 25 Professional / Global Services
  services: {
    globalBusinessNetworking: `${WBC_BASE_URL}/services/global-business-networking`,
    globalB2bBusinessDirectory: `${WBC_BASE_URL}/services/global-b2b-business-directory`,
    internationalB2bMeetingsMatchmaking: `${WBC_BASE_URL}/services/international-b2b-meetings-matchmaking`,
    internationalTradeImportExport: `${WBC_BASE_URL}/services/international-trade-import-export`,
    globalInvestmentJointVentures: `${WBC_BASE_URL}/services/global-investment-joint-ventures`,
    businessDevelopmentConsultancy: `${WBC_BASE_URL}/services/business-development-consultancy`,
    digitalItServices: `${WBC_BASE_URL}/services/digital-it-services`,
    professionalVirtualStaffTraining: `${WBC_BASE_URL}/services/professional-virtual-staff-training`,
    globalBusinessPromotionBranding: `${WBC_BASE_URL}/services/global-business-promotion-branding`,
    internationalBusinessDelegationsTours: `${WBC_BASE_URL}/services/international-business-delegations-tours`,
    internationalConferencesSummitsExhibitions: `${WBC_BASE_URL}/services/international-conferences-summits-exhibitions`,
    womenEntrepreneurshipGlobalLeadership: `${WBC_BASE_URL}/services/women-entrepreneurship-global-leadership`,
    studentDevelopmentGlobalYouthPrograms: `${WBC_BASE_URL}/services/student-development-global-youth-programs`,
    nationalGlobalLeadershipCompetitions: `${WBC_BASE_URL}/services/national-global-leadership-competitions`,
    globalMembershipDiscountPartnerNetwork: `${WBC_BASE_URL}/services/global-membership-discount-partner-network`,
    internationalBusinessPartnershipsCorporateCollaboration: `${WBC_BASE_URL}/services/international-business-partnerships-corporate-collaboration`,
    wbcInternationalMarketplace: `${WBC_BASE_URL}/services/wbc-international-marketplace`,
    businessTaxesAccountingServices: `${WBC_BASE_URL}/services/business-taxes-accounting-services`,
    commissionAgentIndenterBrokerServices: `${WBC_BASE_URL}/services/commission-agent-indenter-broker-services`,
    wbcInternationalJointVentureProgram: `${WBC_BASE_URL}/services/wbc-international-joint-venture-program`,
    globalAmbassadorCoordinatorsNetwork: `${WBC_BASE_URL}/services/global-ambassador-coordinators-network`,
    hospitalityServicesHealthAwarenessProgram: `${WBC_BASE_URL}/services/hospitality-services-health-awareness-program`,
    globalSellYourCompanyFranchiseServices: `${WBC_BASE_URL}/services/global-sell-your-company-franchise-services`,
    healthcareServices: `${WBC_BASE_URL}/services/healthcare-services`,
    legalComplianceServices: `${WBC_BASE_URL}/services/legal-compliance-services`,
  },

  // Legal, Compliance & Policy Links
  terms: `${WBC_BASE_URL}/terms`,
  privacyPolicy: `${WBC_BASE_URL}/privacy-policy`,
  cookieNotice: `${WBC_BASE_URL}/cookie-notice`,
  refundPolicy: `${WBC_BASE_URL}/refund-policy`,
  nonVisaDisclaimer: `${WBC_BASE_URL}/non-visa-disclaimer`,
  codeOfConduct: `${WBC_BASE_URL}/code-of-conduct`,
  intellectualProperty: `${WBC_BASE_URL}/intellectual-property`,
  legalStatus: `${WBC_BASE_URL}/legal-status`,
} as const;

export const PORTAL_COMMUNITY_URL = `${WBC_PORTAL_URL}/?view=communities`;

export const WBC_PORTAL_DIRECT_LINKS = [
  { label: 'Join WBC', href: `${WBC_PORTAL_URL}/membership` },
  { label: 'Become a Member', href: `${WBC_PORTAL_URL}/register` },
  { label: 'Member Login', href: `${WBC_PORTAL_URL}/login` },
  { label: 'Global B2B Matching', href: `${WBC_PORTAL_URL}/b2b-matching` },
  { label: 'Country JV Application', href: `${WBC_PORTAL_URL}/country-jv` },
  { label: 'Become a Global Ambassador', href: `${WBC_PORTAL_URL}/ambassador` },
  { label: 'Become a City Coordinator', href: `${WBC_PORTAL_URL}/coordinator` },
  { label: 'WBC Global Mart', href: `${WBC_PORTAL_URL}/global-mart` },
] as const;
