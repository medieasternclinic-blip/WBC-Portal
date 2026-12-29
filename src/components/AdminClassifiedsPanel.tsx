import { useEffect, useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  Plus,
  RefreshCw,
  Star,
  Trash2,
  XCircle,
} from 'lucide-react';
import {
  CURRENCY_OPTIONS,
  LISTING_TYPE_OPTIONS,
  createClassifiedListing,
  deleteClassifiedListingAdmin,
  getListingTypeLabel,
  listAllClassifiedsForAdmin,
  updateClassifiedListingAdmin,
  type ClassifiedCurrency,
  type ClassifiedListing,
  type ClassifiedListingType,
  type ClassifiedStatus,
} from '../data/classifiedsStore';
import { GLOBAL_COUNTRIES } from '../data/globalNetwork';

export function AdminClassifiedsPanel() {
  const [items, setItems] = useState<ClassifiedListing[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | ClassifiedStatus>('all');
  const [showAddForm, setShowAddForm] = useState(false);

  // Admin quick add form
  const [title, setTitle] = useState('');
  const [listingType, setListingType] = useState<ClassifiedListingType>('house');
  const [country, setCountry] = useState('Pakistan');
  const [city, setCity] = useState('Islamabad');
  const [area, setArea] = useState('');
  const [sizeLabel, setSizeLabel] = useState('');
  const [price, setPrice] = useState('0');
  const [currency, setCurrency] = useState<ClassifiedCurrency>('PKR');
  const [description, setDescription] = useState('');
  const [contactName, setContactName] = useState('WBC Admin Desk');
  const [contactPhone, setContactPhone] = useState('+923055544475');
  const [whatsapp, setWhatsapp] = useState('+923055544475');
  const [imageUrl, setImageUrl] = useState('');
  const [saving, setSaving] = useState(false);

  const refresh = async () => {
    setLoading(true);
    setError('');
    try {
      const rows = await listAllClassifiedsForAdmin();
      setItems(rows);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load classified listings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refresh();
  }, []);

  const handleStatus = async (id: string, status: ClassifiedStatus) => {
    setError('');
    try {
      await updateClassifiedListingAdmin(id, { status });
      setItems((prev) => prev.map((it) => (it.id === id ? { ...it, status } : it)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update status.');
    }
  };

  const handleToggleFeatured = async (item: ClassifiedListing) => {
    const next = !item.isFeatured;
    setError('');
    try {
      await updateClassifiedListingAdmin(item.id, { isFeatured: next });
      setItems((prev) =>
        prev.map((it) => (it.id === item.id ? { ...it, isFeatured: next } : it)),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to toggle featured flag.');
    }
  };

  const handleDelete = async (id: string) => {
    setError('');
    try {
      await deleteClassifiedListingAdmin(id);
      setItems((prev) => prev.filter((it) => it.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete listing.');
    }
  };

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setStatusMsg('');
    const meta =
      LISTING_TYPE_OPTIONS.find((opt) => opt.value === listingType) ?? LISTING_TYPE_OPTIONS[0];
    try {
      await createClassifiedListing(
        {
          title,
          listingType,
          purpose: meta.defaultPurpose,
          country,
          city,
          area,
          sizeLabel,
          price: Number(price) || 0,
          currency,
          isFree: meta.freeByDefault,
          description,
          contactName,
          contactPhone,
          whatsapp,
          imageUrl,
          status: 'approved',
          isFeatured: false,
        },
        { asAdmin: true },
      );
      setStatusMsg('Listing published and live in WBC International Marketplace.');
      setTitle('');
      setArea('');
      setSizeLabel('');
      setPrice('0');
      setDescription('');
      setImageUrl('');
      setShowAddForm(false);
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create listing.');
    } finally {
      setSaving(false);
    }
  };

  const filtered =
    filterStatus === 'all' ? items : items.filter((it) => it.status === filterStatus);

  const pendingCount = items.filter((it) => it.status === 'pending').length;

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-lg p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#0a1b34]">
            Real Estate, Houses, Shops, Rent &amp; Free Services
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Approve public submissions, publish listings directly, feature top properties, or remove expired ads. Total: {items.length} · Pending: {pendingCount}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowAddForm((v) => !v)}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0a1b34] hover:bg-[#11294b] text-white text-xs font-semibold rounded-md cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{showAddForm ? 'Close Form' : 'Add Approved Listing'}</span>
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

      {showAddForm && (
        <form
          onSubmit={handleAdd}
          className="bg-white border border-[#C9A44C]/60 rounded-lg p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
        >
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1">Title *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Type *</label>
            <select
              value={listingType}
              onChange={(e) => setListingType(e.target.value as ClassifiedListingType)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
            >
              {LISTING_TYPE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Country *</label>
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
            <label className="block text-xs font-semibold text-slate-700 mb-1">City *</label>
            <input
              type="text"
              required
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Area</label>
            <input
              type="text"
              value={area}
              onChange={(e) => setArea(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Size</label>
            <input
              type="text"
              value={sizeLabel}
              onChange={(e) => setSizeLabel(e.target.value)}
              placeholder="e.g. 10 Marla"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Price</label>
            <input
              type="number"
              min={0}
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Currency</label>
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value as ClassifiedCurrency)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
            >
              {CURRENCY_OPTIONS.map((cur) => (
                <option key={cur} value={cur}>
                  {cur}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Contact Name *</label>
            <input
              type="text"
              required
              value={contactName}
              onChange={(e) => setContactName(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Phone *</label>
            <input
              type="text"
              required
              value={contactPhone}
              onChange={(e) => setContactPhone(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">WhatsApp</label>
            <input
              type="text"
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
            />
          </div>
          <div className="sm:col-span-2 lg:col-span-3">
            <label className="block text-xs font-semibold text-slate-700 mb-1">Image URL</label>
            <input
              type="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://..."
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
            />
          </div>
          <div className="sm:col-span-2 lg:col-span-3">
            <label className="block text-xs font-semibold text-slate-700 mb-1">Description *</label>
            <textarea
              required
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
            />
          </div>
          <div className="sm:col-span-2 lg:col-span-3 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 bg-[#c59b38] hover:bg-[#d9b65c] text-[#050f1e] text-xs font-bold rounded-md cursor-pointer"
            >
              {saving ? 'Publishing...' : 'Publish Live Now'}
            </button>
          </div>
        </form>
      )}

      <div className="flex flex-wrap gap-2">
        {(['all', 'pending', 'approved', 'rejected'] as const).map((st) => (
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

      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-lg p-8 text-center text-xs text-slate-500">
          No listings found for this filter.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="bg-white border border-slate-200 rounded-lg p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
                  <span
                    className={`px-2 py-0.5 rounded uppercase ${
                      item.status === 'approved'
                        ? 'bg-emerald-100 text-emerald-800'
                        : item.status === 'rejected'
                        ? 'bg-red-100 text-red-800'
                        : 'bg-amber-100 text-amber-900'
                    }`}
                  >
                    {item.status}
                  </span>
                  <span className="text-[#9f791e]">
                    {getListingTypeLabel(item.listingType)}
                  </span>
                  {item.isFree && <span className="text-emerald-700">· FREE AD</span>}
                  {item.isFeatured && <span className="text-amber-600">· Featured</span>}
                </div>
                <div className="text-sm font-bold text-[#0a1b34] truncate">{item.title}</div>
                <div className="text-xs text-slate-600">
                  {item.city}, {item.country}
                  {item.area ? ` (${item.area})` : ''} · {item.currency}{' '}
                  {item.price.toLocaleString()} · Contact: {item.contactName} ({item.contactPhone})
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0 text-xs">
                {item.status !== 'approved' && (
                  <button
                    type="button"
                    onClick={() => handleStatus(item.id, 'approved')}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-emerald-600 hover:bg-emerald-700 text-white font-semibold cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Approve</span>
                  </button>
                )}
                {item.status !== 'rejected' && (
                  <button
                    type="button"
                    onClick={() => handleStatus(item.id, 'rejected')}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-amber-600 hover:bg-amber-700 text-white font-semibold cursor-pointer"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    <span>Reject</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleToggleFeatured(item)}
                  className={`inline-flex items-center gap-1 px-3 py-1.5 rounded border font-semibold cursor-pointer ${
                    item.isFeatured
                      ? 'bg-[#c59b38] text-[#050f1e] border-[#c59b38]'
                      : 'border-slate-300 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <Star className="w-3.5 h-3.5" />
                  <span>{item.isFeatured ? 'Unfeature' : 'Feature'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(item.id)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-red-200 text-red-700 hover:bg-red-50 font-semibold cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
