import { EXHIBITION_CATEGORIES } from './liveExhibitionData';

export interface MarketplaceFeatureItem {
  title: string;
  description: string;
  portalAction: string;
}

export interface SourcingWorkflowStep {
  step: number;
  title: string;
  detail: string;
  badge: string;
}

export interface CoreMarketplaceCategory {
  id: string;
  category: string;
  products: string;
  sampleCatNum: string;
  image: string;
  b2bMoq: string;
}

export interface CurrencyConfig {
  code: 'USD' | 'EUR' | 'GBP' | 'PKR' | 'AED';
  symbol: string;
  rate: number;
  label: string;
}

export interface B2cDealItem {
  id: string;
  title: string;
  category: string;
  priceUsd: number;
  originalUsd: number;
  rating: number;
  reviews: number;
  tag: 'Flash Sale' | 'Daily Deal' | 'Best Seller' | 'Top Rated';
  image: string;
  shippingNote: string;
}

const catImg = (num: string): string =>
  EXHIBITION_CATEGORIES.find((c) => c.num === num)?.image ??
  EXHIBITION_CATEGORIES[0].image;

export const B2B_WHOLESALE_FEATURES: MarketplaceFeatureItem[] = [
  {
    title: 'Manufacturer Registration',
    description: 'Dedicated factory onboarding with production capacity, export licenses, and audit documents.',
    portalAction: 'manufacturer-register',
  },
  {
    title: 'Wholesale Supplier Registration',
    description: 'Verified trading houses, bulk distributors, and export suppliers listing global inventory.',
    portalAction: 'supplier-register',
  },
  {
    title: 'Factory Profiles',
    description: 'Structured factory pages covering machinery, staff count, lead times, and OEM/ODM capabilities.',
    portalAction: 'factory-profiles',
  },
  {
    title: 'Verified Supplier Badges',
    description: 'Independent credential verification markers highlighting trusted exporters and manufacturers.',
    portalAction: 'verification',
  },
  {
    title: 'Bulk Product Listings',
    description: 'Container-load, pallet, and wholesale case listings across 50 global trade categories.',
    portalAction: 'wholesale-listings',
  },
  {
    title: 'Minimum Order Quantity (MOQ)',
    description: 'Transparent unit minimums for trial orders, mixed lots, and full-container shipments.',
    portalAction: 'buy',
  },
  {
    title: 'Wholesale Pricing Tiers',
    description: 'Volume-based price breaks (e.g., 100+, 1,000+, 5,000+ units) for instant margin comparison.',
    portalAction: 'buy',
  },
  {
    title: 'Request for Quotation (RFQ)',
    description: 'Submit exact specifications once and receive competing quotations from global suppliers.',
    portalAction: 'rfq',
  },
  {
    title: 'Buyer-to-Supplier Messaging',
    description: 'Direct negotiation desk for specs, branding, packaging, pricing, and delivery schedules.',
    portalAction: 'messages',
  },
  {
    title: 'Sample Order Requests',
    description: 'Order small quality-check samples before committing to large manufacturing runs.',
    portalAction: 'sample-order',
  },
  {
    title: 'Trade Enquiries',
    description: 'Structured B2B lead routing linking international buyers with verified export desks.',
    portalAction: 'trade-enquiry',
  },
  {
    title: 'Import & Export Opportunities',
    description: 'Bilateral sourcing requests, tenders, private-label contracts, and distribution offers.',
    portalAction: 'importer-exporter',
  },
  {
    title: 'Country-Wise Supplier Directories',
    description: 'Filter verified manufacturers and wholesalers across 100 countries and 1,000 business cities.',
    portalAction: 'supplier-directory',
  },
  {
    title: 'Business Verification',
    description: 'Company registration checks, certifications (ISO, CE, RoHS), and export compliance review.',
    portalAction: 'verification',
  },
  {
    title: 'International Sourcing Assistance',
    description: 'Dedicated WBC trade coordinators supporting inspections, negotiation, and shipping coordination.',
    portalAction: 'sourcing-assist',
  },
];

export const B2B_LED_EXAMPLE_STEPS: SourcingWorkflowStep[] = [
  {
    step: 1,
    title: 'Search for LED Lights',
    detail: 'The buyer in Pakistan searches "LED Flood / Panel Lights 1,000 pcs" across Electronics & Construction categories.',
    badge: 'Discovery',
  },
  {
    step: 2,
    title: 'Compare Manufacturers',
    detail: 'Shortlist verified factories in China (Shenzhen, Zhongshan, Ningbo) by capacity, lead time, and export history.',
    badge: 'Comparison',
  },
  {
    step: 3,
    title: 'Check Wholesale Prices',
    detail: 'Review tiered FOB/EXW pricing (e.g., 100–499 units, 500–999 units, and 1,000+ bulk discount tier).',
    badge: 'Pricing',
  },
  {
    step: 4,
    title: 'Review MOQ & Certifications',
    detail: 'Verify MOQ eligibility and international quality certifications such as CE, RoHS, ISO 9001, and warranty terms.',
    badge: 'Compliance',
  },
  {
    step: 5,
    title: 'Submit RFQ',
    detail: 'Send a single Request for Quotation specifying wattage, voltage, custom logo, packaging, and destination port (Karachi/Lahore).',
    badge: 'RFQ',
  },
  {
    step: 6,
    title: 'Receive Supplier Quotations',
    detail: 'Compare multiple formal quotations covering unit cost, sample fee, production time, and Incoterms.',
    badge: 'Quotes',
  },
  {
    step: 7,
    title: 'Negotiate Through Messaging',
    detail: 'Use buyer-to-supplier messaging to finalize pricing, request a sample, and confirm carton markings.',
    badge: 'Negotiation',
  },
  {
    step: 8,
    title: 'Confirm Purchase Order',
    detail: 'Lock final specifications, quantities (1,000 LED lights), inspection terms, and delivery schedule on the PO.',
    badge: 'PO Confirmed',
  },
  {
    step: 9,
    title: 'Arrange Payment & Shipping',
    detail: 'Coordinate verified trade payment terms and sea/air freight booking to Pakistan via portal logistics partners.',
    badge: 'Logistics',
  },
  {
    step: 10,
    title: 'Track the Order',
    detail: 'Follow production milestones, quality inspection reports, dispatch bill of lading, and final arrival updates.',
    badge: 'Tracking',
  },
];

export const B2C_RETAIL_FEATURES: MarketplaceFeatureItem[] = [
  {
    title: 'Attractive Product Cards',
    description: 'Clean photo-first cards displaying price, savings, star rating, and instant action buttons.',
    portalAction: 'shop',
  },
  {
    title: 'Daily Deals',
    description: 'Curated everyday discounts sourced directly from verified global brands and factories.',
    portalAction: 'daily-deals',
  },
  {
    title: 'Flash Sales',
    description: 'Time-limited price drops across electronics, fashion, beauty, and home essentials.',
    portalAction: 'flash-sales',
  },
  {
    title: 'Discount Offers',
    description: 'Bundle savings, seasonal promotions, and exclusive 5%–20% WBC Member privileges.',
    portalAction: 'discounts',
  },
  {
    title: 'Shopping Cart',
    description: 'Fast multi-seller cart with quantity controls, subtotal calculation, and coupon preview.',
    portalAction: 'cart',
  },
  {
    title: 'Wishlist',
    description: 'Save favorite gadgets, clothing, cosmetics, and heritage collectibles to revisit anytime.',
    portalAction: 'wishlist',
  },
  {
    title: 'Customer Reviews',
    description: 'Verified buyer ratings, feedback highlights, and product satisfaction scores.',
    portalAction: 'reviews',
  },
  {
    title: 'Product Recommendations',
    description: 'Personalized picks matched to browsing category, region, and popular trends.',
    portalAction: 'recommended',
  },
  {
    title: 'Related Products',
    description: 'Side-by-side complementary items and accessories to help shoppers complete orders.',
    portalAction: 'shop',
  },
  {
    title: 'Coupon Codes',
    description: 'Redeem promotional and member codes at checkout for extra instant savings.',
    portalAction: 'coupons',
  },
  {
    title: 'Order Tracking',
    description: 'Real-time parcel visibility from warehouse dispatch through international delivery.',
    portalAction: 'order-tracking',
  },
  {
    title: 'Returns & Refund Requests',
    description: 'Clear buyer protection workflow for damaged items, exchanges, and refund claims.',
    portalAction: 'returns',
  },
  {
    title: 'Mobile-First Shopping',
    description: 'Thumb-friendly browsing, responsive product grids, and smooth checkout on any device.',
    portalAction: 'shop',
  },
  {
    title: 'Multi-Language & Multi-Currency',
    description: 'Global shopping tailored with instant currency switching and site-wide translation.',
    portalAction: 'shop',
  },
];

export const CORE_MARKETPLACE_CATEGORIES: CoreMarketplaceCategory[] = [
  {
    id: 'electronics',
    category: 'Electronics',
    products: 'Mobiles, laptops, gadgets',
    sampleCatNum: '12',
    image: catImg('12'),
    b2bMoq: '10–500 units',
  },
  {
    id: 'fashion',
    category: 'Fashion',
    products: 'Clothing, shoes, accessories',
    sampleCatNum: '04',
    image: catImg('04'),
    b2bMoq: '50–1,000 pcs',
  },
  {
    id: 'beauty',
    category: 'Beauty',
    products: 'Cosmetics, skincare',
    sampleCatNum: '03',
    image: catImg('03'),
    b2bMoq: '100–2,000 pcs',
  },
  {
    id: 'home-kitchen',
    category: 'Home & Kitchen',
    products: 'Appliances, furniture',
    sampleCatNum: '05',
    image: catImg('05'),
    b2bMoq: '20–500 sets',
  },
  {
    id: 'machinery',
    category: 'Machinery',
    products: 'Industrial equipment',
    sampleCatNum: '09',
    image: catImg('09'),
    b2bMoq: '1–10 units',
  },
  {
    id: 'agriculture',
    category: 'Agriculture',
    products: 'Seeds, tools, food products',
    sampleCatNum: '19',
    image: catImg('19'),
    b2bMoq: '500 kg / 1 pallet',
  },
  {
    id: 'automotive',
    category: 'Automotive',
    products: 'Vehicle accessories',
    sampleCatNum: '13',
    image: catImg('13'),
    b2bMoq: '50–500 pcs',
  },
  {
    id: 'sports',
    category: 'Sports',
    products: 'Fitness equipment',
    sampleCatNum: '07',
    image: catImg('07'),
    b2bMoq: '20–200 sets',
  },
  {
    id: 'toys',
    category: 'Toys',
    products: 'Toys and baby products',
    sampleCatNum: '08',
    image: catImg('08'),
    b2bMoq: '100–1,000 pcs',
  },
  {
    id: 'office',
    category: 'Office',
    products: 'Stationery and equipment',
    sampleCatNum: '42',
    image: catImg('42'),
    b2bMoq: '100–2,000 packs',
  },
  {
    id: 'construction',
    category: 'Construction',
    products: 'Building materials',
    sampleCatNum: '11',
    image: catImg('11'),
    b2bMoq: '1–5 containers',
  },
  {
    id: 'packaging',
    category: 'Packaging',
    products: 'Industrial packaging',
    sampleCatNum: '17',
    image: catImg('17'),
    b2bMoq: '1,000–50,000 pcs',
  },
];

export const MARKETPLACE_CURRENCIES: CurrencyConfig[] = [
  { code: 'USD', symbol: '$', rate: 1, label: 'USD ($)' },
  { code: 'EUR', symbol: '€', rate: 0.92, label: 'EUR (€)' },
  { code: 'GBP', symbol: '£', rate: 0.79, label: 'GBP (£)' },
  { code: 'PKR', symbol: 'Rs ', rate: 278, label: 'PKR (Rs)' },
  { code: 'AED', symbol: 'AED ', rate: 3.67, label: 'AED' },
];

export const B2C_SAMPLE_DEALS: B2cDealItem[] = [
  {
    id: 'deal-electronics',
    title: 'Smart Wireless Earbuds & Fast Charge Hub',
    category: 'Electronics',
    priceUsd: 24,
    originalUsd: 48,
    rating: 4.8,
    reviews: 342,
    tag: 'Flash Sale',
    image: catImg('12'),
    shippingNote: 'Ships worldwide · 5–12 days',
  },
  {
    id: 'deal-fashion',
    title: 'Premium Everyday Apparel & Travel Set',
    category: 'Fashion',
    priceUsd: 32,
    originalUsd: 59,
    rating: 4.7,
    reviews: 218,
    tag: 'Daily Deal',
    image: catImg('04'),
    shippingNote: 'Free returns within 14 days',
  },
  {
    id: 'deal-beauty',
    title: 'Botanical Skincare & Glow Essentials Kit',
    category: 'Beauty',
    priceUsd: 19,
    originalUsd: 36,
    rating: 4.9,
    reviews: 504,
    tag: 'Best Seller',
    image: catImg('03'),
    shippingNote: 'Verified seller · Sealed pack',
  },
  {
    id: 'deal-home',
    title: 'Compact Modern Kitchen Appliance Bundle',
    category: 'Home & Kitchen',
    priceUsd: 46,
    originalUsd: 79,
    rating: 4.6,
    reviews: 189,
    tag: 'Top Rated',
    image: catImg('05'),
    shippingNote: 'Multi-plug adapter included',
  },
];
