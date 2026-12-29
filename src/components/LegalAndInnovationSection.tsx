import { AlertTriangle, ArrowUpRight, Lightbulb } from 'lucide-react';
import {
  CONSULTANCY_NON_VISA_DISCLAIMER,
  STUDENT_INNOVATION_FORUM,
} from '../data/legalAndTermsData';
import { portalLink } from '../data/wbcData';

interface LegalAndInnovationSectionProps {
  onOpenTermsPage: () => void;
  onOpenStudentInternship: () => void;
  onOpenStudyAbroad?: () => void;
}

export function LegalAndInnovationSection({
  onOpenStudentInternship,
  onOpenStudyAbroad,
}: LegalAndInnovationSectionProps) {
  return (
    <section id="innovation-forum" className="bg-[#f8f6f0] py-16 lg:py-22 border-b border-slate-200/80 scroll-mt-24">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* WBC Student Innovation & Investor Forum (Instructions + Registration Link) */}
        <div className="relative overflow-hidden bg-gradient-to-br from-[#050f1e] via-[#0a1b34] to-[#050f1e] text-white rounded-xl border border-[#c59b38]/40 p-7 sm:p-10 lg:p-12 flex flex-col lg:flex-row lg:items-start justify-between gap-8 shadow-[0_20px_45px_-28px_rgba(5,15,30,0.5)]">
          <div aria-hidden="true" className="wbc-gold-rule absolute inset-x-0 top-0" />
          <div className="space-y-3.5 max-w-3xl">
            <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#fccd6f]">
              <Lightbulb className="w-3.5 h-3.5 shrink-0" />
              <span>{STUDENT_INNOVATION_FORUM.subtitle}</span>
            </div>
            <h2 className="font-display text-2xl sm:text-[2.1rem] font-semibold text-white leading-[1.18]">
              {STUDENT_INNOVATION_FORUM.title}
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              {STUDENT_INNOVATION_FORUM.description}
            </p>
            <ol className="list-decimal list-inside space-y-1.5 text-xs sm:text-sm text-slate-200 pt-1">
              {STUDENT_INNOVATION_FORUM.instructions.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
            <p className="text-xs sm:text-sm font-semibold text-[#fccd6f] pt-1">
              {STUDENT_INNOVATION_FORUM.motto}
            </p>
          </div>
          <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-stretch gap-3 shrink-0 lg:min-w-[235px]">
            <a
              href={portalLink('student-innovation')}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#fccd6f] hover:bg-[#f2be56] text-[#050f1e] text-sm font-bold rounded-md transition-colors whitespace-nowrap"
            >
              <span>Register on Forum Form</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
            <button
              type="button"
              onClick={onOpenStudentInternship}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-white/10 hover:bg-white/15 text-white border border-white/20 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer"
            >
              <span>Student &amp; Youth Program</span>
            </button>
            {onOpenStudyAbroad && (
              <button
                type="button"
                onClick={onOpenStudyAbroad}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-white/10 hover:bg-white/15 text-[#fccd6f] border border-[#fccd6f]/40 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer"
              >
                <span>Study Abroad Providers</span>
              </button>
            )}
          </div>
        </div>

        {/* Mandatory Platform Guidance Disclaimer */}
        <div className="rounded-xl bg-[#fdfaf1] border border-[#c59b38]/55 p-4 sm:p-5 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-[#9f791e] shrink-0 mt-0.5" />
          <p className="text-xs sm:text-sm text-[#3a2d0a] leading-relaxed font-medium">
            {CONSULTANCY_NON_VISA_DISCLAIMER}
          </p>
        </div>
      </div>
    </section>
  );
}
