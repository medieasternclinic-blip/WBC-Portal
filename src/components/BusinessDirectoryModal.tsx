import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { onAuthStateChanged, signOut, type User } from 'firebase/auth';
import {
  ArrowLeft,
  ArrowUpRight,
  BadgeCheck,
  Building2,
  CheckCircle2,
  Clock,
  Globe2,
  Lock,
  LogOut,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Plus,
  Search,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import { auth } from '../firebase';
import { GLOBAL_COUNTRIES } from '../data/globalNetwork';
import { portalLink } from '../data/wbcData';
import {
  DIRECTORY_BUSINESS_TYPES,
  DIRECTORY_CATEGORIES,
  listMyDirectoryBusinesses,
  signInWithWbcLogin,
  submitDirectoryBusiness,
  updateOwnDirectoryBusiness,
  type BusinessDirectoryEntry,
  type BusinessDirectoryProfileInput,
  type DirectoryBusinessType,
} from '../data/businessDirectoryStore';

interface BusinessDirectoryModalProps {
  isOpen: boolean;
  initialTab: 'search' | 'register';
  initialSelected?: BusinessDirectoryEntry | null;
  approvedBusinesses: BusinessDirectoryEntry[];
  loadingApproved: boolean;
  onClose: () => void;
  onDirectoryChanged: () => void;
}

const EMPTY_FORM: BusinessDirectoryProfileInput = {
  companyName: '',
  category: DIRECTORY_CATEGORIES[0],
  businessType: 'B2B & B2C',
  country: 'Pakistan',
  city: '',
  address: '',
  tagline: '',
  description: '',
  productsServices: '',
  logoUrl: '',
  website: '',
  businessEmail: '',
  businessPhone: '',
  whatsapp: '',
  establishedYear: '',
  employeeSize: '',
  portalVisible: true,
};

function companyInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'WB';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function statusBadgeClass(status: BusinessDirectoryEntry['status']): string {
  if (status === 'approved') return 'bg-emerald-100 text-emerald-800';
  if (status === 'rejected') return 'bg-red-100 text-red-800';
  if (status === 'suspended') return 'bg-slate-200 text-slate-700';
  return 'bg-amber-100 text-amber-900';
}

export function BusinessDirectoryModal({
  isOpen,
  initialTab,
  initialSelected = null,
  approvedBusinesses,
  loadingApproved,
  onClose,
  onDirectoryChanged,
}: BusinessDirectoryModalProps) {
  const [tab, setTab] = useState<'search' | 'register'>(initialTab);
  const [selected, setSelected] = useState<BusinessDirectoryEntry | null>(initialSelected);

  // Search filters
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCountry, setFilterCountry] = useState('All');
  const [filterCategory, setFilterCategory] = useState('All');
  const [verifiedOnly, setVerifiedOnly] = useState(false);

  // Auth & member businesses
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [myBusinesses, setMyBusinesses] = useState<BusinessDirectoryEntry[]>([]);
  const [loadingMine, setLoadingMine] = useState(false);

  // Form state (create or edit own)
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<BusinessDirectoryProfileInput>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setTab(initialTab);
    setSelected(initialSelected ?? null);
    setFormError('');
    setFormSuccess('');
  }, [isOpen, initialTab, initialSelected]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (next) => {
      setUser(next);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const loadMine = async (uid: string) => {
    setLoadingMine(true);
    try {
      const rows = await listMyDirectoryBusinesses(uid);
      setMyBusinesses(rows);
      if (rows.length === 0) {
        setShowForm(true);
      }
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to load your registered businesses.');
    } finally {
      setLoadingMine(false);
    }
  };

  useEffect(() => {
    if (!isOpen || !authReady || !user) {
      setMyBusinesses([]);
      return;
    }
    loadMine(user.uid);
  }, [isOpen, authReady, user]);

  const availableCountries = useMemo(() => {
    const set = new Set<string>();
    approvedBusinesses.forEach((b) => {
      if (b.country.trim()) set.add(b.country.trim());
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [approvedBusinesses]);

  const filteredBusinesses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return approvedBusinesses.filter((b) => {
      if (filterCountry !== 'All' && b.country.toLowerCase() !== filterCountry.toLowerCase()) {
        return false;
      }
      if (filterCategory !== 'All' && b.category.toLowerCase() !== filterCategory.toLowerCase()) {
        return false;
      }
      if (verifiedOnly && !b.isVerified) return false;
      if (!q) return true;
      return (
        b.companyName.toLowerCase().includes(q) ||
        b.category.toLowerCase().includes(q) ||
        b.businessType.toLowerCase().includes(q) ||
        b.country.toLowerCase().includes(q) ||
        b.city.toLowerCase().includes(q) ||
        b.tagline.toLowerCase().includes(q) ||
        b.productsServices.toLowerCase().includes(q) ||
        b.description.toLowerCase().includes(q)
      );
    });
  }, [approvedBusinesses, searchQuery, filterCountry, filterCategory, verifiedOnly]);

  if (!isOpen) return null;

  const handleSignIn = async () => {
    setAuthLoading(true);
    setFormError('');
    try {
      await signInWithWbcLogin();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to sign in with Google.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setEditingId(null);
    setForm(EMPTY_FORM);
    setShowForm(false);
    setFormSuccess('');
    setFormError('');
  };

  const startNewRegistration = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      businessEmail: user?.email ?? '',
    });
    setShowForm(true);
    setFormError('');
    setFormSuccess('');
  };

  const startEditBusiness = (entry: BusinessDirectoryEntry) => {
    setEditingId(entry.id);
    setForm({
      companyName: entry.companyName,
      category: entry.category,
      businessType: entry.businessType,
      country: entry.country,
      city: entry.city,
      address: entry.address,
      tagline: entry.tagline,
      description: entry.description,
      productsServices: entry.productsServices,
      logoUrl: entry.logoUrl,
      website: entry.website,
      businessEmail: entry.businessEmail,
      businessPhone: entry.businessPhone,
      whatsapp: entry.whatsapp,
      establishedYear: entry.establishedYear,
      employeeSize: entry.employeeSize,
      portalVisible: entry.portalVisible,
    });
    setShowForm(true);
    setFormError('');
    setFormSuccess('');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFormError('');
    setFormSuccess('');
    try {
      if (editingId) {
        await updateOwnDirectoryBusiness(editingId, form);
        setFormSuccess(
          'Your company profile has been updated in the shared WBC database across both websites.',
        );
      } else {
        await submitDirectoryBusiness(form);
        setFormSuccess(
          'Company registered successfully! It is now Pending Admin Approval. Once approved, it will appear on both www.wbcintl.com and www.wbcportal.com.',
        );
      }
      setEditingId(null);
      setForm(EMPTY_FORM);
      setShowForm(false);
      if (user) {
        await loadMine(user.uid);
      }
      onDirectoryChanged();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to save business profile.');
    } finally {
      setSaving(false);
    }
  };

  const directoryPortalUrl = portalLink('directory');

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Global Business Directory"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-5xl max-h-[92vh] bg-white text-[#0a1b34] rounded-xl shadow-2xl border border-[#c59b38]/40 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-[#050f1e] text-white px-5 sm:px-6 py-4 flex items-center justify-between gap-4 border-b border-[#c59b38]/30 shrink-0">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold text-[#ebd189] tracking-wide">
              Shared Firebase Database · One WBC Login Across Both Websites
            </p>
            <h2 className="text-lg sm:text-xl font-bold truncate">
              WBC Global Business Directory
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close directory dialog"
            className="p-2 rounded-md text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-slate-100 border-b border-slate-200 px-5 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="inline-flex items-center gap-1 p-1 bg-slate-200/80 rounded-md">
            <button
              type="button"
              onClick={() => {
                setTab('search');
                setSelected(null);
              }}
              className={`inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold rounded transition-colors cursor-pointer ${
                tab === 'search' ? 'bg-[#0a1b34] text-white' : 'text-slate-700 hover:text-[#0a1b34]'
              }`}
            >
              <Search className="w-3.5 h-3.5" />
              <span>Search Directory ({approvedBusinesses.length})</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('register');
                setSelected(null);
              }}
              className={`inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold rounded transition-colors cursor-pointer ${
                tab === 'register'
                  ? 'bg-[#c59b38] text-[#050f1e]'
                  : 'text-slate-700 hover:text-[#0a1b34]'
              }`}
            >
              <Building2 className="w-3.5 h-3.5" />
              <span>Register / My Business</span>
            </button>
          </div>

          <a
            href={directoryPortalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#0a1b34] hover:text-[#9f791e] transition-colors"
          >
            <span>Open Full Portal</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
          {tab === 'search' && selected && (
            <div className="space-y-5">
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0a1b34] hover:text-[#9f791e] cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Search Results</span>
              </button>

              <div className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50">
                <div className="bg-[#0a1b34] text-white p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center gap-4">
                  <div className="w-16 h-16 rounded-lg bg-[#050f1e] border border-[#c59b38]/50 flex items-center justify-center overflow-hidden shrink-0">
                    {selected.logoUrl ? (
                      <img
                        src={selected.logoUrl}
                        alt={selected.companyName}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-lg font-bold text-[#ebd189]">
                        {companyInitials(selected.companyName)}
                      </span>
                    )}
                  </div>
                  <div className="space-y-1.5 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
                      {selected.isFeatured && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#c59b38] text-[#050f1e]">
                          <Star className="w-3 h-3" />
                          <span>Featured Business</span>
                        </span>
                      )}
                      {selected.isVerified && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-200 border border-emerald-400/40">
                          <BadgeCheck className="w-3.5 h-3.5" />
                          <span>Verified Member</span>
                        </span>
                      )}
                      <span className="px-2 py-0.5 rounded bg-white/10 text-[#ebd189]">
                        {selected.membershipTier}
                      </span>
                    </div>
                    <h3 className="text-xl sm:text-2xl font-bold leading-tight">
                      {selected.companyName}
                    </h3>
                    {selected.tagline && (
                      <p className="text-xs sm:text-sm text-slate-300">{selected.tagline}</p>
                    )}
                  </div>
                </div>

                <div className="p-5 sm:p-6 bg-white space-y-5 text-sm">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                    <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                      <div className="text-slate-500 font-medium">Location</div>
                      <div className="font-bold text-[#0a1b34] mt-0.5">
                        {selected.city}, {selected.country}
                      </div>
                    </div>
                    <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                      <div className="text-slate-500 font-medium">Category</div>
                      <div className="font-bold text-[#0a1b34] mt-0.5">{selected.category}</div>
                    </div>
                    <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                      <div className="text-slate-500 font-medium">Business Type</div>
                      <div className="font-bold text-[#0a1b34] mt-0.5">{selected.businessType}</div>
                    </div>
                    <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                      <div className="text-slate-500 font-medium">Established / Team</div>
                      <div className="font-bold text-[#0a1b34] mt-0.5">
                        {selected.establishedYear || '—'} · {selected.employeeSize || '—'}
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wide text-slate-500 mb-1.5">
                      Company Overview
                    </h4>
                    <p className="text-slate-700 leading-relaxed whitespace-pre-line">
                      {selected.description}
                    </p>
                  </div>

                  {selected.productsServices && (
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wide text-slate-500 mb-1.5">
                        Products &amp; Services
                      </h4>
                      <p className="text-slate-700 leading-relaxed">{selected.productsServices}</p>
                    </div>
                  )}

                  <div className="pt-4 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    {selected.address && (
                      <div className="flex items-start gap-2 text-slate-700">
                        <MapPin className="w-4 h-4 text-[#c59b38] shrink-0 mt-0.5" />
                        <span>{selected.address}</span>
                      </div>
                    )}
                    {selected.businessEmail && (
                      <div className="flex items-center gap-2 text-slate-700">
                        <Mail className="w-4 h-4 text-[#c59b38] shrink-0" />
                        <a
                          href={`mailto:${selected.businessEmail}`}
                          className="hover:text-[#9f791e] font-medium break-all"
                        >
                          {selected.businessEmail}
                        </a>
                      </div>
                    )}
                    {selected.businessPhone && (
                      <div className="flex items-center gap-2 text-slate-700">
                        <Phone className="w-4 h-4 text-[#c59b38] shrink-0" />
                        <a
                          href={`tel:${selected.businessPhone}`}
                          className="hover:text-[#9f791e] font-medium"
                        >
                          {selected.businessPhone}
                        </a>
                      </div>
                    )}
                    {selected.website && (
                      <div className="flex items-center gap-2 text-slate-700">
                        <Globe2 className="w-4 h-4 text-[#c59b38] shrink-0" />
                        <a
                          href={selected.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 hover:text-[#9f791e] font-semibold break-all"
                        >
                          <span>{selected.website}</span>
                          <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                        </a>
                      </div>
                    )}
                  </div>

                  <div className="pt-2 flex flex-wrap gap-2">
                    {selected.whatsapp && (
                      <a
                        href={`https://wa.me/${selected.whatsapp.replace(/[^\d]/g, '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-md transition-colors"
                      >
                        <span>Contact on WhatsApp</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </a>
                    )}
                    <a
                      href={directoryPortalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0a1b34] hover:bg-[#11294b] text-white text-xs font-semibold rounded-md transition-colors"
                    >
                      <span>View on www.wbcportal.com</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === 'search' && !selected && (
            <div className="space-y-4">
              {/* Filter Bar */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-3 bg-slate-50 border border-slate-200 rounded-lg p-3.5">
                <div className="md:col-span-5 relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search company, sector, product, or city..."
                    className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#c59b38]"
                  />
                </div>
                <div className="md:col-span-3">
                  <select
                    value={filterCountry}
                    onChange={(e) => setFilterCountry(e.target.value)}
                    aria-label="Filter by country"
                    className="w-full px-3 py-2 text-xs sm:text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#c59b38]"
                  >
                    <option value="All">All Countries</option>
                    {availableCountries.map((country) => (
                      <option key={country} value={country}>
                        {country}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="md:col-span-2">
                  <select
                    value={filterCategory}
                    onChange={(e) => setFilterCategory(e.target.value)}
                    aria-label="Filter by category"
                    className="w-full px-3 py-2 text-xs sm:text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#c59b38]"
                  >
                    <option value="All">All Sectors</option>
                    {DIRECTORY_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="md:col-span-2 flex items-center">
                  <button
                    type="button"
                    onClick={() => setVerifiedOnly((v) => !v)}
                    className={`w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-md border transition-colors cursor-pointer ${
                      verifiedOnly
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                    }`}
                  >
                    <BadgeCheck className="w-3.5 h-3.5" />
                    <span>Verified Only</span>
                  </button>
                </div>
              </div>

              {loadingApproved ? (
                <div className="py-12 text-center text-sm text-slate-500">
                  Loading approved companies from the shared WBC directory...
                </div>
              ) : filteredBusinesses.length === 0 ? (
                <div className="py-12 px-4 text-center bg-slate-50 border border-dashed border-slate-300 rounded-xl space-y-3">
                  <Building2 className="w-8 h-8 text-[#c59b38] mx-auto" />
                  <h3 className="text-base font-bold text-[#0a1b34]">
                    {approvedBusinesses.length === 0
                      ? 'Be Among the First Verified Companies Listed'
                      : 'No Matching Companies Found'}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto">
                    {approvedBusinesses.length === 0
                      ? 'Approved companies registered via WBC Login will appear live here and sync automatically with www.wbcportal.com.'
                      : 'Try clearing your search term or selecting a different country or sector.'}
                  </p>
                  <button
                    type="button"
                    onClick={() => setTab('register')}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#c59b38] hover:bg-[#d9b65c] text-[#050f1e] text-xs font-bold rounded-md cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Register Your Business</span>
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredBusinesses.map((biz) => (
                    <button
                      key={biz.id}
                      type="button"
                      onClick={() => setSelected(biz)}
                      className="text-left group bg-white border border-slate-200 hover:border-[#c59b38] rounded-xl p-4 transition-all hover:shadow-md flex flex-col gap-3 cursor-pointer"
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-12 h-12 rounded-lg bg-[#0a1b34] border border-[#c59b38]/40 flex items-center justify-center overflow-hidden shrink-0">
                          {biz.logoUrl ? (
                            <img
                              src={biz.logoUrl}
                              alt={biz.companyName}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <span className="text-sm font-bold text-[#ebd189]">
                              {companyInitials(biz.companyName)}
                            </span>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5 mb-0.5">
                            {biz.isFeatured && (
                              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-[#c59b38]/20 text-[#8a6814] text-[10px] font-bold">
                                <Star className="w-2.5 h-2.5" />
                                <span>Featured</span>
                              </span>
                            )}
                            {biz.isVerified && (
                              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                                <BadgeCheck className="w-2.5 h-2.5" />
                                <span>Verified</span>
                              </span>
                            )}
                            <span className="text-[10px] font-semibold text-slate-500">
                              {biz.businessType}
                            </span>
                          </div>
                          <h3 className="text-sm sm:text-base font-bold text-[#0a1b34] group-hover:text-[#9f791e] transition-colors truncate">
                            {biz.companyName}
                          </h3>
                          <p className="text-[11px] text-slate-600 flex items-center gap-1 mt-0.5">
                            <MapPin className="w-3 h-3 text-[#c59b38] shrink-0" />
                            <span className="truncate">
                              {biz.city}, {biz.country} · {biz.category}
                            </span>
                          </p>
                        </div>
                      </div>
                      <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                        {biz.tagline || biz.description}
                      </p>
                      <div className="mt-auto pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] font-semibold">
                        <span className="text-slate-500">{biz.membershipTier}</span>
                        <span className="text-[#0a1b34] group-hover:text-[#9f791e] inline-flex items-center gap-0.5">
                          <span>View Profile</span>
                          <ArrowUpRight className="w-3 h-3" />
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'register' && (
            <div className="space-y-5">
              {/* Shared Architecture Note */}
              <div className="bg-[#0a1b34] text-white rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div className="flex items-start gap-2.5">
                  <Lock className="w-4 h-4 text-[#ebd189] shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-[#ebd189]">Single WBC Login · One-Time Registration:</strong>{' '}
                    Register your company once using the shared Firebase database. Update your own details anytime here or on{' '}
                    <strong>www.wbcportal.com</strong>. Only Admin-approved and Featured profiles are showcased on the main homepage.
                  </div>
                </div>
                {user && (
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-white/10 hover:bg-white/20 text-white font-semibold shrink-0 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                )}
              </div>

              {formError && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-md text-xs text-red-800">
                  {formError}
                </div>
              )}
              {formSuccess && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-md text-xs text-emerald-800 flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{formSuccess}</span>
                </div>
              )}

              {!authReady ? (
                <div className="py-10 text-center text-sm text-slate-500">
                  Checking your WBC Login session...
                </div>
              ) : !user ? (
                <div className="py-10 px-5 text-center bg-slate-50 border border-slate-200 rounded-xl space-y-4">
                  <Sparkles className="w-8 h-8 text-[#c59b38] mx-auto" />
                  <h3 className="text-lg font-bold text-[#0a1b34]">
                    Sign In with Your WBC Login
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
                    Use one Google sign-in across both <strong>www.wbcintl.com</strong> and <strong>www.wbcportal.com</strong> to register your business once and update your company profile anytime.
                  </p>
                  <button
                    type="button"
                    onClick={handleSignIn}
                    disabled={authLoading}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-[#0a1b34] hover:bg-[#11294b] text-white text-xs sm:text-sm font-semibold rounded-md transition-colors cursor-pointer disabled:opacity-60"
                  >
                    <Lock className="w-4 h-4 text-[#ebd189]" />
                    <span>{authLoading ? 'Signing In...' : 'Continue with Google (WBC Login)'}</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="text-xs text-slate-600">
                      Signed in as <strong className="text-[#0a1b34]">{user.displayName || user.email}</strong>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        if (showForm && !editingId) {
                          setShowForm(false);
                        } else {
                          startNewRegistration();
                        }
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#c59b38] hover:bg-[#d9b65c] text-[#050f1e] text-xs font-bold rounded-md cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>{showForm && !editingId ? 'Hide Form' : 'Register New Business'}</span>
                    </button>
                  </div>

                  {/* My Registered Businesses */}
                  {loadingMine ? (
                    <div className="text-xs text-slate-500">Loading your registered companies...</div>
                  ) : myBusinesses.length > 0 && (
                    <div className="space-y-2.5">
                      <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500">
                        My Registered Businesses ({myBusinesses.length})
                      </h3>
                      {myBusinesses.map((entry) => (
                        <div
                          key={entry.id}
                          className="border border-slate-200 rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50"
                        >
                          <div className="space-y-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
                              <span
                                className={`px-2 py-0.5 rounded uppercase ${statusBadgeClass(entry.status)}`}
                              >
                                {entry.status}
                              </span>
                              {entry.isVerified && (
                                <span className="inline-flex items-center gap-0.5 text-emerald-700">
                                  <BadgeCheck className="w-3.5 h-3.5" />
                                  <span>Verified</span>
                                </span>
                              )}
                              {entry.isFeatured && (
                                <span className="inline-flex items-center gap-0.5 text-[#9f791e]">
                                  <Star className="w-3.5 h-3.5" />
                                  <span>Featured on Homepage</span>
                                </span>
                              )}
                              <span className="text-slate-500">· {entry.membershipTier}</span>
                            </div>
                            <div className="text-sm font-bold text-[#0a1b34] truncate">
                              {entry.companyName}
                            </div>
                            <div className="text-xs text-slate-600">
                              {entry.city}, {entry.country} · {entry.category} ({entry.businessType})
                            </div>
                            {entry.status === 'pending' && (
                              <div className="inline-flex items-center gap-1 text-[11px] text-amber-800">
                                <Clock className="w-3 h-3" />
                                <span>Awaiting Admin approval before public display.</span>
                              </div>
                            )}
                            {entry.adminNote && (
                              <div className="text-[11px] text-slate-700 bg-white border border-slate-200 rounded px-2 py-1 mt-1">
                                <strong>Admin Note:</strong> {entry.adminNote}
                              </div>
                            )}
                          </div>
                          {entry.status !== 'suspended' && (
                            <button
                              type="button"
                              onClick={() => startEditBusiness(entry)}
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#0a1b34] hover:bg-[#11294b] text-white text-xs font-semibold rounded-md shrink-0 cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                              <span>Update Profile</span>
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Registration / Self-Service Update Form */}
                  {showForm && (
                    <form
                      onSubmit={handleSubmit}
                      className="border border-[#c59b38]/60 rounded-xl p-5 bg-white space-y-4"
                    >
                      <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
                        <h3 className="text-base font-bold text-[#0a1b34]">
                          {editingId ? 'Update My Company Profile' : 'Register Your Business'}
                        </h3>
                        <button
                          type="button"
                          onClick={() => {
                            setShowForm(false);
                            setEditingId(null);
                          }}
                          className="text-xs font-semibold text-slate-500 hover:text-[#0a1b34] cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 text-xs">
                        <div className="sm:col-span-2">
                          <label className="block font-semibold text-slate-700 mb-1">
                            Company Name *
                          </label>
                          <input
                            type="text"
                            required
                            minLength={2}
                            maxLength={140}
                            value={form.companyName}
                            onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                            placeholder="e.g. Global Trade Holdings Ltd."
                            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#c59b38]"
                          />
                        </div>
                        <div>
                          <label className="block font-semibold text-slate-700 mb-1">
                            Business Type *
                          </label>
                          <select
                            value={form.businessType}
                            onChange={(e) =>
                              setForm({ ...form, businessType: e.target.value as DirectoryBusinessType })
                            }
                            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#c59b38]"
                          >
                            {DIRECTORY_BUSINESS_TYPES.map((bt) => (
                              <option key={bt} value={bt}>
                                {bt}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block font-semibold text-slate-700 mb-1">
                            Industry Sector *
                          </label>
                          <select
                            value={form.category}
                            onChange={(e) => setForm({ ...form, category: e.target.value })}
                            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#c59b38]"
                          >
                            {DIRECTORY_CATEGORIES.map((cat) => (
                              <option key={cat} value={cat}>
                                {cat}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block font-semibold text-slate-700 mb-1">
                            Country *
                          </label>
                          <select
                            value={form.country}
                            onChange={(e) => setForm({ ...form, country: e.target.value })}
                            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#c59b38]"
                          >
                            {GLOBAL_COUNTRIES.map((c) => (
                              <option key={c.code} value={c.name}>
                                {c.name}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block font-semibold text-slate-700 mb-1">
                            City *
                          </label>
                          <input
                            type="text"
                            required
                            minLength={2}
                            maxLength={80}
                            value={form.city}
                            onChange={(e) => setForm({ ...form, city: e.target.value })}
                            placeholder="e.g. Dubai / London / Islamabad"
                            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#c59b38]"
                          />
                        </div>

                        <div className="sm:col-span-2 lg:col-span-3">
                          <label className="block font-semibold text-slate-700 mb-1">
                            Short Tagline
                          </label>
                          <input
                            type="text"
                            maxLength={160}
                            value={form.tagline}
                            onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                            placeholder="One-line summary of what your company delivers"
                            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#c59b38]"
                          />
                        </div>

                        <div className="sm:col-span-2 lg:col-span-3">
                          <label className="block font-semibold text-slate-700 mb-1">
                            Company Overview *
                          </label>
                          <textarea
                            required
                            minLength={10}
                            maxLength={1600}
                            rows={3}
                            value={form.description}
                            onChange={(e) => setForm({ ...form, description: e.target.value })}
                            placeholder="Describe your company, capabilities, target markets, and partnership interests..."
                            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#c59b38]"
                          />
                        </div>

                        <div className="sm:col-span-2 lg:col-span-3">
                          <label className="block font-semibold text-slate-700 mb-1">
                            Key Products / Services
                          </label>
                          <input
                            type="text"
                            maxLength={600}
                            value={form.productsServices}
                            onChange={(e) => setForm({ ...form, productsServices: e.target.value })}
                            placeholder="Comma-separated list of products, export items, or services"
                            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#c59b38]"
                          />
                        </div>

                        <div>
                          <label className="block font-semibold text-slate-700 mb-1">
                            Business Email
                          </label>
                          <input
                            type="email"
                            maxLength={140}
                            value={form.businessEmail}
                            onChange={(e) => setForm({ ...form, businessEmail: e.target.value })}
                            placeholder="info@company.com"
                            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#c59b38]"
                          />
                        </div>
                        <div>
                          <label className="block font-semibold text-slate-700 mb-1">
                            Business Phone
                          </label>
                          <input
                            type="text"
                            maxLength={40}
                            value={form.businessPhone}
                            onChange={(e) => setForm({ ...form, businessPhone: e.target.value })}
                            placeholder="+1 / +44 / +92 ..."
                            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#c59b38]"
                          />
                        </div>
                        <div>
                          <label className="block font-semibold text-slate-700 mb-1">
                            WhatsApp
                          </label>
                          <input
                            type="text"
                            maxLength={40}
                            value={form.whatsapp}
                            onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
                            placeholder="+971 / +92 ..."
                            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#c59b38]"
                          />
                        </div>

                        <div>
                          <label className="block font-semibold text-slate-700 mb-1">
                            Website URL
                          </label>
                          <input
                            type="url"
                            maxLength={300}
                            value={form.website}
                            onChange={(e) => setForm({ ...form, website: e.target.value })}
                            placeholder="https://www.yourcompany.com"
                            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#c59b38]"
                          />
                        </div>
                        <div>
                          <label className="block font-semibold text-slate-700 mb-1">
                            Company Logo URL
                          </label>
                          <input
                            type="url"
                            maxLength={500}
                            value={form.logoUrl}
                            onChange={(e) => setForm({ ...form, logoUrl: e.target.value })}
                            placeholder="https://.../logo.png"
                            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#c59b38]"
                          />
                        </div>
                        <div>
                          <label className="block font-semibold text-slate-700 mb-1">
                            Office Address
                          </label>
                          <input
                            type="text"
                            maxLength={240}
                            value={form.address}
                            onChange={(e) => setForm({ ...form, address: e.target.value })}
                            placeholder="Street, Plaza / District"
                            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#c59b38]"
                          />
                        </div>

                        <div>
                          <label className="block font-semibold text-slate-700 mb-1">
                            Established Year
                          </label>
                          <input
                            type="text"
                            maxLength={10}
                            value={form.establishedYear}
                            onChange={(e) => setForm({ ...form, establishedYear: e.target.value })}
                            placeholder="e.g. 2015"
                            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#c59b38]"
                          />
                        </div>
                        <div>
                          <label className="block font-semibold text-slate-700 mb-1">
                            Company Size
                          </label>
                          <input
                            type="text"
                            maxLength={40}
                            value={form.employeeSize}
                            onChange={(e) => setForm({ ...form, employeeSize: e.target.value })}
                            placeholder="e.g. 20–50 staff"
                            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#c59b38]"
                          />
                        </div>
                        <div className="flex items-end pb-1.5">
                          <label className="inline-flex items-center gap-2 cursor-pointer text-slate-700 font-medium">
                            <input
                              type="checkbox"
                              checked={form.portalVisible}
                              onChange={(e) => setForm({ ...form, portalVisible: e.target.checked })}
                              className="w-4 h-4 accent-[#0a1b34]"
                            />
                            <span>Show on www.wbcportal.com</span>
                          </label>
                        </div>
                      </div>

                      <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100">
                        <p className="text-[11px] text-slate-500">
                          Verification, Featured homepage placement, and membership tier are controlled by the WBC Admin Panel.
                        </p>
                        <button
                          type="submit"
                          disabled={saving}
                          className="px-6 py-2.5 bg-[#0a1b34] hover:bg-[#11294b] text-white text-xs font-bold rounded-md cursor-pointer disabled:opacity-60"
                        >
                          {saving
                            ? 'Saving...'
                            : editingId
                            ? 'Save Profile Updates'
                            : 'Submit for Admin Approval'}
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
