import { ArrowRight, ArrowUpRight, Crown, Globe2, Handshake, ShieldCheck } from 'lucide-react';
import { portalLink } from '../data/wbcData';
import investorBoardroomImg from '../assets/images/wbc_investor_collaboration_1798052553005.jpg';

interface InvestorCollaborationHomeSectionProps {
  onOpenProgram: () => void;
}

const HIGHLIGHTS = [
  {
    icon: ShieldCheck,
    title: 'Verified Onboarding',
    desc: 'Structured vetting for qualified local & international investors and project owners.',
  },
  {
    icon: Handshake,
    title: 'Investor–Project Matching',
    desc: 'Sector- and region-based matchmaking across startups, SMEs, and industrial ventures.',
  },
  {
    icon: Globe2,
    title: '100 Countries · 1,000 Cities',
    desc: 'Cross-border deal coordination, NDAs, LOIs, and written collaboration agreements.',
  },
  {
    icon: Crown,
    title: 'Presidential VIP Priority',
    desc: 'Dedicated executive access to institutional investors and joint venture delegations.',
  },
];

export function InvestorCollaborationHomeSection({
  onOpenProgram,
}: InvestorCollaborationHomeSectionProps) {
  return (
    <section
      id="investor-collaboration-home"
      aria-labelledby="investor-collab-heading"
      className="bg-[#050f1e] text-white py-16 lg:py-22 border-y border-[#c59b38]/40"
    >
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-2xl border border-[#c59b38]/45 bg-gradient-to-br from-[#071529] via-[#0a1b34] to-[#050f1e] p-6 sm:p-9 lg:p-11 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center shadow-[0_24px_55px_-20px_rgba(0,0,0,0.45)]">
          <div aria-hidden="true" className="wbc-gold-rule absolute inset-x-0 top-0" />
          {/* Left: High-resolution International Boardroom Image */}
          <div className="lg:col-span-6">
            <div className="relative rounded-xl overflow-hidden border border-[#c59b38]/45 bg-[#050f1e] aspect-[16/10] shadow-xl">
              <img
                src={investorBoardroomImg}
                alt="Global investors and business leaders collaborating over an international development project in a modern skyline boardroom"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          {/* Right: Editorial Program Overview & Direct Links */}
          <div className="lg:col-span-6 space-y-5">
            <div className="space-y-3">
              <p className="text-[11px] font-semibold text-[#ebd189] tracking-[0.18em] uppercase">
                Global Capital · Joint Ventures · Project Matching
              </p>
              <h2
                id="investor-collab-heading"
                className="font-display text-2xl sm:text-3xl lg:text-[2.4rem] font-semibold text-white leading-[1.15] tracking-tight"
              >
                Global Investor &amp; Project Collaboration Program
              </h2>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                A controlled, vetted project-matching platform operating through <strong className="text-white">8 clearly defined core services</strong> — connecting verified investors, entrepreneurs, startups, manufacturers, and project owners under written agreements and transparent administration.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
              {HIGHLIGHTS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="rounded-lg border border-white/12 bg-white/[0.04] p-3.5 space-y-1"
                  >
                    <div className="flex items-center gap-2 text-xs font-bold text-[#ebd189]">
                      <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{item.title}</span>
                    </div>
                    <p className="text-[11px] text-slate-300 leading-relaxed">{item.desc}</p>
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={onOpenProgram}
                className="inline-flex items-center gap-2 px-5 py-3 bg-[#c59b38] hover:bg-[#d9b65c] text-[#050f1e] text-xs sm:text-sm font-bold rounded-md transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Open Full Program Page</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <a
                href={portalLink('investor-collaboration')}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-5 py-3 border border-[#ebd189]/50 hover:border-[#ebd189] text-[#ebd189] hover:text-white text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap"
              >
                <span>Apply on WBC Portal</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
