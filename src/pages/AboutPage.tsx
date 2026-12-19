import { FileText } from 'lucide-react';
import { COMPANY } from '../data/company';
import { SafeImage } from '../components/SafeImage';
import type { PageRoute } from '../types';

interface AboutPageProps {
  onNavigate: (page: PageRoute) => void;
}

export function AboutPage({ onNavigate }: AboutPageProps) {
  return (
    <div className="bg-[#F8FAFC]">
      {/* Header band */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-8">
              <p className="text-xs font-semibold text-[#DC2626] mb-2">Company Profile</p>
              <h1
                className="font-display font-bold text-[#0F172A] tracking-tight leading-tight mb-4"
                style={{ fontSize: 'clamp(2rem, 3.4vw, 3rem)' }}
              >
                {COMPANY.name}
              </h1>
              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl mb-6">
                {COMPANY.secondaryTagline} Delivering genuine ABB electrical solutions, industrial automation systems, and reliable IT services across Bangladesh.
              </p>
              <div className="flex flex-wrap items-center gap-4">
                <a
                  href={COMPANY.profilePdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#0F172A] text-white text-sm font-semibold hover:bg-[#DC2626] transition-colors"
                >
                  <FileText className="w-4 h-4" aria-hidden="true" />
                  <span>Download Full Profile (PDF)</span>
                </a>
                <button
                  type="button"
                  onClick={() => onNavigate('contact')}
                  className="px-5 py-2.5 border border-slate-300 bg-white text-[#0F172A] text-sm font-semibold hover:border-[#0F172A] transition-colors cursor-pointer"
                >
                  Contact Our Team
                </button>
              </div>
            </div>
            <div className="lg:col-span-4 flex justify-start lg:justify-end">
              <div className="bg-white border border-slate-200 p-6 w-52 h-52 flex items-center justify-center">
                <img
                  src={COMPANY.logoUrl}
                  alt="SM Corporation & IT Solution official emblem"
                  className="w-full h-full object-contain"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Corporate Identity Table */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5">
            <h2 className="font-display text-2xl font-bold text-[#0F172A] mb-4">
              Corporate Identity
            </h2>
            <div className="bg-white border border-slate-200 overflow-hidden">
              <table className="w-full text-left border-collapse">
                <tbody>
                  {COMPANY.identityRows.map((row) => (
                    <tr key={row.category} className="border-b border-slate-200 last:border-b-0">
                      <th
                        scope="row"
                        className="py-3.5 px-4 text-xs font-semibold text-slate-500 bg-slate-50 w-2/5 align-top"
                      >
                        {row.category}
                      </th>
                      <td className="py-3.5 px-4 text-sm font-medium text-[#0F172A]">
                        {row.description}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="lg:col-span-7">
            <h2 className="font-display text-2xl font-bold text-[#0F172A] mb-4">
              Company Overview
            </h2>
            <div className="space-y-4 text-base text-slate-700 leading-relaxed mb-8">
              {COMPANY.overview.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>
            <div className="bg-white border border-slate-200 p-6">
              <p className="text-xs font-semibold text-[#DC2626] mb-2">Our Vision</p>
              <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                {COMPANY.vision}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Mission Commitments (7-item clean editorial list) */}
      <section className="bg-white border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-medium text-slate-500 mb-2">Our Mission</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A] tracking-tight">
              Seven Commitments Guiding Every Project
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-8">
            {COMPANY.missionPoints.map((point) => (
              <div key={point.index} className="border-t border-slate-200 pt-5">
                <p className="font-mono text-xs font-semibold text-[#DC2626] mb-2 tabular-nums">
                  {point.index}
                </p>
                <h3 className="text-base font-semibold text-[#0F172A] mb-1.5">
                  {point.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">{point.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Core Values with authentic PDF imagery */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-medium text-slate-500 mb-2">Core Values</p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A] tracking-tight">
            Built on Trust, Technical Integrity &amp; Support
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {COMPANY.coreValues.map((val, idx) => (
            <article key={val.title} className="bg-white border border-slate-200 overflow-hidden flex flex-col">
              <div className="h-48 bg-slate-50 border-b border-slate-100 overflow-hidden">
                <SafeImage
                  src={val.image}
                  alt={val.title}
                  className={`w-full h-full ${idx === 0 ? 'object-contain p-4 bg-white' : 'object-cover'}`}
                />
              </div>
              <div className="p-6">
                <h3 className="text-base font-semibold text-[#0F172A] mb-2">{val.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{val.description}</p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
