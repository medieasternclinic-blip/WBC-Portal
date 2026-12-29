import {
  AlertTriangle,
  ArrowLeft,
  ArrowUpRight,
  Building2,
  CheckCircle2,
  Globe2,
  GraduationCap,
  Handshake,
  ShieldCheck,
} from 'lucide-react';
import { portalLink } from '../data/wbcData';
import type { PageRoute } from '../data/programPagesData';
import { CONSULTANCY_NON_VISA_DISCLAIMER } from '../data/legalAndTermsData';

interface StudyAbroadPageProps {
  onBack: () => void;
  onNavigate?: (page: PageRoute) => void;
}

const PROVIDER_CATEGORIES = [
  {
    title: 'Universities, Colleges & Institutes',
    desc: 'International universities, technical institutes, language academies, and higher education campuses offering direct student admission guidance.',
  },
  {
    title: 'Study Abroad Service Providers',
    desc: 'Registered educational consultancies assisting students with program selection, admission checklists, scholarships, and institutional introductions.',
  },
  {
    title: 'Company Formation Consultants',
    desc: 'Licensed business setup specialists helping founders understand legal registration, local compliance, and cross-border company formation.',
  },
  {
    title: 'Immigration & Legal Consultancy Desks',
    desc: 'Independent, licensed legal and consultancy firms providing advisory guidance only. Members deal directly with verified firms under written terms.',
  },
];

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Universities & Providers Join WBC',
    desc: 'Educational institutes, Study Abroad desks, and licensed consultancy firms register as Official Service Providers through www.wbcportal.com.',
  },
  {
    step: '02',
    title: 'Joint Venture Country Coordination',
    desc: 'WBC Country Joint Venture partners connect local students with verified international institutes and guidance providers in their target countries.',
  },
  {
    step: '03',
    title: 'Students Connect Directly',
    desc: 'Students explore listed programs and receive direct consultancy introductions — transparently, with no middlemen promises.',
  },
  {
    step: '04',
    title: 'Strict Legal & Compliance Scope',
    desc: 'WBC facilitates introductions and advisory connections only. All formal applications, legal filings, and contracts happen directly with licensed institutions.',
  },
];

export function StudyAbroadPage({ onBack, onNavigate }: StudyAbroadPageProps) {
  return (
    <div className="bg-slate-50 min-h-screen">
      {/* Hero Banner */}
      <section className="bg-[#050f1e] text-white border-b border-[#c59b38]/40">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 space-y-6">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-sm sm:text-base font-bold text-[#ffcf33] hover:text-[#fff1a8] tracking-wide transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5 stroke-[2.5]" />
            <span>Back to Home</span>
          </button>

          <div className="max-w-4xl space-y-4">
            <p className="inline-flex items-center gap-2 text-xs font-semibold text-[#ebd189] tracking-wide uppercase">
              <GraduationCap className="w-4 h-4" />
              <span>Study Abroad · Universities · Consultancy Service Providers</span>
            </p>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-white leading-tight">
              WBC Study Abroad &amp; Consultancy Service Providers
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-3xl">
              Connecting students and entrepreneurs with verified universities, colleges, educational institutes, WBC Joint Venture companies, and licensed Study Abroad, Company Formation, and Immigration Consultancy Service Providers across countries worldwide.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href={portalLink('service-provider', { sector: 'study-abroad' })}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-md bg-[#c59b38] hover:bg-[#d9b65c] text-[#050f1e] text-xs sm:text-sm font-bold transition-colors"
              >
                <span>Register as Study Abroad Provider</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>
              <a
                href={portalLink('student-internship', { track: 'study-abroad' })}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-md bg-white/10 hover:bg-white/20 text-white border border-white/25 text-xs sm:text-sm font-semibold transition-colors"
              >
                <span>Student Inquiry on Portal</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>
              {onNavigate && (
                <button
                  type="button"
                  onClick={() => onNavigate('student-internship')}
                  className="inline-flex items-center gap-2 px-4 py-3 text-xs sm:text-sm font-semibold text-[#ebd189] hover:text-white underline underline-offset-4 cursor-pointer"
                >
                  <span>View Student Internship Program</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-12">
        {/* MANDATORY COMPLIANCE DISCLAIMER */}
        <section
          aria-label="Important Consultancy & Non-Visa Notice"
          className="rounded-xl bg-amber-50 border-2 border-amber-500 p-6 sm:p-7 flex items-start gap-4 shadow-sm"
        >
          <AlertTriangle className="w-6 h-6 text-amber-700 shrink-0 mt-0.5" />
          <div className="space-y-1.5">
            <h2 className="text-base sm:text-lg font-bold text-amber-950">
              Important Notice — Consultancy Guidance Only (No Visas / No Jobs)
            </h2>
            <p className="text-xs sm:text-sm text-amber-900 leading-relaxed font-medium">
              {CONSULTANCY_NON_VISA_DISCLAIMER}
            </p>
          </div>
        </section>

        {/* Service Provider Categories */}
        <section className="space-y-6">
          <div className="max-w-2xl">
            <p className="text-xs font-bold text-[#9f791e] uppercase tracking-wide mb-1">
              Accredited Partner Network
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0a1b34]">
              Who Can Join as a Service Provider
            </h2>
            <p className="text-sm text-slate-600 mt-2">
              Institutes, colleges, universities, and licensed consultancy firms across different countries can register to guide students and members through official WBC channels.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {PROVIDER_CATEGORIES.map((item) => (
              <div
                key={item.title}
                className="bg-white border border-slate-200 hover:border-[#c59b38] rounded-xl p-6 space-y-2.5 transition-colors shadow-sm"
              >
                <div className="flex items-center gap-2.5">
                  <Building2 className="w-5 h-5 text-[#9f791e] shrink-0" />
                  <h3 className="text-base font-bold text-[#0a1b34]">{item.title}</h3>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Joint Venture & Country Connections */}
        <section className="bg-[#0B1F3A] text-white rounded-xl p-7 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-3">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#ffcf33] uppercase tracking-wide">
              <Handshake className="w-4 h-4" />
              <span>Joint Venture Companies &amp; Global Institutes</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold leading-tight">
              Direct Connection Through WBC Joint Venture Companies
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Students can connect with WBC Joint Venture partner companies and accredited universities, colleges, and institutes in multiple countries. We onboard qualified institutions as Service Providers so students can speak directly with legitimate guidance desks.
            </p>
            <ul className="space-y-2 pt-2 text-xs sm:text-sm text-slate-200">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#ffcf33] shrink-0 mt-0.5" />
                <span>Direct introductions to verified universities, colleges, and institutes</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#ffcf33] shrink-0 mt-0.5" />
                <span>Guidance from licensed company-formation &amp; consultancy service providers</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#ffcf33] shrink-0 mt-0.5" />
                <span>Country-wise coordination through official WBC Joint Venture partners</span>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-5 bg-white/[0.06] border border-white/15 rounded-xl p-6 space-y-4">
            <div className="flex items-center gap-2 text-sm font-bold text-[#ffcf33]">
              <ShieldCheck className="w-5 h-5" />
              <span>Join the Study Abroad Network</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Are you a university, college, institute, or licensed consultancy firm? Register your organization on the official portal to receive student and member inquiries.
            </p>
            <div className="flex flex-col gap-2.5">
              <a
                href={portalLink('service-provider', { sector: 'study-abroad' })}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#c59b38] hover:bg-[#d9b65c] text-[#050f1e] text-xs font-bold rounded-md"
              >
                <span>Apply as Service Provider</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>
              <a
                href={portalLink('joint-venture')}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 border border-white/25 hover:border-[#ffcf33] text-white text-xs font-semibold rounded-md"
              >
                <Globe2 className="w-4 h-4 text-[#ffcf33]" />
                <span>Connect with Joint Venture Companies</span>
              </a>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="space-y-6">
          <h2 className="text-2xl sm:text-3xl font-bold text-[#0a1b34]">
            How the Study Abroad Facilitation Works
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {HOW_IT_WORKS.map((item) => (
              <div
                key={item.step}
                className="bg-white border border-slate-200 rounded-xl p-5 space-y-2"
              >
                <span className="font-mono text-xs font-bold text-[#9f791e]">{item.step}</span>
                <h3 className="text-sm font-bold text-[#0a1b34]">{item.title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
