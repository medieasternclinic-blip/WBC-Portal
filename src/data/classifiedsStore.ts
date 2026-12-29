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
import { OperationType, db, handleFirestoreError } from '../firebase';

export const CLASSIFIEDS_COLLECTION = 'classifiedListings';

export type ClassifiedListingType =
  | 'property-sale'
  | 'house'
  | 'shop'
  | 'plot'
  | 'rent'
  | 'free-service';

export type ClassifiedPurpose = 'sale' | 'rent' | 'service';
export type ClassifiedCurrency = 'PKR' | 'USD' | 'AED' | 'GBP' | 'EUR';
export type ClassifiedStatus = 'pending' | 'approved' | 'rejected';

export interface ClassifiedListing {
  id: string;
  title: string;
  listingType: ClassifiedListingType;
  purpose: ClassifiedPurpose;
  country: string;
  city: string;
  area: string;
  sizeLabel: string;
  price: number;
  currency: ClassifiedCurrency;
  isFree: boolean;
  description: string;
  contactName: string;
  contactPhone: string;
  whatsapp: string;
  imageUrl: string;
  status: ClassifiedStatus;
  isFeatured: boolean;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface ClassifiedListingInput {
  title: string;
  listingType: ClassifiedListingType;
  purpose: ClassifiedPurpose;
  country: string;
  city: string;
  area: string;
  sizeLabel: string;
  price: number;
  currency: ClassifiedCurrency;
  isFree: boolean;
  description: string;
  contactName: string;
  contactPhone: string;
  whatsapp: string;
  imageUrl: string;
  status?: ClassifiedStatus;
  isFeatured?: boolean;
}

export const LISTING_TYPE_OPTIONS: {
  value: ClassifiedListingType;
  label: string;
  defaultPurpose: ClassifiedPurpose;
  freeByDefault: boolean;
}[] = [
  { value: 'house', label: 'House for Sale', defaultPurpose: 'sale', freeByDefault: false },
  { value: 'property-sale', label: 'Real Estate / Property', defaultPurpose: 'sale', freeByDefault: false },
  { value: 'shop', label: 'Commercial Shop / Office', defaultPurpose: 'sale', freeByDefault: false },
  { value: 'plot', label: 'Plot / Land', defaultPurpose: 'sale', freeByDefault: false },
  { value: 'rent', label: 'Rent (House / Shop / Office) — FREE', defaultPurpose: 'rent', freeByDefault: true },
  { value: 'free-service', label: 'Free Service (OLX-Style) — FREE', defaultPurpose: 'service', freeByDefault: true },
];

export const CURRENCY_OPTIONS: ClassifiedCurrency[] = ['PKR', 'USD', 'AED', 'GBP', 'EUR'];

export function getListingTypeLabel(type: ClassifiedListingType): string {
  return LISTING_TYPE_OPTIONS.find((opt) => opt.value === type)?.label ?? type;
}

function isSafeHttpUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return true;
  return /^https?:\/\/.+/.test(trimmed) && trimmed.length <= 1000;
}

function normalizeInput(
  input: ClassifiedListingInput,
  forcePending: boolean,
) {
  const title = input.title.trim().slice(0, 140);
  const country = input.country.trim().slice(0, 80);
  const city = input.city.trim().slice(0, 80);
  const area = input.area.trim().slice(0, 120);
  const sizeLabel = input.sizeLabel.trim().slice(0, 60);
  const description = input.description.trim().slice(0, 1200);
  const contactName = input.contactName.trim().slice(0, 100);
  const contactPhone = input.contactPhone.trim().slice(0, 40);
  const whatsapp = input.whatsapp.trim().slice(0, 40);
  const imageUrl = input.imageUrl.trim().slice(0, 1000);
  const priceNum = Number.isFinite(input.price) ? Math.max(0, Math.min(100000000000, input.price)) : 0;

  if (title.length < 2) throw new Error('Please enter a listing title (minimum 2 characters).');
  if (country.length < 2) throw new Error('Please enter a country.');
  if (city.length < 2) throw new Error('Please enter a city.');
  if (description.length < 5) throw new Error('Please enter a brief description (minimum 5 characters).');
  if (contactName.length < 2) throw new Error('Please enter a contact name.');
  if (contactPhone.length < 5) throw new Error('Please enter a valid contact phone number.');
  if (!isSafeHttpUrl(imageUrl)) throw new Error('Image URL must start with https:// or http:// (or leave blank).');

  const isFree =
    input.listingType === 'rent' || input.listingType === 'free-service'
      ? true
      : Boolean(input.isFree);

  return {
    title,
    listingType: input.listingType,
    purpose: input.purpose,
    country,
    city,
    area,
    sizeLabel,
    price: priceNum,
    currency: input.currency,
    isFree,
    description,
    contactName,
    contactPhone,
    whatsapp,
    imageUrl,
    status: forcePending ? 'pending' : (input.status ?? 'approved'),
    isFeatured: forcePending ? false : Boolean(input.isFeatured),
  };
}

function mapDoc(id: string, data: Record<string, unknown>): ClassifiedListing {
  return {
    id,
    title: String(data.title ?? ''),
    listingType: (data.listingType as ClassifiedListingType) ?? 'property-sale',
    purpose: (data.purpose as ClassifiedPurpose) ?? 'sale',
    country: String(data.country ?? ''),
    city: String(data.city ?? ''),
    area: String(data.area ?? ''),
    sizeLabel: String(data.sizeLabel ?? ''),
    price: typeof data.price === 'number' ? data.price : 0,
    currency: (data.currency as ClassifiedCurrency) ?? 'PKR',
    isFree: Boolean(data.isFree),
    description: String(data.description ?? ''),
    contactName: String(data.contactName ?? ''),
    contactPhone: String(data.contactPhone ?? ''),
    whatsapp: String(data.whatsapp ?? ''),
    imageUrl: String(data.imageUrl ?? ''),
    status: (data.status as ClassifiedStatus) ?? 'pending',
    isFeatured: Boolean(data.isFeatured),
    createdAt: (data.createdAt as Timestamp | null) ?? null,
    updatedAt: (data.updatedAt as Timestamp | null) ?? null,
  };
}

export async function listApprovedClassifieds(): Promise<ClassifiedListing[]> {
  try {
    const q = query(
      collection(db, CLASSIFIEDS_COLLECTION),
      where('status', '==', 'approved'),
      limit(120),
    );
    const snap = await getDocs(q);
    const rows = snap.docs.map((d) => mapDoc(d.id, d.data() as Record<string, unknown>));
    return rows.sort((a, b) => {
      if (a.isFeatured !== b.isFeatured) return a.isFeatured ? -1 : 1;
      const tA = a.createdAt?.toMillis?.() ?? 0;
      const tB = b.createdAt?.toMillis?.() ?? 0;
      return tB - tA;
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, CLASSIFIEDS_COLLECTION);
    throw err;
  }
}

export async function listAllClassifiedsForAdmin(): Promise<ClassifiedListing[]> {
  try {
    const q = query(collection(db, CLASSIFIEDS_COLLECTION), limit(200));
    const snap = await getDocs(q);
    const rows = snap.docs.map((d) => mapDoc(d.id, d.data() as Record<string, unknown>));
    return rows.sort((a, b) => {
      const tA = a.createdAt?.toMillis?.() ?? 0;
      const tB = b.createdAt?.toMillis?.() ?? 0;
      return tB - tA;
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, CLASSIFIEDS_COLLECTION);
    throw err;
  }
}

export async function createClassifiedListing(
  input: ClassifiedListingInput,
  options?: { asAdmin?: boolean },
): Promise<string> {
  const payload = normalizeInput(input, !options?.asAdmin);
  try {
    const ref = await addDoc(collection(db, CLASSIFIEDS_COLLECTION), {
      ...payload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, CLASSIFIEDS_COLLECTION);
    throw err;
  }
}

export async function updateClassifiedListingAdmin(
  id: string,
  updates: Partial<{
    status: ClassifiedStatus;
    isFeatured: boolean;
    title: string;
    price: number;
    currency: ClassifiedCurrency;
    isFree: boolean;
    city: string;
    country: string;
    area: string;
    sizeLabel: string;
    description: string;
    contactName: string;
    contactPhone: string;
    whatsapp: string;
    imageUrl: string;
    listingType: ClassifiedListingType;
    purpose: ClassifiedPurpose;
  }>,
): Promise<void> {
  try {
    await updateDoc(doc(db, CLASSIFIEDS_COLLECTION, id), {
      ...updates,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `${CLASSIFIEDS_COLLECTION}/${id}`);
    throw err;
  }
}

export async function deleteClassifiedListingAdmin(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, CLASSIFIEDS_COLLECTION, id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `${CLASSIFIEDS_COLLECTION}/${id}`);
    throw err;
  }
}
