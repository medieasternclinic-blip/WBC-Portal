import { signInWithPopup, type User } from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  updateDoc,
  where,
  type Timestamp,
} from 'firebase/firestore';
import { OperationType, auth, db, googleProvider, handleFirestoreError } from '../firebase';
import { GLOBAL_COUNTRIES } from './globalNetwork';

export const BUSINESS_DIRECTORY_COLLECTION = 'businessDirectory';

export type DirectoryBusinessStatus = 'pending' | 'approved' | 'rejected' | 'suspended';

export type DirectoryBusinessType =
  | 'B2B'
  | 'B2C'
  | 'B2B & B2C'
  | 'Service Provider'
  | 'Manufacturer'
  | 'Exporter'
  | 'Importer'
  | 'Investor'
  | 'University / Institute'
  | 'Real Estate';

export type DirectoryMembershipTier =
  | 'Standard Member'
  | 'Business Development Card'
  | 'CEO & Executive Member'
  | 'Presidential VIP Member';

export const DIRECTORY_BUSINESS_TYPES: DirectoryBusinessType[] = [
  'B2B',
  'B2C',
  'B2B & B2C',
  'Service Provider',
  'Manufacturer',
  'Exporter',
  'Importer',
  'Investor',
  'University / Institute',
  'Real Estate',
];

export const DIRECTORY_CATEGORIES: string[] = [
  'Import & Export',
  'Manufacturing & Industry',
  'Real Estate & Construction',
  'IT, Software & Digital',
  'Finance, Legal & Consulting',
  'Healthcare & Pharmaceuticals',
  'Education & Study Abroad',
  'Logistics, Shipping & Freight',
  'Agriculture & Food Products',
  'Textiles & Apparel',
  'Retail & Wholesale Trading',
  'Energy, Oil & Gas',
  'Tourism, Travel & Hospitality',
  'Media, Marketing & Events',
  'E-Commerce & Marketplace',
  'Professional Services',
];

export const DIRECTORY_MEMBERSHIP_TIERS: DirectoryMembershipTier[] = [
  'Standard Member',
  'Business Development Card',
  'CEO & Executive Member',
  'Presidential VIP Member',
];

export const DIRECTORY_FIELD_LIMITS = {
  companyNameMin: 2,
  companyNameMax: 140,
  categoryMin: 2,
  categoryMax: 80,
  countryMin: 2,
  countryMax: 80,
  cityMin: 2,
  cityMax: 80,
  addressMax: 240,
  taglineMax: 160,
  descriptionMin: 10,
  descriptionMax: 1600,
  productsServicesMax: 600,
  logoUrlMax: 500,
  websiteMax: 300,
  businessEmailMax: 140,
  businessPhoneMax: 40,
  whatsappMax: 40,
  establishedYearMax: 10,
  employeeSizeMax: 40,
  adminNoteMax: 500,
} as const;

export interface BusinessDirectoryEntry {
  id: string;
  ownerUid: string;
  companyName: string;
  category: string;
  businessType: DirectoryBusinessType;
  country: string;
  city: string;
  address: string;
  tagline: string;
  description: string;
  productsServices: string;
  logoUrl: string;
  website: string;
  businessEmail: string;
  businessPhone: string;
  whatsapp: string;
  establishedYear: string;
  employeeSize: string;
  membershipTier: DirectoryMembershipTier;
  status: DirectoryBusinessStatus;
  isVerified: boolean;
  isFeatured: boolean;
  portalVisible: boolean;
  adminNote: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface BusinessDirectoryProfileInput {
  companyName: string;
  category: string;
  businessType: DirectoryBusinessType;
  country: string;
  city: string;
  address: string;
  tagline: string;
  description: string;
  productsServices: string;
  logoUrl: string;
  website: string;
  businessEmail: string;
  businessPhone: string;
  whatsapp: string;
  establishedYear: string;
  employeeSize: string;
  portalVisible: boolean;
}

export interface BusinessDirectoryAdminUpdates extends Partial<BusinessDirectoryProfileInput> {
  status?: DirectoryBusinessStatus;
  isVerified?: boolean;
  isFeatured?: boolean;
  membershipTier?: DirectoryMembershipTier;
  adminNote?: string;
}

export function getCountryCodeForName(countryName: string): string {
  const match = GLOBAL_COUNTRIES.find(
    (c) => c.name.toLowerCase() === countryName.trim().toLowerCase(),
  );
  return match?.code ?? '';
}

function isSafeHttpUrlOrEmpty(url: string, maxLen: number): boolean {
  const trimmed = url.trim();
  if (!trimmed) return true;
  return /^https?:\/\/.+/.test(trimmed) && trimmed.length <= maxLen;
}

function normalizeProfileInput(input: BusinessDirectoryProfileInput) {
  const companyName = input.companyName.trim().slice(0, DIRECTORY_FIELD_LIMITS.companyNameMax);
  const category = input.category.trim().slice(0, DIRECTORY_FIELD_LIMITS.categoryMax);
  const country = input.country.trim().slice(0, DIRECTORY_FIELD_LIMITS.countryMax);
  const city = input.city.trim().slice(0, DIRECTORY_FIELD_LIMITS.cityMax);
  const address = input.address.trim().slice(0, DIRECTORY_FIELD_LIMITS.addressMax);
  const tagline = input.tagline.trim().slice(0, DIRECTORY_FIELD_LIMITS.taglineMax);
  const description = input.description.trim().slice(0, DIRECTORY_FIELD_LIMITS.descriptionMax);
  const productsServices = input.productsServices
    .trim()
    .slice(0, DIRECTORY_FIELD_LIMITS.productsServicesMax);
  const logoUrl = input.logoUrl.trim().slice(0, DIRECTORY_FIELD_LIMITS.logoUrlMax);
  const website = input.website.trim().slice(0, DIRECTORY_FIELD_LIMITS.websiteMax);
  const businessEmail = input.businessEmail
    .trim()
    .slice(0, DIRECTORY_FIELD_LIMITS.businessEmailMax);
  const businessPhone = input.businessPhone
    .trim()
    .slice(0, DIRECTORY_FIELD_LIMITS.businessPhoneMax);
  const whatsapp = input.whatsapp.trim().slice(0, DIRECTORY_FIELD_LIMITS.whatsappMax);
  const establishedYear = input.establishedYear
    .trim()
    .slice(0, DIRECTORY_FIELD_LIMITS.establishedYearMax);
  const employeeSize = input.employeeSize.trim().slice(0, DIRECTORY_FIELD_LIMITS.employeeSizeMax);

  if (companyName.length < DIRECTORY_FIELD_LIMITS.companyNameMin) {
    throw new Error('Please enter your company name (at least 2 characters).');
  }
  if (category.length < DIRECTORY_FIELD_LIMITS.categoryMin) {
    throw new Error('Please select a business category.');
  }
  if (!DIRECTORY_BUSINESS_TYPES.includes(input.businessType)) {
    throw new Error('Please select a valid business type.');
  }
  if (country.length < DIRECTORY_FIELD_LIMITS.countryMin) {
    throw new Error('Please select a country.');
  }
  if (city.length < DIRECTORY_FIELD_LIMITS.cityMin) {
    throw new Error('Please enter a city (at least 2 characters).');
  }
  if (description.length < DIRECTORY_FIELD_LIMITS.descriptionMin) {
    throw new Error('Please enter a company description (at least 10 characters).');
  }
  if (!isSafeHttpUrlOrEmpty(logoUrl, DIRECTORY_FIELD_LIMITS.logoUrlMax)) {
    throw new Error('Logo URL must start with https:// or http:// (or leave blank).');
  }
  if (!isSafeHttpUrlOrEmpty(website, DIRECTORY_FIELD_LIMITS.websiteMax)) {
    throw new Error('Website URL must start with https:// or http:// (or leave blank).');
  }

  return {
    companyName,
    category,
    businessType: input.businessType,
    country,
    city,
    address,
    tagline,
    description,
    productsServices,
    logoUrl,
    website,
    businessEmail,
    businessPhone,
    whatsapp,
    establishedYear,
    employeeSize,
    portalVisible: Boolean(input.portalVisible),
  };
}

function mapDoc(id: string, data: Record<string, unknown>): BusinessDirectoryEntry {
  return {
    id,
    ownerUid: String(data.ownerUid ?? ''),
    companyName: String(data.companyName ?? ''),
    category: String(data.category ?? ''),
    businessType: (data.businessType as DirectoryBusinessType) ?? 'B2B',
    country: String(data.country ?? ''),
    city: String(data.city ?? ''),
    address: String(data.address ?? ''),
    tagline: String(data.tagline ?? ''),
    description: String(data.description ?? ''),
    productsServices: String(data.productsServices ?? ''),
    logoUrl: String(data.logoUrl ?? ''),
    website: String(data.website ?? ''),
    businessEmail: String(data.businessEmail ?? ''),
    businessPhone: String(data.businessPhone ?? ''),
    whatsapp: String(data.whatsapp ?? ''),
    establishedYear: String(data.establishedYear ?? ''),
    employeeSize: String(data.employeeSize ?? ''),
    membershipTier: (data.membershipTier as DirectoryMembershipTier) ?? 'Standard Member',
    status: (data.status as DirectoryBusinessStatus) ?? 'pending',
    isVerified: Boolean(data.isVerified),
    isFeatured: Boolean(data.isFeatured),
    portalVisible: data.portalVisible !== false,
    adminNote: String(data.adminNote ?? ''),
    createdAt: (data.createdAt as Timestamp | null) ?? null,
    updatedAt: (data.updatedAt as Timestamp | null) ?? null,
  };
}

function sortBusinesses(rows: BusinessDirectoryEntry[]): BusinessDirectoryEntry[] {
  return [...rows].sort((a, b) => {
    if (a.isFeatured !== b.isFeatured) return a.isFeatured ? -1 : 1;
    if (a.isVerified !== b.isVerified) return a.isVerified ? -1 : 1;
    const tA = a.createdAt?.toMillis?.() ?? 0;
    const tB = b.createdAt?.toMillis?.() ?? 0;
    return tB - tA;
  });
}

export async function signInWithWbcLogin(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

/**
 * Public read: approved businesses only (bounded query).
 * Used for Search Directory, live company/country counters, and filtering Featured companies for the homepage.
 */
export async function listApprovedDirectoryBusinesses(): Promise<BusinessDirectoryEntry[]> {
  try {
    const q = query(
      collection(db, BUSINESS_DIRECTORY_COLLECTION),
      where('status', '==', 'approved'),
      limit(150),
    );
    const snap = await getDocs(q);
    return sortBusinesses(snap.docs.map((d) => mapDoc(d.id, d.data() as Record<string, unknown>)));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, BUSINESS_DIRECTORY_COLLECTION);
    throw err;
  }
}

/**
 * Member self-service read: returns only businesses owned by the signed-in WBC Login UID.
 */
export async function listMyDirectoryBusinesses(
  ownerUid: string,
): Promise<BusinessDirectoryEntry[]> {
  if (!ownerUid) return [];
  try {
    const q = query(
      collection(db, BUSINESS_DIRECTORY_COLLECTION),
      where('ownerUid', '==', ownerUid),
      limit(25),
    );
    const snap = await getDocs(q);
    return sortBusinesses(snap.docs.map((d) => mapDoc(d.id, d.data() as Record<string, unknown>)));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, BUSINESS_DIRECTORY_COLLECTION);
    throw err;
  }
}

/**
 * Admin read: all directory submissions across every status (pending/approved/rejected/suspended).
 */
export async function listAllDirectoryBusinessesForAdmin(): Promise<BusinessDirectoryEntry[]> {
  try {
    const q = query(collection(db, BUSINESS_DIRECTORY_COLLECTION), limit(250));
    const snap = await getDocs(q);
    const rows = snap.docs.map((d) => mapDoc(d.id, d.data() as Record<string, unknown>));
    return rows.sort((a, b) => {
      const rank = (s: DirectoryBusinessStatus) =>
        s === 'pending' ? 0 : s === 'approved' ? 1 : s === 'rejected' ? 2 : 3;
      const diff = rank(a.status) - rank(b.status);
      if (diff !== 0) return diff;
      const tA = a.createdAt?.toMillis?.() ?? 0;
      const tB = b.createdAt?.toMillis?.() ?? 0;
      return tB - tA;
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, BUSINESS_DIRECTORY_COLLECTION);
    throw err;
  }
}

/**
 * Member registration: registers a company ONCE in the shared Firebase DB under the member's WBC Login UID.
 * Always defaults to pending / unverified / unfeatured until approved in the Admin Panel.
 */
export async function submitDirectoryBusiness(
  input: BusinessDirectoryProfileInput,
  options?: {
    asAdmin?: boolean;
    status?: DirectoryBusinessStatus;
    isVerified?: boolean;
    isFeatured?: boolean;
    membershipTier?: DirectoryMembershipTier;
  },
): Promise<string> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Please sign in with your WBC Login (Google) to register your business.');
  }
  const normalized = normalizeProfileInput(input);
  const asAdmin = Boolean(options?.asAdmin);

  try {
    const ref = await addDoc(collection(db, BUSINESS_DIRECTORY_COLLECTION), {
      ownerUid: user.uid,
      ...normalized,
      membershipTier: asAdmin ? (options?.membershipTier ?? 'Standard Member') : 'Standard Member',
      status: asAdmin ? (options?.status ?? 'approved') : 'pending',
      isVerified: asAdmin ? Boolean(options?.isVerified) : false,
      isFeatured: asAdmin ? Boolean(options?.isFeatured) : false,
      adminNote: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, BUSINESS_DIRECTORY_COLLECTION);
    throw err;
  }
}

/**
 * Owner self-service profile update: edits only non-privileged profile fields.
 * Rules strictly block changing status, isVerified, isFeatured, membershipTier, ownerUid, or adminNote.
 */
export async function updateOwnDirectoryBusiness(
  id: string,
  input: BusinessDirectoryProfileInput,
): Promise<void> {
  const normalized = normalizeProfileInput(input);
  try {
    await updateDoc(doc(db, BUSINESS_DIRECTORY_COLLECTION, id), {
      ...normalized,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `${BUSINESS_DIRECTORY_COLLECTION}/${id}`);
    throw err;
  }
}

/**
 * Admin moderation & update: approve/reject/suspend, verify, feature, assign membership tier, edit note or details.
 */
export async function adminUpdateDirectoryBusiness(
  id: string,
  updates: BusinessDirectoryAdminUpdates,
): Promise<void> {
  const safeUpdates: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };

  if (updates.companyName !== undefined) {
    safeUpdates.companyName = updates.companyName.trim().slice(0, DIRECTORY_FIELD_LIMITS.companyNameMax);
  }
  if (updates.category !== undefined) {
    safeUpdates.category = updates.category.trim().slice(0, DIRECTORY_FIELD_LIMITS.categoryMax);
  }
  if (updates.businessType !== undefined) safeUpdates.businessType = updates.businessType;
  if (updates.country !== undefined) {
    safeUpdates.country = updates.country.trim().slice(0, DIRECTORY_FIELD_LIMITS.countryMax);
  }
  if (updates.city !== undefined) {
    safeUpdates.city = updates.city.trim().slice(0, DIRECTORY_FIELD_LIMITS.cityMax);
  }
  if (updates.address !== undefined) {
    safeUpdates.address = updates.address.trim().slice(0, DIRECTORY_FIELD_LIMITS.addressMax);
  }
  if (updates.tagline !== undefined) {
    safeUpdates.tagline = updates.tagline.trim().slice(0, DIRECTORY_FIELD_LIMITS.taglineMax);
  }
  if (updates.description !== undefined) {
    safeUpdates.description = updates.description.trim().slice(0, DIRECTORY_FIELD_LIMITS.descriptionMax);
  }
  if (updates.productsServices !== undefined) {
    safeUpdates.productsServices = updates.productsServices
      .trim()
      .slice(0, DIRECTORY_FIELD_LIMITS.productsServicesMax);
  }
  if (updates.logoUrl !== undefined) {
    safeUpdates.logoUrl = updates.logoUrl.trim().slice(0, DIRECTORY_FIELD_LIMITS.logoUrlMax);
  }
  if (updates.website !== undefined) {
    safeUpdates.website = updates.website.trim().slice(0, DIRECTORY_FIELD_LIMITS.websiteMax);
  }
  if (updates.businessEmail !== undefined) {
    safeUpdates.businessEmail = updates.businessEmail
      .trim()
      .slice(0, DIRECTORY_FIELD_LIMITS.businessEmailMax);
  }
  if (updates.businessPhone !== undefined) {
    safeUpdates.businessPhone = updates.businessPhone
      .trim()
      .slice(0, DIRECTORY_FIELD_LIMITS.businessPhoneMax);
  }
  if (updates.whatsapp !== undefined) {
    safeUpdates.whatsapp = updates.whatsapp.trim().slice(0, DIRECTORY_FIELD_LIMITS.whatsappMax);
  }
  if (updates.establishedYear !== undefined) {
    safeUpdates.establishedYear = updates.establishedYear
      .trim()
      .slice(0, DIRECTORY_FIELD_LIMITS.establishedYearMax);
  }
  if (updates.employeeSize !== undefined) {
    safeUpdates.employeeSize = updates.employeeSize
      .trim()
      .slice(0, DIRECTORY_FIELD_LIMITS.employeeSizeMax);
  }
  if (updates.portalVisible !== undefined) safeUpdates.portalVisible = Boolean(updates.portalVisible);
  if (updates.membershipTier !== undefined) safeUpdates.membershipTier = updates.membershipTier;
  if (updates.status !== undefined) safeUpdates.status = updates.status;
  if (updates.isVerified !== undefined) safeUpdates.isVerified = Boolean(updates.isVerified);
  if (updates.isFeatured !== undefined) safeUpdates.isFeatured = Boolean(updates.isFeatured);
  if (updates.adminNote !== undefined) {
    safeUpdates.adminNote = updates.adminNote.trim().slice(0, DIRECTORY_FIELD_LIMITS.adminNoteMax);
  }

  try {
    await updateDoc(doc(db, BUSINESS_DIRECTORY_COLLECTION, id), safeUpdates);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `${BUSINESS_DIRECTORY_COLLECTION}/${id}`);
    throw err;
  }
}

export async function adminDeleteDirectoryBusiness(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, BUSINESS_DIRECTORY_COLLECTION, id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `${BUSINESS_DIRECTORY_COLLECTION}/${id}`);
    throw err;
  }
}

export function computeDirectoryStats(entries: BusinessDirectoryEntry[]) {
  const approved = entries.filter((e) => e.status === 'approved');
  const countrySet = new Set(approved.map((e) => e.country.trim().toLowerCase()).filter(Boolean));
  const citySet = new Set(
    approved.map((e) => `${e.country.trim().toLowerCase()}::${e.city.trim().toLowerCase()}`).filter(Boolean),
  );
  return {
    approvedCount: approved.length,
    featuredCount: approved.filter((e) => e.isFeatured).length,
    verifiedCount: approved.filter((e) => e.isVerified).length,
    countriesCount: countrySet.size,
    citiesCount: citySet.size,
  };
}
