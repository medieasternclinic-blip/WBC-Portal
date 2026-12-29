import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  BadgeCheck,
  Ban,
  CheckCircle2,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Star,
  Trash2,
  XCircle,
} from 'lucide-react';
import { GLOBAL_COUNTRIES } from '../data/globalNetwork';
import {
  DIRECTORY_BUSINESS_TYPES,
  DIRECTORY_CATEGORIES,
  DIRECTORY_MEMBERSHIP_TIERS,
  adminDeleteDirectoryBusiness,
  adminUpdateDirectoryBusiness,
  listAllDirectoryBusinessesForAdmin,
  submitDirectoryBusiness,
  type BusinessDirectoryEntry,
  type DirectoryBusinessStatus,
  type DirectoryBusinessType,
  type DirectoryMembershipTier,
} from '../data/businessDirectoryStore';

export function AdminDirectoryPanel() {
  const [items, setItems] = useState<BusinessDirectoryEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | DirectoryBusinessStatus>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  // Add / Edit form
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [companyName, setCompanyName] = useState('');
  const [category, setCategory] = useState(DIRECTORY_CATEGORIES[0]);
  const [businessType, setBusinessType] = useState<DirectoryBusinessType>('B2B & B2C');
  const [country, setCountry] = useState('Pakistan');
  const [city, setCity] = useState('Islamabad');
  const [address, setAddress] = useState('');
  const [tagline, setTagline] = useState('');
  const [description, setDescription] = useState('');
  const [productsServices, setProductsServices] = useState('');
  const [logoUrl, setLogoUrl] = useState('');
  const [website, setWebsite] = useState('');
  const [businessEmail, setBusinessEmail] = useState('');
  const [businessPhone, setBusinessPhone] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [establishedYear, setEstablishedYear] = useState('');
  const [employeeSize, setEmployeeSize] = useState('');
  const [membershipTier, setMembershipTier] = useState<DirectoryMembershipTier>('Standard Member');
  const [status, setStatus] = useState<DirectoryBusinessStatus>('approved');
  const [isVerified, setIsVerified] = useState(true);
  const [isFeatured, setIsFeatured] = useState(false);
  const [portalVisible, setPortalVisible] = useState(true);
  const [adminNote, setAdminNote] = useState('');

  const resetForm = () => {
    setEditingId(null);
    setCompanyName('');
    setCategory(DIRECTORY_CATEGORIES[0]);
    setBusinessType('B2B & B2C');
    setCountry('Pakistan');
    setCity('Islamabad');
    setAddress('');
    setTagline('');
    setDescription('');
    setProductsServices('');
    setLogoUrl('');
    setWebsite('');
    setBusinessEmail('');
    setBusinessPhone('');
    setWhatsapp('');
    setEstablishedYear('');
    setEmployeeSize('');
    setMembershipTier('Standard Member');
    setStatus('approved');
    setIsVerified(true);
    setIsFeatured(false);
    setPortalVisible(true);
    setAdminNote('');
  };

  const refresh = async () => {
    setLoading(true);
    setError('');
    try {
      const rows = await listAllDirectoryBusinessesForAdmin();
      setItems(rows);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load directory businesses.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refresh();
  }, []);

  const stats = useMemo(() => {
    const approved = items.filter((i) => i.status === 'approved');
    const countries = new Set(items.map((i) => i.country.trim().toLowerCase()).filter(Boolean));
    return {
      total: items.length,
      pending: items.filter((i) => i.status === 'pending').length,
      approved: approved.length,
      verified: items.filter((i) => i.isVerified).length,
      featured: approved.filter((i) => i.isFeatured).length,
      countries: countries.size,
    };
  }, [items]);

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return items.filter((item) => {
      if (filterStatus !== 'all' && item.status !== filterStatus) return false;
      if (!q) return true;
      return (
        item.companyName.toLowerCase().includes(q) ||
        item.country.toLowerCase().includes(q) ||
        item.city.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.membershipTier.toLowerCase().includes(q)
      );
    });
  }, [items, filterStatus, searchTerm]);

  const openEdit = (item: BusinessDirectoryEntry) => {
    setEditingId(item.id);
    setCompanyName(item.companyName);
    setCategory(item.category);
    setBusinessType(item.businessType);
    setCountry(item.country);
    setCity(item.city);
    setAddress(item.address);
    setTagline(item.tagline);
    setDescription(item.description);
    setProductsServices(item.productsServices);
    setLogoUrl(item.logoUrl);
    setWebsite(item.website);
    setBusinessEmail(item.businessEmail);
    setBusinessPhone(item.businessPhone);
    setWhatsapp(item.whatsapp);
    setEstablishedYear(item.establishedYear);
    setEmployeeSize(item.employeeSize);
    setMembershipTier(item.membershipTier);
    setStatus(item.status);
    setIsVerified(item.isVerified);
    setIsFeatured(item.isFeatured);
    setPortalVisible(item.portalVisible);
    setAdminNote(item.adminNote);
    setShowForm(true);
    setError('');
    setStatusMsg('');
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setStatusMsg('');
    try {
      if (editingId) {
        await adminUpdateDirectoryBusiness(editingId, {
          companyName,
          category,
          businessType,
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
          membershipTier,
          status,
          isVerified,
          isFeatured,
          portalVisible,
          adminNote,
        });
        setStatusMsg('Business directory entry updated.');
      } else {
        await submitDirectoryBusiness(
          {
            companyName,
            category,
            businessType,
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
            portalVisible,
          },
          {
            asAdmin: true,
            status,
            isVerified,
            isFeatured,
            membershipTier,
          },
        );
        setStatusMsg('Company added to the shared Global Business Directory.');
      }
      resetForm();
      setShowForm(false);
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save directory entry.');
    } finally {
      setSaving(false);
    }
  };

  const quickUpdate = async (
    id: string,
    updates: Partial<{
      status: DirectoryBusinessStatus;
      isVerified: boolean;
      isFeatured: boolean;
    }>,
    message: string,
  ) => {
    setError('');
    setStatusMsg('');
    try {
      await adminUpdateDirectoryBusiness(id, updates);
      setItems((prev) => prev.map((it) => (it.id === id ? { ...it, ...updates } : it)));
      setStatusMsg(message);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update company.');
    }
  };

  const handleDelete = async (id: string) => {
    setError('');
    setStatusMsg('');
    try {
      await adminDeleteDirectoryBusiness(id);
      setItems((prev) => prev.filter((it) => it.id !== id));
      setPendingDeleteId(null);
      setStatusMsg('Company removed from the directory.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete company.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white border border-slate-200 rounded-lg p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#0a1b34]">
            Global Business Directory Approvals
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Shared Firebase database powering both <strong>www.wbcintl.com</strong> and <strong>www.wbcportal.com</strong>. Approve companies, assign Verified badges, and pick Featured profiles for the main homepage.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              if (showForm && !editingId) {
                setShowForm(false);
              } else {
                resetForm();
                setShowForm(true);
              }
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0a1b34] hover:bg-[#11294b] text-white text-xs font-semibold rounded-md cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{showForm && !editingId ? 'Close Form' : 'Add Company'}</span>
          </button>
          <button
            type="button"
            onClick={refresh}
            className="inline-flex items-center gap-1.5 px-3 py-2 border border-slate-300 text-[#0a1b34] text-xs font-semibold rounded-md hover:bg-slate-50 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Summary Counters */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
        {[
          { label: 'Total Companies', val: stats.total, tone: 'text-[#0a1b34]' },
          { label: 'Pending Review', val: stats.pending, tone: 'text-amber-700' },
          { label: 'Approved Live', val: stats.approved, tone: 'text-emerald-700' },
          { label: 'Verified Badge', val: stats.verified, tone: 'text-blue-700' },
          { label: 'Homepage Featured', val: stats.featured, tone: 'text-[#9f791e]' },
          { label: 'Countries', val: stats.countries, tone: 'text-[#0a1b34]' },
        ].map((card) => (
          <div
            key={card.label}
            className="bg-white border border-slate-200 rounded-lg px-3.5 py-3"
          >
            <div className={`text-xl font-bold ${card.tone}`}>{card.val}</div>
            <div className="text-[11px] text-slate-500 font-medium">{card.label}</div>
          </div>
        ))}
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-md text-xs text-red-800">
          {error}
        </div>
      )}
      {statusMsg && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-md text-xs text-emerald-800">
          {statusMsg}
        </div>
      )}

      {/* Add / Edit Form */}
      {showForm && (
        <form
          onSubmit={handleSave}
          className="bg-white border border-[#c59b38]/60 rounded-lg p-5 sm:p-6 space-y-4"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-base font-bold text-[#0a1b34]">
              {editingId ? 'Edit Directory Company' : 'Add Approved Company'}
            </h3>
            <button
              type="button"
              onClick={() => {
                setShowForm(false);
                resetForm();
              }}
              className="text-xs font-semibold text-slate-500 hover:text-[#0a1b34] cursor-pointer"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
            <div className="sm:col-span-2">
              <label className="block font-semibold text-slate-700 mb-1">Company Name *</label>
              <input
                type="text"
                required
                minLength={2}
                maxLength={140}
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Business Type *</label>
              <select
                value={businessType}
                onChange={(e) => setBusinessType(e.target.value as DirectoryBusinessType)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
              >
                {DIRECTORY_BUSINESS_TYPES.map((bt) => (
                  <option key={bt} value={bt}>
                    {bt}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Sector *</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
              >
                {DIRECTORY_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Country *</label>
              <select
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
              >
                {GLOBAL_COUNTRIES.map((c) => (
                  <option key={c.code} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">City *</label>
              <input
                type="text"
                required
                minLength={2}
                maxLength={80}
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Membership Tier</label>
              <select
                value={membershipTier}
                onChange={(e) => setMembershipTier(e.target.value as DirectoryMembershipTier)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
              >
                {DIRECTORY_MEMBERSHIP_TIERS.map((tier) => (
                  <option key={tier} value={tier}>
                    {tier}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Approval Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as DirectoryBusinessStatus)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
              >
                <option value="pending">Pending Review</option>
                <option value="approved">Approved (Live)</option>
                <option value="rejected">Rejected</option>
                <option value="suspended">Suspended</option>
              </select>
            </div>
            <div className="flex flex-wrap items-end gap-4 pb-2">
              <label className="inline-flex items-center gap-1.5 font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isVerified}
                  onChange={(e) => setIsVerified(e.target.checked)}
                  className="w-4 h-4 accent-emerald-600"
                />
                <span>Verified</span>
              </label>
              <label className="inline-flex items-center gap-1.5 font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                  className="w-4 h-4 accent-[#c59b38]"
                />
                <span>Featured</span>
              </label>
              <label className="inline-flex items-center gap-1.5 font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={portalVisible}
                  onChange={(e) => setPortalVisible(e.target.checked)}
                  className="w-4 h-4 accent-[#0a1b34]"
                />
                <span>Portal</span>
              </label>
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
              <label className="block font-semibold text-slate-700 mb-1">Tagline</label>
              <input
                type="text"
                maxLength={160}
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
              />
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
              <label className="block font-semibold text-slate-700 mb-1">Company Overview *</label>
              <textarea
                required
                minLength={10}
                maxLength={1600}
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
              />
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
              <label className="block font-semibold text-slate-700 mb-1">Products / Services</label>
              <input
                type="text"
                maxLength={600}
                value={productsServices}
                onChange={(e) => setProductsServices(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Business Email</label>
              <input
                type="email"
                maxLength={140}
                value={businessEmail}
                onChange={(e) => setBusinessEmail(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Phone</label>
              <input
                type="text"
                maxLength={40}
                value={businessPhone}
                onChange={(e) => setBusinessPhone(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">WhatsApp</label>
              <input
                type="text"
                maxLength={40}
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Website URL</label>
              <input
                type="url"
                maxLength={300}
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                placeholder="https://..."
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Logo URL</label>
              <input
                type="url"
                maxLength={500}
                value={logoUrl}
                onChange={(e) => setLogoUrl(e.target.value)}
                placeholder="https://..."
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Address</label>
              <input
                type="text"
                maxLength={240}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Established Year</label>
              <input
                type="text"
                maxLength={10}
                value={establishedYear}
                onChange={(e) => setEstablishedYear(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Company Size</label>
              <input
                type="text"
                maxLength={40}
                value={employeeSize}
                onChange={(e) => setEmployeeSize(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Admin Note (visible to member)
              </label>
              <input
                type="text"
                maxLength={500}
                value={adminNote}
                onChange={(e) => setAdminNote(e.target.value)}
                placeholder="e.g. Approved & verified docs"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 bg-[#c59b38] hover:bg-[#d9b65c] text-[#050f1e] text-xs font-bold rounded-md cursor-pointer disabled:opacity-60"
            >
              {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Publish Company'}
            </button>
          </div>
        </form>
      )}

      {/* Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {(['all', 'pending', 'approved', 'rejected', 'suspended'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setFilterStatus(st)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md capitalize cursor-pointer ${
                filterStatus === st
                  ? 'bg-[#0a1b34] text-white'
                  : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Filter by company, city, sector..."
            className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-slate-300 rounded-md"
          />
        </div>
      </div>

      {/* Company List */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-lg p-8 text-center text-xs text-slate-500">
          No directory companies found for this filter.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="bg-white border border-slate-200 rounded-lg p-4 flex flex-col xl:flex-row xl:items-center justify-between gap-4"
            >
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
                  <span
                    className={`px-2 py-0.5 rounded uppercase ${
                      item.status === 'approved'
                        ? 'bg-emerald-100 text-emerald-800'
                        : item.status === 'rejected'
                        ? 'bg-red-100 text-red-800'
                        : item.status === 'suspended'
                        ? 'bg-slate-200 text-slate-700'
                        : 'bg-amber-100 text-amber-900'
                    }`}
                  >
                    {item.status}
                  </span>
                  {item.isVerified && (
                    <span className="inline-flex items-center gap-0.5 text-emerald-700">
                      <BadgeCheck className="w-3.5 h-3.5" />
                      <span>Verified</span>
                    </span>
                  )}
                  {item.isFeatured && (
                    <span className="inline-flex items-center gap-0.5 text-[#9f791e]">
                      <Star className="w-3.5 h-3.5" />
                      <span>Featured on Homepage</span>
                    </span>
                  )}
                  <span className="text-slate-500">· {item.membershipTier}</span>
                </div>
                <div className="text-sm font-bold text-[#0a1b34] truncate">{item.companyName}</div>
                <div className="text-xs text-slate-600">
                  {item.city}, {item.country} · {item.category} ({item.businessType})
                  {item.businessEmail ? ` · ${item.businessEmail}` : ''}
                  {item.businessPhone ? ` · ${item.businessPhone}` : ''}
                </div>
                {item.adminNote && (
                  <div className="text-[11px] text-slate-500">
                    Note: {item.adminNote}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0 text-xs">
                {item.status !== 'approved' && (
                  <button
                    type="button"
                    onClick={() =>
                      quickUpdate(item.id, { status: 'approved' }, `${item.companyName} approved.`)
                    }
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-emerald-600 hover:bg-emerald-700 text-white font-semibold cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Approve</span>
                  </button>
                )}
                {item.status === 'pending' && (
                  <button
                    type="button"
                    onClick={() =>
                      quickUpdate(item.id, { status: 'rejected' }, `${item.companyName} rejected.`)
                    }
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-amber-600 hover:bg-amber-700 text-white font-semibold cursor-pointer"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    <span>Reject</span>
                  </button>
                )}
                {item.status !== 'suspended' && item.status === 'approved' && (
                  <button
                    type="button"
                    onClick={() =>
                      quickUpdate(
                        item.id,
                        { status: 'suspended', isFeatured: false },
                        `${item.companyName} suspended.`,
                      )
                    }
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-slate-300 text-slate-700 hover:bg-slate-100 font-semibold cursor-pointer"
                  >
                    <Ban className="w-3.5 h-3.5" />
                    <span>Suspend</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() =>
                    quickUpdate(
                      item.id,
                      { isVerified: !item.isVerified },
                      `${item.companyName} ${!item.isVerified ? 'verified' : 'unverified'}.`,
                    )
                  }
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded border font-semibold cursor-pointer ${
                    item.isVerified
                      ? 'bg-emerald-50 border-emerald-400 text-emerald-800'
                      : 'border-slate-300 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <BadgeCheck className="w-3.5 h-3.5" />
                  <span>{item.isVerified ? 'Verified' : 'Verify'}</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    quickUpdate(
                      item.id,
                      { isFeatured: !item.isFeatured },
                      `${item.companyName} ${!item.isFeatured ? 'featured on homepage' : 'removed from featured'}.`,
                    )
                  }
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded border font-semibold cursor-pointer ${
                    item.isFeatured
                      ? 'bg-[#c59b38] text-[#050f1e] border-[#c59b38]'
                      : 'border-slate-300 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <Star className="w-3.5 h-3.5" />
                  <span>{item.isFeatured ? 'Featured' : 'Feature'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => openEdit(item)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-slate-300 text-[#0a1b34] hover:bg-slate-50 font-semibold cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>

                {pendingDeleteId === item.id ? (
                  <span className="inline-flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      className="px-2.5 py-1.5 rounded bg-red-600 text-white font-semibold cursor-pointer"
                    >
                      Confirm
                    </button>
                    <button
                      type="button"
                      onClick={() => setPendingDeleteId(null)}
                      className="px-2 py-1.5 rounded border border-slate-300 text-slate-600 font-semibold cursor-pointer"
                    >
                      Cancel
                    </button>
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => setPendingDeleteId(item.id)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-red-200 text-red-700 hover:bg-red-50 font-semibold cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
