import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  BadgeCheck,
  Building2,
  Database,
  Globe2,
  Lock,
  Plus,
  Search,
  ShieldCheck,
  Star,
  UserCheck,
} from 'lucide-react';
import directoryBanner from '../assets/images/world_business_directory_1797906367224.jpg';
import { portalLink } from '../data/wbcData';
import {
  computeDirectoryStats,
  listApprovedDirectoryBusinesses,
  type BusinessDirectoryEntry,
} from '../data/businessDirectoryStore';
import { BusinessDirectoryModal } from './BusinessDirectoryModal';

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'WB';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export function WorldBusinessDirectorySection() {
  const directoryUrl = portalLink('directory');
  const [approvedBusinesses, setApprovedBusinesses] = useState<BusinessDirectoryEntry[]>([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [modalTab, setModalTab] = useState<'search' | 'register'>('search');
  const [selectedBiz, setSelectedBiz] = useState<BusinessDirectoryEntry | null>(null);

  const loadDirectory = useCallback(async () => {
    setLoading(true);
    try {
      const rows = await listApprovedDirectoryBusinesses();
      setApprovedBusinesses(rows);
    } catch {
      // Quietly fall back to empty list on the public homepage if offline/unreachable
      setApprovedBusinesses([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDirectory();
  }, [loadDirectory]);

  const stats = useMemo(() => computeDirectoryStats(approvedBusinesses), [approvedBusinesses]);

  // Main website displays ONLY Admin-approved & Featured companies
  const featuredBusinesses = useMemo(
    () => approvedBusinesses.filter((b) => b.status === 'approved' && b.isFeatured).slice(0, 6),
    [approvedBusinesses],
  );

  const openSearch = () => {
    setSelectedBiz(null);
    setModalTab('search');
    setModalOpen(true);
  };

  const openRegister = () => {
    setSelectedBiz(null);
    setModalTab('register');
    setModalOpen(true);
  };

  const openProfile = (biz: BusinessDirectoryEntry) => {
    setSelectedBiz(biz);
    setModalTab('search');
    setModalOpen(true);
  };

  return (
    <section
      id="business-directory"
      aria-label="WBC International Global Business Directory"
      className="bg-[#050f1e] text-white py-16 lg:py-20 border-y border-white/10"
    >
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Top Row: Introduction + Banner */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-6">
            <div className="relative rounded-lg overflow-hidden border border-[#c59b38]/40 bg-[#0a1b34]">
              <div className="aspect-video w-full overflow-hidden">
                <img
                  src={directoryBanner}
                  alt="WBC International Global Business Directory — Verified Companies Across Both Websites"
                  className="w-full h-full object-cover object-center"
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 px-4 sm:px-5 py-3 bg-[#0a1b34]/95 border-t border-white/10 text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#ebd189]">
                  <Database className="w-3.5 h-3.5 shrink-0" />
                  <span>Single Firebase Database · Synced Across Both Websites</span>
                </span>
                <a
                  href={directoryUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-slate-200 hover:text-[#ebd189] transition-colors"
                >
                  <span>www.wbcportal.com</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-5">
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#ebd189] tracking-wide mb-2">
                <Globe2 className="w-3.5 h-3.5 shrink-0" />
                <span>Global Business Directory · B2B, B2C &amp; Membership Ecosystem</span>
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight leading-tight text-white">
                Global Business Directory
              </h2>
              <p className="mt-3 text-sm sm:text-base text-slate-300 leading-relaxed">
                Connect with verified companies, manufacturers, exporters, importers, investors, universities, and accredited service providers worldwide. Powered by a <strong>single shared Firebase database</strong> and <strong>one WBC Login</strong> across both <strong>www.wbcintl.com</strong> and <strong>www.wbcportal.com</strong> — register once, keep your profile updated yourself, and showcase approved Featured companies directly on the main site.
              </p>
            </div>

            {/* Live Counts: Countries & Companies */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
              <div className="rounded-lg bg-[#0a1b34] border border-white/10 px-3.5 py-3">
                <div className="text-2xl font-bold text-[#ebd189]">
                  {loading ? '—' : stats.approvedCount}
                </div>
                <div className="text-[11px] text-slate-300 font-medium mt-0.5">
                  Approved Companies
                </div>
              </div>
              <div className="rounded-lg bg-[#0a1b34] border border-white/10 px-3.5 py-3">
                <div className="text-2xl font-bold text-[#ebd189]">
                  {loading ? '—' : stats.countriesCount}
                </div>
                <div className="text-[11px] text-slate-300 font-medium mt-0.5">
                  Listed Countries
                </div>
              </div>
              <div className="rounded-lg bg-[#0a1b34] border border-white/10 px-3.5 py-3">
                <div className="text-2xl font-bold text-white">
                  {loading ? '—' : stats.featuredCount}
                </div>
                <div className="text-[11px] text-slate-300 font-medium mt-0.5">
                  Featured Businesses
                </div>
              </div>
              <div className="rounded-lg bg-[#0a1b34] border border-white/10 px-3.5 py-3">
                <div className="text-2xl font-bold text-white">100+</div>
                <div className="text-[11px] text-slate-300 font-medium mt-0.5">
                  Target Countries
                </div>
              </div>
            </div>

            {/* Primary Buttons: Search Directory & Register Your Business */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={openSearch}
                className="inline-flex items-center gap-2 px-5 py-3 bg-[#c59b38] hover:bg-[#d9b65c] text-[#050f1e] text-xs sm:text-sm font-bold rounded-md transition-colors whitespace-nowrap cursor-pointer"
              >
                <Search className="w-4 h-4" />
                <span>Search Directory</span>
              </button>
              <button
                type="button"
                onClick={openRegister}
                className="inline-flex items-center gap-2 px-5 py-3 bg-white hover:bg-slate-100 text-[#050f1e] text-xs sm:text-sm font-bold rounded-md transition-colors whitespace-nowrap cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Register Your Business</span>
              </button>
              <a
                href={directoryUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-3 border border-white/25 hover:border-[#ebd189] text-white hover:text-[#ebd189] text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap"
              >
                <span>Open Portal</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>

        {/* Featured Businesses Showcase (Main Site displays ONLY Admin-Approved & Featured Companies) */}
        <div className="space-y-5 pt-8 border-t border-white/10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#ebd189]">
                <Star className="w-3.5 h-3.5" />
                <span>Featured Businesses · Main Website Showcase</span>
              </p>
              <h3 className="text-2xl sm:text-3xl font-bold text-white mt-1">
                Featured Company Profiles
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 mt-1">
                Only selected, Admin-approved and Featured companies are showcased on the main website. Browse all approved profiles via Search Directory.
              </p>
            </div>
            {stats.approvedCount > 0 && (
              <button
                type="button"
                onClick={openSearch}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#ebd189] hover:text-white transition-colors cursor-pointer self-start sm:self-auto"
              >
                <span>Browse all {stats.approvedCount} approved companies</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[0, 1, 2].map((idx) => (
                <div
                  key={idx}
                  className="h-44 rounded-lg bg-[#0a1b34] border border-white/10 animate-pulse"
                />
              ))}
            </div>
          ) : featuredBusinesses.length === 0 ? (
            <div className="rounded-xl bg-[#0a1b34] border border-dashed border-[#c59b38]/40 p-8 text-center space-y-3">
              <Building2 className="w-8 h-8 text-[#ebd189] mx-auto" />
              <h4 className="text-base font-bold text-white">
                Featured Showcase Ready for Verified Companies
              </h4>
              <p className="text-xs sm:text-sm text-slate-300 max-w-xl mx-auto leading-relaxed">
                Companies registered via WBC Login are reviewed in the Admin Panel. Once approved and marked as <strong>Featured</strong> by Admin, their profiles automatically appear here on the main website and inside <strong>www.wbcportal.com</strong>.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={openRegister}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#c59b38] hover:bg-[#d9b65c] text-[#050f1e] text-xs font-bold rounded-md cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Register Your Business</span>
                </button>
                <button
                  type="button"
                  onClick={openSearch}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 border border-white/25 hover:border-[#ebd189] text-white text-xs font-semibold rounded-md cursor-pointer"
                >
                  <Search className="w-3.5 h-3.5" />
                  <span>Search Directory</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {featuredBusinesses.map((biz) => (
                <button
                  key={biz.id}
                  type="button"
                  onClick={() => openProfile(biz)}
                  className="text-left group rounded-xl bg-[#0a1b34] border border-[#c59b38]/35 hover:border-[#ebd189] p-5 flex flex-col gap-3 transition-colors cursor-pointer"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-12 h-12 rounded-lg bg-[#050f1e] border border-[#c59b38]/50 flex items-center justify-center overflow-hidden shrink-0">
                      {biz.logoUrl ? (
                        <img
                          src={biz.logoUrl}
                          alt={biz.companyName}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-sm font-bold text-[#ebd189]">
                          {getInitials(biz.companyName)}
                        </span>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5 mb-1 text-[10px] font-bold">
                        <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-[#c59b38] text-[#050f1e]">
                          <Star className="w-2.5 h-2.5" />
                          <span>Featured</span>
                        </span>
                        {biz.isVerified && (
                          <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-200 border border-emerald-400/40">
                            <BadgeCheck className="w-2.5 h-2.5" />
                            <span>Verified</span>
                          </span>
                        )}
                      </div>
                      <h4 className="text-base font-bold text-white group-hover:text-[#ebd189] transition-colors truncate">
                        {biz.companyName}
                      </h4>
                      <p className="text-[11px] text-slate-300 truncate mt-0.5">
                        {biz.city}, {biz.country} · {biz.category}
                      </p>
                    </div>
                  </div>

                  <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed">
                    {biz.tagline || biz.description}
                  </p>

                  <div className="mt-auto pt-3 border-t border-white/10 flex items-center justify-between text-[11px] font-semibold">
                    <span className="text-slate-400">{biz.businessType}</span>
                    <span className="inline-flex items-center gap-1 text-[#ebd189]">
                      <span>View Profile</span>
                      <ArrowUpRight className="w-3 h-3" />
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Unified Architecture Summary Grid */}
        <div className="pt-8 border-t border-white/10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          <div className="rounded-lg bg-[#0a1b34] border border-white/10 p-4 space-y-1.5">
            <div className="flex items-center gap-2 text-[#ebd189] font-bold">
              <Database className="w-4 h-4 shrink-0" />
              <h3>One Shared Firebase DB</h3>
            </div>
            <p className="text-slate-300 leading-relaxed">
              Both <strong>www.wbcintl.com</strong> and <strong>www.wbcportal.com</strong> share one secure Firestore database — register once to appear on both sites.
            </p>
          </div>
          <div className="rounded-lg bg-[#0a1b34] border border-white/10 p-4 space-y-1.5">
            <div className="flex items-center gap-2 text-[#ebd189] font-bold">
              <Lock className="w-4 h-4 shrink-0" />
              <h3>Single WBC Login</h3>
            </div>
            <p className="text-slate-300 leading-relaxed">
              One unified Google sign-in grants access across directory profiles, B2B/B2C marketplace listings, and membership services.
            </p>
          </div>
          <div className="rounded-lg bg-[#0a1b34] border border-white/10 p-4 space-y-1.5">
            <div className="flex items-center gap-2 text-[#ebd189] font-bold">
              <UserCheck className="w-4 h-4 shrink-0" />
              <h3>Self-Service Updates</h3>
            </div>
            <p className="text-slate-300 leading-relaxed">
              Companies manage and update their own profile description, contacts, products, website, and logo anytime after signing in.
            </p>
          </div>
          <div className="rounded-lg bg-[#0a1b34] border border-white/10 p-4 space-y-1.5">
            <div className="flex items-center gap-2 text-[#ebd189] font-bold">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <h3>Admin Control &amp; Trust</h3>
            </div>
            <p className="text-slate-300 leading-relaxed">
              Approval, Verified badges, Featured homepage selection, membership tiers, and advertisements are controlled exclusively from the Admin Panel.
            </p>
          </div>
        </div>
      </div>

      <BusinessDirectoryModal
        isOpen={modalOpen}
        initialTab={modalTab}
        initialSelected={selectedBiz}
        approvedBusinesses={approvedBusinesses}
        loadingApproved={loading}
        onClose={() => setModalOpen(false)}
        onDirectoryChanged={loadDirectory}
      />
    </section>
  );
}
