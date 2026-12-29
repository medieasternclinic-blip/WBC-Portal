import { PORTAL_BASE_URL, portalLink, officeMailtoHref, type ServiceCategory } from './wbcData';
import { WHATSAPP_URL } from '../components/WhatsAppIcon';
import type { PageRoute } from './programPagesData';

// Freshly generated elite editorial photographs (static ES imports for reliable bundling)
import imgTradeB2b from '../assets/images/service_trade_b2b_1798299388097.jpg';
import imgDirectoryHub from '../assets/images/service_directory_hub_1798299441071.jpg';
import imgImportExport from '../assets/images/service_import_export_1798299414838.jpg';
import imgConsultancy from '../assets/images/service_consultancy_exec_1798299441632.jpg';
import imgDigitalIt from '../assets/images/service_digital_it_1798299389913.jpg';
import imgStaffTraining from '../assets/images/service_staff_training_1798299415435.jpg';
import imgBrandingMedia from '../assets/images/service_branding_media_1798299414821.jpg';
import imgDelegationTour from '../assets/images/service_delegation_tour_1798299387384.jpg';
import imgMouChambers from '../assets/images/service_mou_chambers_1798299441727.jpg';
import imgMarketplaceHub from '../assets/images/service_marketplace_hub_1798299416342.jpg';
import imgCorporateTax from '../assets/images/service_corporate_tax_1798299388911.jpg';
import imgBrokerDeals from '../assets/images/service_broker_deals_1798299441604.jpg';
import imgHospitality from '../assets/images/service_hospitality_lounge_1798299415425.jpg';
import imgHealthcare from '../assets/images/service_healthcare_clean_1798299414443.jpg';
import imgLegalLaw from '../assets/images/service_legal_law_1798299389067.jpg';

// Existing verified WBC images for services that already have rich program pages
import imgWorldDirectory from '../assets/images/world_business_directory_1797906367224.jpg';
import imgInvestorCollab from '../assets/images/wbc_investor_collaboration_1798052553005.jpg';
import imgIntlExpo from '../assets/images/wbc_international_expo_1797959558361.jpg';
import imgLeadershipConf from '../assets/images/wbc_leadership_conference_1797959560059.jpg';
import imgJointVenture from '../assets/images/hall_investment_realestate_1797965184158.jpg';
import imgCountryPavilions from '../assets/images/lve_country_pavilions_1797961511664.jpg';
import imgFranchiseRetail from '../assets/images/market_ecommerce_retail_1797967370951.jpg';

export type AdminQuickModule =
  | 'upload'
  | 'manage'
  | 'exhibition'
  | 'classifieds'
  | 'directory'
  | 'admins';

export interface ServiceCatalogEntry {
  number: string;
  title: string;
  category: Exclude<ServiceCategory, 'All'>;
  shortDescription: string;
  image: string;
  /** If set, clicking this service opens an already-built flagship internal page. */
  existingPage?: PageRoute;
  /** True when the website includes free access / admin-managed modules for this service. */
  hasFreeAccess: boolean;
  freeAccessLabel?: string;
  freeActionRoute?: PageRoute;
  adminModule?: AdminQuickModule;
  adminModuleLabel?: string;
  portalPath: string;
  portalLabel: string;
  tagline: string;
  overview: string;
  deliverables: { title: string; detail: string }[];
  idealFor: string[];
  steps: { step: string; title: string; detail: string }[];
  relatedPages: { label: string; route: PageRoute }[];
  complianceNote?: string;
}

export const SERVICES_CATALOG_25: ServiceCatalogEntry[] = [
  {
    number: '01',
    title: 'Global Business Networking',
    category: 'Trade & Networking',
    shortDescription:
      'Connect with verified companies, entrepreneurs, and corporate leaders across 100 target countries.',
    image: imgTradeB2b,
    hasFreeAccess: true,
    freeAccessLabel: 'Free Lounge Chat Included',
    freeActionRoute: 'chat',
    portalPath: portalLink('register'),
    portalLabel: 'Join Networking Portal',
    tagline: 'Trusted Cross-Border Introductions Across 100 Countries & 1,000 Cities',
    overview:
      'WBC International connects verified founders, CEOs, exporters, importers, consultants, and enterprise leaders through curated global networking lounges, digital chat rooms, and regional chapters. Members can start free networking discussions directly inside WBC International Chat while registering formal corporate memberships on www.wbcportal.com.',
    deliverables: [
      { title: 'Verified Global Member Network', detail: 'Direct introductions to registered business owners and executives across 100 target markets.' },
      { title: '18 Live Industry Chat Lounges', detail: 'Free real-time collaboration inside sector desks including Trade, Investors, Events, and Women & Youth.' },
      { title: 'Country & City Chapter Access', detail: 'Connect locally through accredited Ambassadors and City Coordinators.' },
      { title: 'Digital QR Identity Credentials', detail: 'Showcase verified member status instantly during online and in-person meetings.' },
      { title: 'Executive Roundtables', detail: 'Seasonal networking forums focused on bilateral commercial cooperation.' },
      { title: 'Direct Messaging & File Sharing', detail: 'Share company profiles, PDFs, and proposals privately with verified members.' },
    ],
    idealFor: [
      'SMEs & growing enterprises seeking international buyers or partners',
      'Entrepreneurs expanding into new regional markets',
      'Corporate directors building cross-border relationships',
      'Consultants, trade brokers, and startup founders',
    ],
    steps: [
      { step: '01', title: 'Join Free Chat Lounges', detail: 'Open WBC International Chat free on this website to introduce your business.' },
      { step: '02', title: 'Register on WBC Portal', detail: 'Submit your company verification profile on www.wbcportal.com.' },
      { step: '03', title: 'Get Verified & QR ID', detail: 'Receive verified member status and access partner chapters.' },
      { step: '04', title: 'Start Global Outreach', detail: 'Participate in roundtables, B2B rooms, and regional delegations.' },
    ],
    relatedPages: [
      { label: 'WBC International Chat', route: 'chat' },
      { label: 'Membership Profile 2027', route: 'membership' },
      { label: 'Global Ambassadors', route: 'ambassadors' },
    ],
  },
  {
    number: '02',
    title: 'Global B2B Business Directory',
    category: 'Trade & Networking',
    shortDescription:
      'Structured international directory listing manufacturers, exporters, importers, suppliers, and startups.',
    image: imgWorldDirectory,
    hasFreeAccess: true,
    freeAccessLabel: 'Free Directory Listing (Admin Approved)',
    adminModule: 'directory',
    adminModuleLabel: 'Manage Directory in Admin',
    portalPath: portalLink('directory'),
    portalLabel: 'Open B2B Directory on Portal',
    tagline: 'Structured, Searchable Index of Verified Global Suppliers & Enterprises',
    overview:
      'The WBC Global B2B Business Directory indexes verified manufacturers, exporters, importers, wholesale suppliers, service providers, and emerging startups by country and industry sector. Basic website directory entries are reviewed and approved directly through our internal Admin Panel, while full commercial directory packages and verified badges run through www.wbcportal.com.',
    deliverables: [
      { title: 'Country & Sector Indexing', detail: 'Searchable company listings across 50+ commercial and industrial categories.' },
      { title: 'Verified Business Profiles', detail: 'Structured cards displaying company overview, location, trade scope, and contact route.' },
      { title: 'Admin-Reviewed Quality Gate', detail: 'Internal administrator approval helps maintain credible, spam-free listings.' },
      { title: 'Manufacturer & Exporter Showcase', detail: 'Highlight core products, HS categories, and wholesale supply capability.' },
      { title: 'Cross-Link to Virtual Stalls', detail: 'Connect your directory entry directly to Live Virtual Exhibition halls.' },
      { title: 'Direct Buyer Inquiry Routing', detail: 'Allow international buyers to connect via portal inquiries or WBC Chat.' },
    ],
    idealFor: [
      'Manufacturers and exporters targeting global wholesale buyers',
      'Importers sourcing verified suppliers across Asia, Europe & Americas',
      'Professional service firms seeking international visibility',
      'Startups looking to establish verified corporate credibility',
    ],
    steps: [
      { step: '01', title: 'Submit Company Details', detail: 'Register your company profile and category via www.wbcportal.com.' },
      { step: '02', title: 'Admin Verification Review', detail: 'WBC administrators verify your listing in the internal Admin Panel.' },
      { step: '03', title: 'Publish Live Entry', detail: 'Approved listings go live across the directory and search filters.' },
      { step: '04', title: 'Receive B2B Inquiries', detail: 'Connect with buyers through WBC Chat, email, or virtual expo stalls.' },
    ],
    relatedPages: [
      { label: 'Live Virtual Exhibition', route: 'live-virtual-exhibition' },
      { label: 'WBC International Marketplace', route: 'global-mart' },
      { label: 'Official Service Providers', route: 'vip-service-providers' },
    ],
  },
  {
    number: '03',
    title: 'International B2B Meetings & Matchmaking',
    category: 'Trade & Networking',
    shortDescription:
      'Curated one-on-one meetings pairing qualified buyers, sellers, and strategic partners worldwide.',
    image: imgDirectoryHub,
    hasFreeAccess: true,
    freeAccessLabel: 'Free Initial Matchmaking Inquiry via Chat',
    freeActionRoute: 'chat',
    portalPath: `${PORTAL_BASE_URL}/services/international-b2b-meetings-matchmaking`,
    portalLabel: 'Book B2B Matchmaking on Portal',
    tagline: 'Structured One-on-One Deal Introductions Backed by Requirement Screening',
    overview:
      'Save months of cold outreach with curated online and in-person B2B matchmaking sessions. Our team screens product demand, MOQ, geography, and partner profile requirements before scheduling structured one-on-one introductions between buyers, suppliers, distributors, and joint venture counterparts.',
    deliverables: [
      { title: 'Requirement & Buyer Qualification', detail: 'Pre-screening of trade volume, certifications, market focus, and timelines.' },
      { title: 'Curated Meeting Schedules', detail: 'Coordinated virtual or summit-venue one-on-one business sessions.' },
      { title: 'Distributor & Agent Pairing', detail: 'Identify regional representatives across target countries and cities.' },
      { title: 'Pre-Meeting Company Briefs', detail: 'Concise counterpart summaries shared ahead of every scheduled session.' },
      { title: 'Follow-Up Introduction Support', detail: 'Continued coordination through WBC Chat after the initial call.' },
      { title: 'Multi-Sector Coverage', detail: 'Covers textiles, healthcare, food, machinery, IT, energy, and retail.' },
    ],
    idealFor: [
      'Exporters seeking committed overseas importers or distributors',
      'Procurement teams evaluating multiple international vendors',
      'Brands preparing for market entry in Pakistan, Gulf, Europe or USA',
      'Project sponsors meeting potential operational partners',
    ],
    steps: [
      { step: '01', title: 'Submit Matchmaking Brief', detail: 'Outline your product, target country, and ideal partner profile on the portal.' },
      { step: '02', title: 'Counterpart Shortlisting', detail: 'WBC identifies and screens matching businesses from the global network.' },
      { step: '03', title: 'Scheduled 1-on-1 Sessions', detail: 'Meet shortlisted counterparts online or during scheduled WBC summits.' },
      { step: '04', title: 'Direct Commercial Follow-Up', detail: 'Continue negotiations independently under your own written agreements.' },
    ],
    relatedPages: [
      { label: 'Events & Conferences', route: 'events' },
      { label: 'Global Expo', route: 'global-expo' },
      { label: 'Investor Collaboration', route: 'investor-collaboration' },
    ],
    complianceNote:
      'WBC International facilitates introductions and scheduling only; independent due diligence and formal commercial contracts remain solely between the participating parties.',
  },
  {
    number: '04',
    title: 'International Trade & Import–Export',
    category: 'Trade & Networking',
    shortDescription:
      'Cross-border trade facilitation, sourcing guidance, and bilateral market entry introductions.',
    image: imgImportExport,
    hasFreeAccess: true,
    freeAccessLabel: 'Free Trade & Export Hub Chat Desk',
    freeActionRoute: 'chat',
    portalPath: `${PORTAL_BASE_URL}/services/international-trade-import-export`,
    portalLabel: 'Access Trade Desk on Portal',
    tagline: 'Practical Sourcing, Export Readiness & Cross-Border Trade Introductions',
    overview:
      'WBC International connects exporters, importers, freight specialists, and inspection partners to streamline cross-border trade. From initial supplier verification and sourcing RFQs to bilateral market entry introductions, members get structured access to trade channels across Asia, Europe, Africa, the Middle East, and the Americas.',
    deliverables: [
      { title: 'Export & Import Lead Routing', detail: 'Direct buyer RFQs and verified manufacturer supply offers.' },
      { title: 'Supplier Sourcing Support', detail: 'Guided introductions to factories, wholesalers, and commodity traders.' },
      { title: 'Logistics & Clearing Referrals', detail: 'Access freight forwarding, customs clearing, and warehousing service providers.' },
      { title: 'Market Entry Orientation', detail: 'Practical commercial overviews for key importing and exporting countries.' },
      { title: 'Trade Documentation Guidance', detail: 'Referrals to specialists handling LC, certificates of origin, and compliance.' },
      { title: 'Live Trade & Export Chat Desk', detail: 'Post and discover real-time sourcing inquiries free in the Trade Hub lounge.' },
    ],
    idealFor: [
      'Export houses expanding into Europe, USA, Gulf, and Africa',
      'Importers seeking reliable direct-from-factory sourcing',
      'Manufacturers entering international wholesale trade',
      'Freight, clearing, and trade finance service partners',
    ],
    steps: [
      { step: '01', title: 'Register Trade Profile', detail: 'List products, target corridors, and capacity on www.wbcportal.com.' },
      { step: '02', title: 'Post RFQ or Export Offer', detail: 'Share commercial specs through the Trade Desk or live chat lounge.' },
      { step: '03', title: 'Connect with Counterparts', detail: 'Review verified supplier/buyer responses and logistics referrals.' },
      { step: '04', title: 'Execute Trade Safely', detail: 'Finalize payment terms, inspection, and shipping directly with licensed parties.' },
    ],
    relatedPages: [
      { label: 'WBC International Marketplace', route: 'global-mart' },
      { label: 'Live Virtual Exhibition', route: 'live-virtual-exhibition' },
      { label: 'WBC International Chat', route: 'chat' },
    ],
    complianceNote:
      'WBC International is a private trade facilitation and referral platform — not a customs authority, freight carrier, or banking institution. Always verify trade terms, inspections, and letters of credit independently.',
  },
  {
    number: '05',
    title: 'Global Investment & Joint Ventures',
    category: 'Corporate & Finance',
    shortDescription:
      'Investor registration, project showcase, and structured Country & City Joint Venture partnerships.',
    image: imgInvestorCollab,
    existingPage: 'investor-collaboration',
    hasFreeAccess: false,
    portalPath: portalLink('joint-venture'),
    portalLabel: 'Investor & JV Portal',
    tagline: 'Structured Project Matching & Strategic Cross-Border Joint Ventures',
    overview:
      'Dedicated investor collaboration and project showcase program linking vetted project owners with qualified international investors and strategic Joint Venture partners.',
    deliverables: [],
    idealFor: [],
    steps: [],
    relatedPages: [
      { label: 'Investor Collaboration', route: 'investor-collaboration' },
      { label: 'Country & City JV', route: 'joint-venture' },
    ],
  },
  {
    number: '06',
    title: 'Business Development & Consultancy',
    category: 'Corporate & Finance',
    shortDescription:
      'Commercial growth strategy, market expansion planning, and international representation advisory.',
    image: imgConsultancy,
    hasFreeAccess: false,
    portalPath: `${PORTAL_BASE_URL}/services/business-development-consultancy`,
    portalLabel: 'Book Consultancy on Portal',
    tagline: 'Strategic Growth Planning, Market Expansion & Executive Representation',
    overview:
      'Access independent business development consultants and market expansion advisors to structure sales channels, evaluate new countries, build corporate pitch decks, and establish international representation across WBC’s growing global footprint.',
    deliverables: [
      { title: 'Market Expansion Roadmaps', detail: 'Structured entry evaluations across target countries and commercial cities.' },
      { title: 'Commercial Growth Strategy', detail: 'Revenue model refinement, B2B channel design, and pricing benchmarks.' },
      { title: 'Corporate Pitch & Deck Review', detail: 'Executive-ready company profiles for investors, chambers, and partners.' },
      { title: 'International Representation', detail: 'Structured guidance on appointing regional sales agents and partners.' },
      { title: 'Feasibility & Partner Referrals', detail: 'Connect with licensed sector consultants for financial and market studies.' },
      { title: 'Executive Advisory Sessions', detail: 'Private 1-on-1 consultations scheduled transparently via the WBC Portal.' },
    ],
    idealFor: [
      'Growing SMEs ready to enter international markets',
      'Companies preparing corporate presentations for JV or partner outreach',
      'Founders seeking structured sales and distribution frameworks',
      'Overseas brands evaluating market entry in Pakistan & South Asia',
    ],
    steps: [
      { step: '01', title: 'Select Consultancy Track', detail: 'Submit your business goals and target markets via www.wbcportal.com.' },
      { step: '02', title: 'Scope & Advisor Matching', detail: 'Get paired with a suitable sector or regional advisor.' },
      { step: '03', title: 'Advisory Workshops', detail: 'Conduct structured strategy sessions and review actionable deliverables.' },
      { step: '04', title: 'Implement & Scale', detail: 'Leverage WBC networking, expos, and directories to execute your plan.' },
    ],
    relatedPages: [
      { label: 'Official Service Providers', route: 'vip-service-providers' },
      { label: 'Country & City JV', route: 'joint-venture' },
      { label: 'Sell Your Franchise', route: 'franchise-sales' },
    ],
  },
  {
    number: '07',
    title: 'Digital & IT Services',
    category: 'Digital & IT',
    shortDescription:
      'Websites, e-commerce, mobile apps, CRM, ERP, cloud systems, automation, and SEO solutions.',
    image: imgDigitalIt,
    hasFreeAccess: true,
    freeAccessLabel: 'Free IT Department Help Desk Chat',
    freeActionRoute: 'chat',
    portalPath: `${PORTAL_BASE_URL}/services/digital-it-services`,
    portalLabel: 'Request IT Services on Portal',
    tagline: 'Enterprise Web Platforms, E-Commerce, Mobile Apps, ERP & Digital Automation',
    overview:
      'Modernize your enterprise with accredited digital engineering and IT teams covering corporate websites, online stores, iOS/Android mobile apps, custom CRM/ERP software, cloud infrastructure, workflow automation, cybersecurity hygiene, and international SEO.',
    deliverables: [
      { title: 'Corporate Websites & Portals', detail: 'Responsive, fast, multilingual business websites built for global credibility.' },
      { title: 'E-Commerce & B2B Marketplaces', detail: 'Custom online catalogs, payment integrations, and order workflows.' },
      { title: 'Mobile Applications', detail: 'Cross-platform Android and iOS apps for customers, staff, and partners.' },
      { title: 'CRM, ERP & Cloud Systems', detail: 'Centralized lead management, inventory, billing, and cloud deployment.' },
      { title: 'Business Workflow Automation', detail: 'Automated customer inquiries, reporting dashboards, and integrations.' },
      { title: 'SEO & Digital Performance', detail: 'Search visibility, analytics tracking, and technical speed optimization.' },
    ],
    idealFor: [
      'Traditional businesses transitioning into digital sales and operations',
      'Exporters needing high-trust international websites and product catalogs',
      'Enterprises replacing spreadsheets with structured CRM/ERP software',
      'Startups commissioning MVPs and scalable cloud applications',
    ],
    steps: [
      { step: '01', title: 'Submit Project Scope', detail: 'Outline your website, app, ERP, or SEO requirements on www.wbcportal.com.' },
      { step: '02', title: 'Technical Discovery Call', detail: 'Review deliverables, timeline, and transparent quotation.' },
      { step: '03', title: 'Design, Build & QA', detail: 'Milestone-based delivery with live preview reviews.' },
      { step: '04', title: 'Launch & Ongoing Support', detail: 'Deploy cleanly with training and dedicated IT Desk follow-up.' },
    ],
    relatedPages: [
      { label: 'WBC International Chat', route: 'chat' },
      { label: 'Advertising & Media', route: 'advertising' },
      { label: 'Official Service Providers', route: 'vip-service-providers' },
    ],
  },
  {
    number: '08',
    title: 'Professional & Virtual Staff Training',
    category: 'Digital & IT',
    shortDescription:
      'Remote workforce onboarding, business communication, sales operations, and executive upskilling.',
    image: imgStaffTraining,
    hasFreeAccess: false,
    portalPath: `${PORTAL_BASE_URL}/services/professional-virtual-staff-training`,
    portalLabel: 'Enroll Teams on Portal',
    tagline: 'Practical Remote Workforce Readiness, Corporate Communication & Executive Upskilling',
    overview:
      'Equip your on-site and virtual teams with practical training in international business communication, remote productivity tools, B2B sales pipelines, customer support standards, and leadership management. Programs can be delivered live online or through corporate workshops.',
    deliverables: [
      { title: 'Remote Onboarding Systems', detail: 'SOPs, communication etiquette, and accountability frameworks for virtual staff.' },
      { title: 'International Sales Operations', detail: 'CRM discipline, RFQ handling, client follow-up, and closing skills.' },
      { title: 'Corporate Communication Skills', detail: 'Clear email writing, executive presentations, and cross-cultural etiquette.' },
      { title: 'Digital Productivity Workshops', detail: 'Hands-on mastery of modern collaboration, cloud, and reporting tools.' },
      { title: 'Management & Team Leadership', detail: 'KPI setting, delegation, performance tracking, and team motivation.' },
      { title: 'Completion Certificates', detail: 'Structured training documentation issued upon finishing approved cohorts.' },
    ],
    idealFor: [
      'SMEs hiring remote or virtual assistants across time zones',
      'Sales and export desks strengthening international client outreach',
      'Graduates and early-career professionals preparing for global roles',
      'Corporate managers scaling multi-city teams',
    ],
    steps: [
      { step: '01', title: 'Choose Training Track', detail: 'Select individual or corporate team cohorts on www.wbcportal.com.' },
      { step: '02', title: 'Needs Assessment', detail: 'Align modules with your company’s workflow and skill priorities.' },
      { step: '03', title: 'Live Online / Hybrid Delivery', detail: 'Interactive workshops with practical case exercises and Q&A.' },
      { step: '04', title: 'Assessment & Certification', detail: 'Receive completion documentation and implementation checklists.' },
    ],
    relatedPages: [
      { label: 'Student Internships', route: 'student-internship' },
      { label: 'Global Jobs & Careers', route: 'global-jobs' },
      { label: 'Events & Seminars', route: 'events' },
    ],
  },
  {
    number: '09',
    title: 'Global Business Promotion & Branding',
    category: 'Digital & IT',
    shortDescription:
      'International campaign promotion, digital marketing, social media management, and brand visibility.',
    image: imgBrandingMedia,
    hasFreeAccess: true,
    freeAccessLabel: '5%–20% Member Discount on Homepage Ads',
    freeActionRoute: 'advertising',
    adminModule: 'upload',
    adminModuleLabel: 'Upload Flyers & Videos in Admin',
    portalPath: portalLink('ad-booking'),
    portalLabel: 'Book Promotion & Ads on Portal',
    tagline: 'Elevate Brand Authority Across WBC Global Channels & International Campaigns',
    overview:
      'Amplify your brand worldwide through structured homepage flyer & video ad slots on www.wbcintl.com, social media campaign management, corporate identity design, and targeted international outreach. Active WBC members automatically qualify for 5%–20% discounts on TO LET flyer and video placements.',
    deliverables: [
      { title: 'Homepage Flyer & Video Ad Slots', detail: 'Small (30s), Medium (50s), Large (1 min), Business & Executive Class Video slots.' },
      { title: 'Brand Identity & Creative Design', detail: 'Logos, company profiles, trade brochures, and executive pitch visuals.' },
      { title: 'Social Media Campaigns', detail: 'Structured LinkedIn, Facebook, Instagram, and YouTube brand management.' },
      { title: 'Member Discount Privileges', detail: 'Save 5% (Women), 10% (Youth/Business), 15% (VIP) & 20% (Corporate).' },
      { title: 'Admin-Managed Fast Publishing', detail: 'Approved campaign flyers and videos go live immediately through Admin.' },
      { title: 'Expo & Event Visibility', detail: 'Sponsor banners and featured promotion across global conferences and expos.' },
    ],
    idealFor: [
      'Brands launching new products or entering international markets',
      'Exporters building buyer trust across global audiences',
      'Real estate developers, universities, and healthcare groups',
      'Active WBC members leveraging exclusive ad slot discounts',
    ],
    steps: [
      { step: '01', title: 'Select Campaign or Ad Slot', detail: 'Browse rates on our Advertising page or submit a custom brief.' },
      { step: '02', title: 'Book via WBC Portal', detail: 'Confirm package, slot duration, and member discount on www.wbcportal.com.' },
      { step: '03', title: 'Artwork Review & Upload', detail: 'Verified flyers and videos are uploaded through the website Admin Panel.' },
      { step: '04', title: 'Live Global Exposure', detail: 'Your campaign rotates live to international visitors across www.wbcintl.com.' },
    ],
    relatedPages: [
      { label: 'Advertising & Ad Rates', route: 'advertising' },
      { label: 'Book TO LET Ad Slot', route: 'ad-booking' },
      { label: 'Membership Discounts', route: 'membership' },
    ],
  },
  {
    number: '10',
    title: 'International Business Delegations & Tours',
    category: 'Programs & Events',
    shortDescription:
      'Organized trade missions and executive delegation visits to key commercial capitals.',
    image: imgDelegationTour,
    hasFreeAccess: false,
    portalPath: portalLink('events', { type: 'delegation' }),
    portalLabel: 'Register Delegation on Portal',
    tagline: 'Curated Executive Trade Missions & Chamber Visits to Leading Commercial Hubs',
    overview:
      'Participate in organized international business delegations, factory tours, chamber receptions, and bilateral networking visits across major commercial hubs in Europe, the Middle East, Asia, Africa, and North America.',
    deliverables: [
      { title: 'Structured Trade Mission Itineraries', detail: 'Coordinated commercial agendas covering meetings, expos, and industrial zones.' },
      { title: 'Chamber & Institutional Visits', detail: 'Formal introductions arranged with host trade councils and business associations.' },
      { title: 'Delegation Briefing Packs', detail: 'Pre-departure sector notes, participant rosters, and protocol guidance.' },
      { title: 'Hotel & Local Logistics Coordination', detail: 'Group hospitality and executive ground-transport referrals.' },
      { title: 'On-Site B2B Roundtables', detail: 'Facilitated introductions with verified local buyers and investors.' },
      { title: 'Post-Tour Follow-Up Network', detail: 'Stay connected with host counterparts through WBC International Chat.' },
    ],
    idealFor: [
      'Exporters exploring distribution channels in new countries',
      'Industrialists visiting international machinery & manufacturing hubs',
      'Chambers organizing bilateral member trade missions',
      'Executives seeking structured cross-border business exposure',
    ],
    steps: [
      { step: '01', title: 'Choose Upcoming Mission', detail: 'Review active delegation announcements on the Events page & portal.' },
      { step: '02', title: 'Submit Delegation Application', detail: 'Register company credentials and sector interests on www.wbcportal.com.' },
      { step: '03', title: 'Complete Independent Travel Formalities', detail: 'Arrange passports, insurance, and official embassy visas independently.' },
      { step: '04', title: 'Join the Delegation', detail: 'Participate in curated meetings, site visits, and summit networking.' },
    ],
    relatedPages: [
      { label: 'Events & Conferences', route: 'events' },
      { label: 'Global Expo', route: 'global-expo' },
      { label: 'Global Ambassadors', route: 'ambassadors' },
    ],
    complianceNote:
      'WBC International is not an embassy, consulate, or immigration authority and never issues or guarantees visas. Delegates are solely responsible for obtaining official travel documents through government channels.',
  },
  {
    number: '11',
    title: 'International Conferences, Summits & Exhibitions',
    category: 'Programs & Events',
    shortDescription:
      'Live Virtual Exhibition, Live Expo, Physical Exhibition Expo, World Business Leadership Competition & Conference, keynote forums, and exhibitor pavilions.',
    image: imgIntlExpo,
    existingPage: 'events',
    hasFreeAccess: true,
    freeAccessLabel: 'Free Expo Entry for Active Card Holders',
    freeActionRoute: 'live-virtual-exhibition',
    adminModule: 'exhibition',
    adminModuleLabel: 'Manage Exhibition Stalls in Admin',
    portalPath: portalLink('events'),
    portalLabel: 'Events & Expo Portal',
    tagline: 'Live Virtual Exhibition · Live Expo · Physical Exhibition Expo & Global Summits',
    overview:
      'Explore upcoming WBC International Conferences, Summits, Live Virtual Exhibition (3D + 2D halls), Live Expo, and Physical Exhibition Expo events across 50 global industry sectors.',
    deliverables: [],
    idealFor: [],
    steps: [],
    relatedPages: [
      { label: 'Live Virtual Exhibition', route: 'live-virtual-exhibition' },
      { label: 'Live Expo', route: 'global-expo' },
      { label: 'Physical Exhibition Expo', route: 'events' },
    ],
  },
  {
    number: '12',
    title: 'Women Entrepreneurship & Global Leadership',
    category: 'Programs & Events',
    shortDescription:
      'Dedicated network, awards, training, and investor access for women-led businesses.',
    image: '/assets/aistudio/Women.100__00717357.webp',
    hasFreeAccess: true,
    freeAccessLabel: 'Free Women & Youth Chat Forum + 5% Ad Discount',
    freeActionRoute: 'chat',
    portalPath: portalLink('membership', { tier: 'women-empowerment' }),
    portalLabel: 'Join Women 100% Program on Portal',
    tagline: 'Empowering Women Founders, Executives & Innovators Across 100 Countries',
    overview:
      'The WBC Women 100% Empowerment & Leadership initiative provides women-led businesses, entrepreneurs, and executives with global networking, leadership recognition, mentorship, showcase opportunities, investor introductions, and a dedicated 5% discount on homepage TO LET advertising slots.',
    deliverables: [
      { title: 'Women Empowerment Membership Card', detail: 'Special verified tier with global network access and 5% ad slot discount.' },
      { title: 'Women & Youth Live Forum', detail: 'Free collaboration chat lounge connecting founders, mentors, and buyers.' },
      { title: 'Global Leadership Awards', detail: 'Dedicated recognition categories celebrating standout women leaders.' },
      { title: 'Mentorship & Upskilling Tracks', detail: 'Practical guidance on branding, export readiness, and financial growth.' },
      { title: 'B2B & Investor Introductions', detail: 'Access global trade directories, virtual exhibition halls, and JV briefings.' },
      { title: 'Women’s Chambers Collaboration', detail: 'Institutional partnerships with national and regional women’s business councils.' },
    ],
    idealFor: [
      'Women founders, SME owners, and home-based brand creators',
      'Female corporate executives, consultants, and professionals',
      'Women-led NGOs, chambers, and social enterprises',
      'Young women entrepreneurs seeking global mentorship',
    ],
    steps: [
      { step: '01', title: 'Connect in Women & Youth Forum', detail: 'Join the dedicated live chat lounge free on www.wbcintl.com.' },
      { step: '02', title: 'Apply for Women 100% Card', detail: 'Register through www.wbcportal.com to activate member privileges.' },
      { step: '03', title: 'Claim 5% Ad & Discount Benefits', detail: 'Use your verified card across advertising slots and partner merchants.' },
      { step: '04', title: 'Showcase & Scale Globally', detail: 'Nominate for awards, join expos, and connect with international buyers.' },
    ],
    relatedPages: [
      { label: 'Membership Profile 2027', route: 'membership' },
      { label: 'Events & Awards', route: 'events' },
      { label: 'WBC International Chat', route: 'chat' },
    ],
  },
  {
    number: '13',
    title: 'Student Development & Global Youth Programs',
    category: 'Programs & Events',
    shortDescription:
      '3-Month & 6-Month global internships, mentorship, career pathways, and student ID cards.',
    image: '/assets/aistudio/New_Youth___Student_a624c703.webp',
    existingPage: 'student-internship',
    hasFreeAccess: true,
    freeAccessLabel: 'Free Student Internships Chat Lounge',
    freeActionRoute: 'chat',
    portalPath: portalLink('student-internship'),
    portalLabel: 'Student Program Portal',
    tagline: 'Global Internships, Mentorship, Study Abroad Guidance & Youth Innovation',
    overview: '3-Month and 6-Month global internships, innovation forum, and youth mentorship.',
    deliverables: [],
    idealFor: [],
    steps: [],
    relatedPages: [
      { label: 'Student Internships', route: 'student-internship' },
      { label: 'Study Abroad Guidance', route: 'study-abroad' },
    ],
  },
  {
    number: '14',
    title: 'National & Global Leadership Competitions',
    category: 'Programs & Events',
    shortDescription:
      'Annual international recognition honoring CEOs, startups, exporters, women, and young leaders.',
    image: imgLeadershipConf,
    existingPage: 'events',
    hasFreeAccess: false,
    portalPath: portalLink('events', { event: 'leadership-conference' }),
    portalLabel: 'Nominate on Portal',
    tagline: 'International Recognition Across 10 Prestigious Leadership Categories',
    overview: 'Annual World Business Leadership Competition honoring standout leaders worldwide.',
    deliverables: [],
    idealFor: [],
    steps: [],
    relatedPages: [
      { label: 'Events & Competitions', route: 'events' },
      { label: 'Membership 2027', route: 'membership' },
    ],
  },
  {
    number: '15',
    title: 'Global Membership & Discount Partner Network',
    category: 'Trade & Networking',
    shortDescription:
      'QR-verified shopping and service discount privileges of 5%, 10%, 15%, and 20% at partner merchants.',
    image: '/assets/aistudio/Pressiden_vip_3dc76d2a.webp',
    existingPage: 'membership',
    hasFreeAccess: true,
    freeAccessLabel: 'Free Public QR Card Verification',
    portalPath: portalLink('membership'),
    portalLabel: 'Membership Portal',
    tagline: '5 Official Cards & 5%–20% QR-Verified Partner Discounts',
    overview: 'Explore all 5 official membership cards and corporate discount partners.',
    deliverables: [],
    idealFor: [],
    steps: [],
    relatedPages: [
      { label: 'Membership Profile 2027', route: 'membership' },
      { label: 'Corporate Partners', route: 'corporate-partners' },
    ],
  },
  {
    number: '16',
    title: 'International Business Partnerships & Corporate Collaboration',
    category: 'Trade & Networking',
    shortDescription:
      'MoUs with chambers of commerce, trade associations, and institutional corporate groups.',
    image: imgMouChambers,
    hasFreeAccess: true,
    freeAccessLabel: 'Free Chambers & MOU Chat Desk',
    freeActionRoute: 'chat',
    portalPath: portalLink('corporate-partner'),
    portalLabel: 'Propose Partnership on Portal',
    tagline: 'Bilateral MOUs, Institutional Alliances & Chamber of Commerce Collaboration',
    overview:
      'WBC International builds structured institutional partnerships and Memorandums of Understanding (MoUs) with Chambers of Commerce, Women’s Chambers, Business Councils, trade associations, universities, and multi-sector corporate groups to open reciprocal trade and networking channels.',
    deliverables: [
      { title: 'Bilateral Chamber MOUs', detail: 'Co-hosted trade briefings, mutual member referrals, and delegation support.' },
      { title: 'Corporate Alliance Structuring', detail: 'Collaborative frameworks connecting complementary enterprises across borders.' },
      { title: 'Joint Event & Expo Co-Hosting', detail: 'Partner pavilions and keynote tracks for recognized trade associations.' },
      { title: 'Institutional Discount Network', detail: 'Extend 5%–20% WBC member privileges across affiliated organizations.' },
      { title: 'University & Industry Links', detail: 'MoUs supporting student internships, research exchange, and career readiness.' },
      { title: 'Dedicated Chambers Chat Desk', detail: 'Connect directly with institutional peers inside the Chambers & MOU lounge.' },
    ],
    idealFor: [
      'Chambers of Commerce & bilateral business councils',
      'Trade associations & industrial manufacturing bodies',
      'Universities, colleges, and business schools',
      'Enterprise groups seeking regional corporate allies',
    ],
    steps: [
      { step: '01', title: 'Submit Partnership Proposal', detail: 'Share organization profile and collaboration scope on www.wbcportal.com.' },
      { step: '02', title: 'Executive Alignment Call', detail: 'Review reciprocal benefits, governance, and timeline with WBC leadership.' },
      { step: '03', title: 'Draft & Execute MOU', detail: 'Formalize terms under a written Memorandum of Understanding.' },
      { step: '04', title: 'Activate Joint Initiatives', detail: 'Launch co-branded delegations, expos, and member exchange programs.' },
    ],
    relatedPages: [
      { label: 'Corporate Partners', route: 'corporate-partners' },
      { label: 'Country & City JV', route: 'joint-venture' },
      { label: 'WBC International Chat', route: 'chat' },
    ],
  },
  {
    number: '17',
    title: 'WBC International Marketplace',
    category: 'Trade & Networking',
    shortDescription:
      'Global digital platform connecting international buyers, manufacturers, wholesalers, retailers, importers & exporters, investors, consultants, and individual customers worldwide.',
    image: imgMarketplaceHub,
    existingPage: 'global-mart',
    hasFreeAccess: true,
    freeAccessLabel: 'Free Buyer Browsing & Marketplace Chat',
    freeActionRoute: 'chat',
    portalPath: portalLink('global-mart'),
    portalLabel: 'Open Global Mart Portal',
    tagline: 'Multi-Sector Digital B2B & Retail Trade Platform',
    overview: 'Global marketplace spanning 50 commercial categories for manufacturers and buyers.',
    deliverables: [],
    idealFor: [],
    steps: [],
    relatedPages: [
      { label: 'WBC Global Mart', route: 'global-mart' },
      { label: 'Live Virtual Exhibition', route: 'live-virtual-exhibition' },
    ],
  },
  {
    number: '18',
    title: 'Business Taxes & Accounting Services',
    category: 'Corporate & Finance',
    shortDescription:
      'Bookkeeping, corporate taxation support, financial reporting, and audit readiness referrals.',
    image: imgCorporateTax,
    hasFreeAccess: false,
    portalPath: `${PORTAL_BASE_URL}/services/business-taxes-accounting-services`,
    portalLabel: 'Book Tax & Accounting on Portal',
    tagline: 'Disciplined Bookkeeping, Corporate Tax Filing & Audit Readiness Referrals',
    overview:
      'Connect with licensed accountants, tax practitioners, and financial advisors for day-to-day bookkeeping, payroll management, GST/VAT & corporate tax compliance, management accounts, and external audit preparation across Pakistan and key international jurisdictions.',
    deliverables: [
      { title: 'Monthly Bookkeeping & Ledgers', detail: 'Structured cloud accounting, bank reconciliations, and expense tracking.' },
      { title: 'Corporate & Sales Tax Support', detail: 'Referrals to licensed practitioners for filings, returns, and tax planning.' },
      { title: 'Financial Reporting & Statements', detail: 'Quarterly P&L, balance sheets, and cash-flow summaries for leadership.' },
      { title: 'Audit Readiness Preparation', detail: 'Organize documentation and schedules ahead of statutory external audits.' },
      { title: 'Payroll & Compliance Records', detail: 'Clean payroll sheets and statutory deduction tracking for growing teams.' },
      { title: 'Cross-Border Tax Referrals', detail: 'Introductions to independent specialists for multi-jurisdiction structures.' },
    ],
    idealFor: [
      'SMEs formalizing financial records for bank or investor review',
      'Exporters managing multi-currency invoicing and tax documentation',
      'Startups setting up clean accounting systems from day one',
      'Corporate groups requiring external audit readiness support',
    ],
    steps: [
      { step: '01', title: 'Select Accounting Need', detail: 'Specify jurisdiction, company type, and filing scope on www.wbcportal.com.' },
      { step: '02', title: 'Specialist Pairing', detail: 'Get introduced to an independent licensed accountant or tax firm.' },
      { step: '03', title: 'Engagement & Onboarding', detail: 'Confirm fees and scope directly under a written engagement letter.' },
      { step: '04', title: 'Ongoing Compliance Reporting', detail: 'Maintain organized books and timely statutory filings.' },
    ],
    relatedPages: [
      { label: 'Official Service Providers', route: 'vip-service-providers' },
      { label: 'Legal, Terms & Privacy', route: 'legal-terms' },
      { label: 'Membership Profile 2027', route: 'membership' },
    ],
    complianceNote:
      'WBC International is not a chartered accountancy firm or tax authority. All statutory filings, audits, and tax advice are performed exclusively by independent licensed practitioners.',
  },
  {
    number: '19',
    title: 'Commission Agent / Indenter / Broker Services',
    category: 'Corporate & Finance',
    shortDescription:
      'Commercial brokerage, indenting representation, and deal facilitation under written terms.',
    image: imgBrokerDeals,
    hasFreeAccess: false,
    portalPath: `${PORTAL_BASE_URL}/services/commission-agent-indenter-broker-services`,
    portalLabel: 'Register Deal Mandate on Portal',
    tagline: 'Transparent Commercial Brokerage & Indenting Under Formal Written Mandates',
    overview:
      'Facilitate high-trust international supply contracts, bulk commodity sourcing, commercial property transactions, and industrial equipment procurement through verified commission agents, indenters, and commercial brokers operating strictly under written non-circumvention and fee agreements.',
    deliverables: [
      { title: 'Commercial Indenting Representation', detail: 'Link overseas principals with qualified industrial and wholesale buyers.' },
      { title: 'Written Mandate Framework', detail: 'Encourage clear commission, scope, and confidentiality terms upfront.' },
      { title: 'Bulk Trade & Sourcing Brokerage', detail: 'Coordinate supply introductions across textiles, food, machinery, and energy.' },
      { title: 'Commercial Real Estate Leads', detail: 'Cross-link verified commercial listings through our real estate module.' },
      { title: 'Buyer & Seller Verification Checks', detail: 'Structured identity screening before advancing sensitive deal terms.' },
      { title: 'Multi-Country Broker Network', detail: 'Tap regional commercial intermediaries across WBC target cities.' },
    ],
    idealFor: [
      'Registered indenters representing overseas manufacturers',
      'Commercial brokers handling bulk B2B supply contracts',
      'Factories seeking commission-based international sales agents',
      'Property developers placing commercial or industrial assets',
    ],
    steps: [
      { step: '01', title: 'Register Broker or Principal Profile', detail: 'Submit mandate details and credentials on www.wbcportal.com.' },
      { step: '02', title: 'Agree Written Terms', detail: 'Clarify commission structure, exclusivity, and deliverables in writing.' },
      { step: '03', title: 'Screen & Introduce Parties', detail: 'Connect vetted buyers, sellers, or principals securely.' },
      { step: '04', title: 'Close Under Formal Contract', detail: 'Complete payment and settlement directly via licensed banking channels.' },
    ],
    relatedPages: [
      { label: 'WBC International Marketplace', route: 'global-mart' },
      { label: 'Investor Collaboration', route: 'investor-collaboration' },
      { label: 'Country & City JV', route: 'joint-venture' },
    ],
    complianceNote:
      'All brokerage, indenting, and commission arrangements must be governed by independent written agreements. WBC International never holds client escrow funds or guarantees transaction completion.',
  },
  {
    number: '20',
    title: 'WBC International Joint Venture Program',
    category: 'Corporate & Finance',
    shortDescription:
      'Licensed Country (10% share) and City (15% share) partnership model backed by formal agreements.',
    image: imgJointVenture,
    existingPage: 'joint-venture',
    hasFreeAccess: false,
    portalPath: portalLink('joint-venture'),
    portalLabel: 'Apply for JV on Portal',
    tagline: 'Country (10%) & City (15%) Licensed Joint Venture Territories',
    overview: 'Formal territorial licensing model for Country and City Joint Venture partners.',
    deliverables: [],
    idealFor: [],
    steps: [],
    relatedPages: [
      { label: 'Country & City JV', route: 'joint-venture' },
      { label: 'Investor Collaboration', route: 'investor-collaboration' },
    ],
  },
  {
    number: '21',
    title: 'Global Ambassador & Coordinators Network',
    category: 'Programs & Events',
    shortDescription:
      'International representation scaling across 100 target countries, 1,000 major business cities, and 20,000 coordinators.',
    image: imgCountryPavilions,
    existingPage: 'ambassadors',
    hasFreeAccess: false,
    portalPath: portalLink('ambassador'),
    portalLabel: 'Ambassador Portal',
    tagline: '44 Ambassador Sectors & 20,000 City Coordinators Worldwide',
    overview: 'Global representation across business, society, student, women, and executive tracks.',
    deliverables: [],
    idealFor: [],
    steps: [],
    relatedPages: [
      { label: 'Global Ambassadors', route: 'ambassadors' },
      { label: 'City Coordinators', route: 'coordinators' },
    ],
  },
  {
    number: '22',
    title: 'Hospitality Services & Health Awareness Program',
    category: 'Advisory & Legal',
    shortDescription:
      'Executive travel hospitality coordination alongside international community health initiatives.',
    image: imgHospitality,
    hasFreeAccess: true,
    freeAccessLabel: 'Free Community Health Awareness Resources',
    freeActionRoute: 'chat',
    portalPath: `${PORTAL_BASE_URL}/services/hospitality-services-health-awareness-program`,
    portalLabel: 'Request Hospitality Support on Portal',
    tagline: 'Executive Stay Coordination Paired With Community Wellness Initiatives',
    overview:
      'WBC International coordinates corporate hospitality referrals—hotels, conference lounges, executive transfers, and event catering—for visiting delegations and summit guests, alongside non-commercial public health awareness sessions and preventive wellness campaigns.',
    deliverables: [
      { title: 'Executive Hotel & Stay Referrals', detail: 'Preferred corporate partner hotels for business travelers and delegations.' },
      { title: 'Conference & Lounge Logistics', detail: 'Venue coordination for roundtables, seminars, and B2B dinners.' },
      { title: 'Delegation Welcome Support', detail: 'Ground-transport referrals and local city orientation for visiting executives.' },
      { title: 'Preventive Health Seminars', detail: 'Community awareness webinars on workplace wellness and public health.' },
      { title: 'Corporate Wellness Drives', detail: 'Connect organizations with accredited screening camps and nutrition educators.' },
      { title: 'Discount Card Hospitality Perks', detail: '5%–20% partner privileges at participating hotels, restaurants, and lounges.' },
    ],
    idealFor: [
      'Visiting international business delegates and summit speakers',
      'Event organizers coordinating executive hospitality logistics',
      'Companies running employee health & wellness awareness days',
      'Members utilizing hospitality partner discount privileges',
    ],
    steps: [
      { step: '01', title: 'Submit Hospitality Request', detail: 'Share travel dates, city, and group size via www.wbcportal.com.' },
      { step: '02', title: 'Receive Partner Options', detail: 'Review curated hotel, venue, and transport referrals.' },
      { step: '03', title: 'Confirm Bookings Directly', detail: 'Finalize reservations directly with the chosen hospitality provider.' },
      { step: '04', title: 'Join Wellness Programs', detail: 'Participate free in announced community health awareness sessions.' },
    ],
    relatedPages: [
      { label: 'Corporate Partners', route: 'corporate-partners' },
      { label: 'Events & Conferences', route: 'events' },
      { label: 'Membership Discounts', route: 'membership' },
    ],
  },
  {
    number: '23',
    title: 'Global Sell Your Company Franchise Services',
    category: 'Corporate & Finance',
    shortDescription:
      'Structuring, marketing, and placing business franchises in Pakistan and international markets.',
    image: imgFranchiseRetail,
    existingPage: 'franchise-sales',
    hasFreeAccess: false,
    portalPath: portalLink('sell-franchise'),
    portalLabel: 'List Franchise on Portal',
    tagline: 'Expand Your Brand Across National & International Franchise Markets',
    overview: 'Structured franchise packaging, buyer marketing, and international placement.',
    deliverables: [],
    idealFor: [],
    steps: [],
    relatedPages: [
      { label: 'Sell Your Franchise', route: 'franchise-sales' },
      { label: 'Corporate Partners', route: 'corporate-partners' },
    ],
  },
  {
    number: '24',
    title: 'Healthcare Services',
    category: 'Advisory & Legal',
    shortDescription:
      'Connecting clinics, pharmaceutical companies, laboratories, and healthcare suppliers globally.',
    image: imgHealthcare,
    hasFreeAccess: false,
    portalPath: `${PORTAL_BASE_URL}/services/healthcare-services`,
    portalLabel: 'Access Healthcare Network on Portal',
    tagline: 'Verified B2B Connections Across Clinics, Pharma, Diagnostics & Medical Devices',
    overview:
      'A dedicated commercial facilitation network uniting hospitals, clinics, diagnostic laboratories, pharmaceutical manufacturers, surgical & medical device suppliers, and healthcare distributors for trade, sourcing, technology exchange, and institutional collaboration.',
    deliverables: [
      { title: 'Medical Equipment & Surgical Sourcing', detail: 'Pair hospitals and distributors with verified global manufacturers.' },
      { title: 'Pharmaceutical & Nutraceutical Trade', detail: 'Facilitate B2B introductions for licensed export and wholesale supply.' },
      { title: 'Laboratory & Diagnostics Links', detail: 'Connect testing labs, reagent vendors, and healthcare IT providers.' },
      { title: 'Clinic & Hospital Partnerships', detail: 'Explore management collaborations, referrals, and equipment upgrades.' },
      { title: 'Healthcare Exhibition Pavilions', detail: 'Dedicated sector visibility at WBC Global Expo & Virtual Exhibition.' },
      { title: 'Member Discount Healthcare Partners', detail: 'Onboard clinics and pharmacies offering 5%–20% cardholder privileges.' },
    ],
    idealFor: [
      'Hospitals, specialty clinics, and diagnostic laboratories',
      'Pharmaceutical & surgical instrument manufacturers and exporters',
      'Medical device importers and regional healthcare distributors',
      'Healthcare startups and telemedicine platform providers',
    ],
    steps: [
      { step: '01', title: 'Register Healthcare Organization', detail: 'Submit company profile and licensing details on www.wbcportal.com.' },
      { step: '02', title: 'Specify Sourcing or Partner Goal', detail: 'Indicate products, distribution countries, or collaboration type.' },
      { step: '03', title: 'Verified B2B Introductions', detail: 'Connect with screened medical suppliers, clinics, or buyers.' },
      { step: '04', title: 'Independent Regulatory Compliance', detail: 'Complete drug/device licensing and contracts under local laws.' },
    ],
    relatedPages: [
      { label: 'Global Expo', route: 'global-expo' },
      { label: 'Official Service Providers', route: 'vip-service-providers' },
      { label: 'Corporate Partners', route: 'corporate-partners' },
    ],
    complianceNote:
      'WBC International is a business networking platform — not a hospital, medical clinic, or healthcare regulator. Clinical care, diagnostics, and pharmaceutical approvals are provided exclusively by licensed healthcare entities.',
  },
  {
    number: '25',
    title: 'Legal & Compliance Services',
    category: 'Advisory & Legal',
    shortDescription:
      'Cross-border contracts, company registration guidance, IP, and regulatory compliance referrals.',
    image: imgLegalLaw,
    hasFreeAccess: true,
    freeAccessLabel: 'Free Platform Terms & Compliance Docs',
    freeActionRoute: 'legal-terms',
    portalPath: `${PORTAL_BASE_URL}/services/legal-compliance-services`,
    portalLabel: 'Request Legal Referral on Portal',
    tagline: 'Trusted Referrals to Independent Corporate Counsel & Compliance Specialists',
    overview:
      'Protect your cross-border business with referrals to independent licensed corporate lawyers, trademark agents, and regulatory compliance firms covering company incorporation, joint venture & commercial contracts, intellectual property registration, arbitration readiness, and statutory compliance.',
    deliverables: [
      { title: 'Cross-Border Contract Drafting', detail: 'Referrals for supply, distribution, NDA, and Joint Venture agreements.' },
      { title: 'Company Registration Guidance', detail: 'Introductions to licensed corporate secretaries for local & overseas setup.' },
      { title: 'Trademark & IP Protection', detail: 'Connect with accredited IP attorneys for brand, copyright & patent filings.' },
      { title: 'Regulatory Compliance Reviews', detail: 'Support understanding import/export, corporate, and sector obligations.' },
      { title: 'Commercial Dispute Advisory', detail: 'Referrals to independent mediation and arbitration practitioners.' },
      { title: 'Public Governance & Policies', detail: 'Transparent access to WBC International terms, privacy & conduct standards.' },
    ],
    idealFor: [
      'Exporters & importers drafting enforceable international trade contracts',
      'Founders registering LLCs, private limited entities, or foreign branches',
      'Brands securing trademarks, logos, and intellectual property rights',
      'Joint Venture partners formalizing shareholding and territory agreements',
    ],
    steps: [
      { step: '01', title: 'Submit Legal Referral Brief', detail: 'Describe your jurisdiction and legal requirement on www.wbcportal.com.' },
      { step: '02', title: 'Licensed Counsel Matching', detail: 'Get connected with an independent corporate law or compliance firm.' },
      { step: '03', title: 'Private Engagement Letter', detail: 'Discuss confidential facts, timelines, and fees directly with counsel.' },
      { step: '04', title: 'Compliant Execution', detail: 'Finalize filings, contracts, and IP registrations under applicable law.' },
    ],
    relatedPages: [
      { label: 'Legal, Terms & Privacy', route: 'legal-terms' },
      { label: 'Official Service Providers', route: 'vip-service-providers' },
      { label: 'Country & City JV', route: 'joint-venture' },
    ],
    complianceNote:
      'WBC International is not a law firm and does not provide legal advice or immigration representation. All legal counsel, filings, and representation are rendered solely by independent licensed attorneys.',
  },
];

export function getServiceSlug(service: ServiceCatalogEntry): string {
  return service.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function getServiceByNumber(num: string): ServiceCatalogEntry | undefined {
  const padded = num.trim().padStart(2, '0');
  return SERVICES_CATALOG_25.find((s) => s.number === padded);
}

export function getServiceBySlug(slug: string): ServiceCatalogEntry | undefined {
  const normalized = slug.trim().toLowerCase().replace(/^\/+|\/+$/g, '');
  return SERVICES_CATALOG_25.find((s) => getServiceSlug(s) === normalized);
}

export function getServiceSupportLinks(service: ServiceCatalogEntry) {
  return {
    whatsapp: WHATSAPP_URL,
    email: officeMailtoHref('global@wbcintl.com'),
    portal: service.portalPath,
  };
}
