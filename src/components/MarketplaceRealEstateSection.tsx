import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  Building2,
  CheckCircle2,
  Home,
  KeyRound,
  MapPin,
  Phone,
  Plus,
  Search,
  Star,
  Store,
  Wrench,
  X,
} from 'lucide-react';
import {
  CURRENCY_OPTIONS,
  LISTING_TYPE_OPTIONS,
  createClassifiedListing,
  getListingTypeLabel,
  listApprovedClassifieds,
  type ClassifiedCurrency,
  type ClassifiedListing,
  type ClassifiedListingType,
} from '../data/classifiedsStore';
import { GLOBAL_COUNTRIES, getCitiesForCountry } from '../data/globalNetwork';
import { EXHIBITION_CATEGORIES } from '../data/liveExhibitionData';

const REAL_ESTATE_FALLBACK_IMG =
  EXHIBITION_CATEGORIES.find((c) => c.num === '36')?.image ??
  EXHIBITION_CATEGORIES[0].image;

function formatMoney(price: number, currency: ClassifiedCurrency, isFree: boolean, purpose: string): string {
  if (purpose === 'service' && price <= 0) return 'FREE Ad / Contact for Quote';
  if (price <= 0) return isFree ? 'FREE Listing · Contact Owner' : 'Contact for Price';
  const formatted = `${currency} ${price.toLocaleString()}`;
  return purpose === 'rent' ? `${formatted} / mo` : formatted;
}

export function MarketplaceRealEstateSection() {
  const [listings, setListings] = useState<ClassifiedListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  // Filters
  const [typeFilter, setTypeFilter] = useState<'all' | ClassifiedListingType>('all');
  const [freeOnly, setFreeOnly] = useState(false);
  const [countryFilter, setCountryFilter] = useState('');
  const [cityFilter, setCityFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // Submit form modal toggle
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [listingType, setListingType] = useState<ClassifiedListingType>('house');
  const [country, setCountry] = useState('Pakistan');
  const [city, setCity] = useState('Islamabad');
  const [area, setArea] = useState('');
  const [sizeLabel, setSizeLabel] = useState('');
  const [price, setPrice] = useState('');
  const [currency, setCurrency] = useState<ClassifiedCurrency>('PKR');
  const [description, setDescription] = useState('');
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setLoadError('');
      try {
        const rows = await listApprovedClassifieds();
        if (active) setListings(rows);
      } catch (err) {
        if (active) {
          setLoadError(
            err instanceof Error
              ? err.message
              : 'Unable to load property and rent listings right now.',
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  const countryFilterCities = useMemo(
    () => (countryFilter ? getCitiesForCountry(countryFilter) : []),
    [countryFilter],
  );

  const formCitySuggestions = useMemo(
    () => (country ? getCitiesForCountry(country) : []),
    [country],
  );

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return listings.filter((item) => {
      if (typeFilter !== 'all' && item.listingType !== typeFilter) return false;
      if (freeOnly && !item.isFree) return false;
      if (countryFilter && item.country.toLowerCase() !== countryFilter.toLowerCase()) return false;
      if (cityFilter && !item.city.toLowerCase().includes(cityFilter.toLowerCase())) return false;
      if (q) {
        return (
          item.title.toLowerCase().includes(q) ||
          item.city.toLowerCase().includes(q) ||
          item.country.toLowerCase().includes(q) ||
          item.area.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [listings, typeFilter, freeOnly, countryFilter, cityFilter, searchQuery]);

  const selectedMeta =
    LISTING_TYPE_OPTIONS.find((opt) => opt.value === listingType) ?? LISTING_TYPE_OPTIONS[0];

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');
    setSubmitting(true);
    try {
      const parsedPrice = price.trim() === '' ? 0 : Number(price);
      await createClassifiedListing(
        {
          title,
          listingType,
          purpose: selectedMeta.defaultPurpose,
          country,
          city,
          area,
          sizeLabel,
          price: Number.isNaN(parsedPrice) ? 0 : parsedPrice,
          currency,
          isFree: selectedMeta.freeByDefault,
          description,
          contactName,
          contactPhone,
          whatsapp,
          imageUrl,
        },
        { asAdmin: false },
      );
      setFormSuccess(
        'Listing submitted! It is pending Admin approval and will appear publicly once verified in the WBC Admin Portal.',
      );
      setTitle('');
      setArea('');
      setSizeLabel('');
      setPrice('');
      setDescription('');
      setContactName('');
      setContactPhone('');
      setWhatsapp('');
      setImageUrl('');
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to submit listing.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="marketplace-real-estate-rent"
      aria-labelledby="real-estate-rent-heading"
      className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm"
    >
      {/* Header Banner */}
      <div className="bg-[#0B1F3A] text-white p-6 sm:p-8 border-b border-[#C9A44C]/40 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-3xl">
          <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#ffcf33] uppercase tracking-wide">
            <Building2 className="w-4 h-4 shrink-0" />
            <span>Real Estate · Houses · Shops · Rent &amp; Free Services</span>
          </p>
          <h2
            id="real-estate-rent-heading"
            className="font-display text-2xl sm:text-3xl font-bold text-white leading-tight"
          >
            WBC Property Portal &amp; Free Rent / Services Classifieds
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            List and discover houses, commercial shops, offices, plots, rentals, and local services worldwide — managed directly through the WBC Admin Portal.{' '}
            <strong className="text-[#ffcf33]">
              Posting Rent &amp; Service classified ads is FREE (OLX-style).
            </strong>
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setShowForm((prev) => !prev);
            setFormError('');
            setFormSuccess('');
          }}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#C9A44C] hover:bg-[#d9b65c] text-[#050f1e] text-xs sm:text-sm font-bold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          <span>{showForm ? 'Close Submission Form' : 'Post Property / Free Rent or Service'}</span>
        </button>
      </div>

      <div className="p-6 sm:p-8 space-y-6">
        {/* Category Quick Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 text-xs">
          {[
            { id: 'all', label: 'All Listings', icon: Building2, free: false },
            { id: 'house', label: 'Houses', icon: Home, free: false },
            { id: 'property-sale', label: 'Real Estate', icon: Building2, free: false },
            { id: 'shop', label: 'Shops / Offices', icon: Store, free: false },
            { id: 'rent', label: 'Rent (FREE)', icon: KeyRound, free: true },
            { id: 'free-service', label: 'Services (FREE)', icon: Wrench, free: true },
          ].map((item) => {
            const Icon = item.icon;
            const active = typeFilter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTypeFilter(item.id as 'all' | ClassifiedListingType)}
                className={`flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg border font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#0B1F3A] text-[#ffcf33] border-[#0B1F3A]'
                    : item.free
                    ? 'bg-emerald-50 text-emerald-900 border-emerald-200 hover:border-emerald-400'
                    : 'bg-slate-50 text-[#0a1b34] border-slate-200 hover:border-[#C9A44C]'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Submission Form */}
        {showForm && (
          <form
            onSubmit={handleSubmit}
            className="bg-slate-50 border border-[#C9A44C]/50 rounded-xl p-5 sm:p-6 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200">
              <div>
                <h3 className="text-base sm:text-lg font-bold text-[#0a1b34]">
                  Submit a Real Estate, Rent, or Free Service Listing
                </h3>
                <p className="text-xs text-slate-600">
                  All submissions are reviewed by WBC Admin before going live. Rent &amp; OLX-style Service ads are completely FREE to post.
                </p>
              </div>
              {selectedMeta.freeByDefault && (
                <span className="text-xs font-bold text-emerald-800 bg-emerald-100 border border-emerald-300 px-2.5 py-1 rounded">
                  FREE Posting
                </span>
              )}
            </div>

            {formError && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-md text-xs font-medium text-red-800">
                {formError}
              </div>
            )}
            {formSuccess && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-md text-xs font-medium text-emerald-800 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{formSuccess}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Listing Title *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. 10 Marla House for Sale in F-11 Islamabad"
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Category *
                </label>
                <select
                  value={listingType}
                  onChange={(e) => setListingType(e.target.value as ClassifiedListingType)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md"
                >
                  {LISTING_TYPE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Country *
                </label>
                <select
                  value={country}
                  onChange={(e) => {
                    const next = e.target.value;
                    setCountry(next);
                    const nextCities = getCitiesForCountry(next);
                    setCity(nextCities[0] ?? '');
                  }}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md"
                >
                  {GLOBAL_COUNTRIES.map((c) => (
                    <option key={c.code} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  City *
                </label>
                <input
                  type="text"
                  required
                  list="classified-city-options"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="City name"
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md"
                />
                <datalist id="classified-city-options">
                  {formCitySuggestions.map((ct) => (
                    <option key={ct} value={ct} />
                  ))}
                </datalist>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Area / Sector / Neighborhood
                </label>
                <input
                  type="text"
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  placeholder="e.g. DHA Phase 6, Downtown"
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Size / Unit (Optional)
                </label>
                <input
                  type="text"
                  value={sizeLabel}
                  onChange={(e) => setSizeLabel(e.target.value)}
                  placeholder="e.g. 5 Marla, 1 Kanal, 1200 sq ft"
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Price / Rent {selectedMeta.freeByDefault ? '(Optional)' : ''}
                </label>
                <input
                  type="number"
                  min={0}
                  step="any"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="0 for contact/free"
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Currency
                </label>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value as ClassifiedCurrency)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md"
                >
                  {CURRENCY_OPTIONS.map((cur) => (
                    <option key={cur} value={cur}>
                      {cur}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Contact Name *
                </label>
                <input
                  type="text"
                  required
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  placeholder="Owner / Agent / Provider"
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Phone Number *
                </label>
                <input
                  type="text"
                  required
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  placeholder="+92 300 0000000"
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  WhatsApp (Optional)
                </label>
                <input
                  type="text"
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  placeholder="+92 300 0000000"
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md"
                />
              </div>

              <div className="sm:col-span-2 lg:col-span-3">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Photo URL (Optional, https://)
                </label>
                <input
                  type="url"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://example.com/property-photo.jpg"
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md"
                />
              </div>

              <div className="sm:col-span-2 lg:col-span-3">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Description *
                </label>
                <textarea
                  required
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Key details, bedrooms, location advantages, rental terms, or service scope..."
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <p className="text-[11px] text-slate-500">
                Public listings display the contact name and phone number you enter above.
              </p>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2.5 bg-[#0B1F3A] hover:bg-[#11294b] disabled:opacity-60 text-white text-xs sm:text-sm font-bold rounded-md transition-colors cursor-pointer"
              >
                {submitting ? 'Submitting...' : 'Submit for Admin Approval'}
              </button>
            </div>
          </form>
        )}

        {/* Filter Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 bg-slate-50 border border-slate-200 rounded-lg p-3.5">
          <div className="lg:col-span-2 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search house, shop, plot, rent, or service..."
              className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm bg-white border border-slate-300 rounded-md"
            />
          </div>

          <select
            value={countryFilter}
            onChange={(e) => {
              setCountryFilter(e.target.value);
              setCityFilter('');
            }}
            className="w-full px-3 py-2 text-xs sm:text-sm bg-white border border-slate-300 rounded-md"
          >
            <option value="">All Countries</option>
            {GLOBAL_COUNTRIES.map((c) => (
              <option key={c.code} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            value={cityFilter}
            onChange={(e) => setCityFilter(e.target.value)}
            disabled={!countryFilter}
            className="w-full px-3 py-2 text-xs sm:text-sm bg-white border border-slate-300 rounded-md disabled:bg-slate-100"
          >
            <option value="">{countryFilter ? 'All Cities' : 'Select Country First'}</option>
            {countryFilterCities.map((ct) => (
              <option key={ct} value={ct}>
                {ct}
              </option>
            ))}
          </select>

          <label className="inline-flex items-center gap-2 px-3 py-2 bg-white border border-slate-300 rounded-md text-xs font-semibold text-[#0a1b34] cursor-pointer">
            <input
              type="checkbox"
              checked={freeOnly}
              onChange={(e) => setFreeOnly(e.target.checked)}
              className="accent-emerald-600"
            />
            <span>FREE Rent &amp; Services Only</span>
          </label>
        </div>

        {/* Listings Grid */}
        {loading ? (
          <div className="py-10 text-center text-sm text-slate-500">
            Loading approved real estate &amp; classified listings...
          </div>
        ) : loadError ? (
          <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-xs text-red-800">
            {loadError}
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-8 sm:p-10 text-center bg-slate-50 border border-dashed border-slate-300 rounded-xl space-y-3">
            <Home className="w-8 h-8 text-[#9f791e] mx-auto" />
            <div className="text-sm font-bold text-[#0a1b34]">
              No approved listings match this filter yet
            </div>
            <p className="text-xs text-slate-600 max-w-md mx-auto">
              Be the first to post a house, shop, plot, rental property, or free OLX-style service ad. Approved listings from the WBC Admin Portal appear here immediately.
            </p>
            <button
              type="button"
              onClick={() => setShowForm(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0B1F3A] text-white text-xs font-bold rounded-md hover:bg-[#11294b] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Post First Listing</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((item) => (
              <article
                key={item.id}
                className="rounded-xl border border-slate-200 hover:border-[#C9A44C] overflow-hidden bg-white flex flex-col justify-between shadow-sm transition-colors"
              >
                <div>
                  <div className="relative aspect-[16/10] bg-[#0B1F3A] overflow-hidden">
                    <img
                      src={item.imageUrl || REAL_ESTATE_FALLBACK_IMG}
                      alt={item.title}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                      <span className="px-2 py-0.5 rounded bg-[#0B1F3A]/90 text-[#ffcf33] text-[10px] font-bold">
                        {getListingTypeLabel(item.listingType).replace(' — FREE', '')}
                      </span>
                      {item.isFree && (
                        <span className="px-2 py-0.5 rounded bg-emerald-600 text-white text-[10px] font-bold">
                          FREE AD
                        </span>
                      )}
                    </div>
                    {item.isFeatured && (
                      <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#C9A44C] text-[#050f1e] text-[10px] font-bold">
                        <Star className="w-3 h-3 fill-current" />
                        <span>Featured</span>
                      </span>
                    )}
                  </div>

                  <div className="p-4 space-y-2">
                    <div className="text-sm font-bold text-[#9f791e] font-mono">
                      {formatMoney(item.price, item.currency, item.isFree, item.purpose)}
                    </div>
                    <h3 className="text-base font-bold text-[#0a1b34] leading-snug line-clamp-2">
                      {item.title}
                    </h3>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-[#9f791e]" />
                        <span>
                          {item.area ? `${item.area}, ` : ''}
                          {item.city}, {item.country}
                        </span>
                      </span>
                      {item.sizeLabel && (
                        <span className="font-semibold text-[#0a1b34]">· {item.sizeLabel}</span>
                      )}
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
                      {item.description}
                    </p>
                  </div>
                </div>

                <div className="px-4 py-3 border-t border-slate-100 bg-slate-50 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="font-semibold text-[#0a1b34] truncate">{item.contactName}</div>
                  <div className="flex items-center gap-2 shrink-0">
                    <a
                      href={`tel:${item.contactPhone.replace(/[^0-9+]/g, '')}`}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-[#0B1F3A] text-white font-semibold hover:bg-[#11294b]"
                    >
                      <Phone className="w-3 h-3" />
                      <span>Call</span>
                    </a>
                    {item.whatsapp && (
                      <a
                        href={`https://wa.me/${item.whatsapp.replace(/[^0-9]/g, '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-emerald-600 text-white font-semibold hover:bg-emerald-700"
                      >
                        <span>WhatsApp</span>
                      </a>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
