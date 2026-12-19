import { FileText, Mail, MapPin, Phone } from 'lucide-react';
import { COMPANY } from '../data/company';
import type { PageRoute } from '../types';

interface FooterProps {
  onNavigate: (page: PageRoute) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="bg-[#0F172A] text-slate-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-slate-800">
          <div className="md:col-span-5">
            <div className="flex items-center gap-3 mb-4">
              <div className="bg-white p-1.5 w-10 h-10 flex items-center justify-center shrink-0">
                <img
                  src={COMPANY.logoUrl}
                  alt="SM Corporation & IT Solution logo"
                  className="w-full h-full object-contain"
                />
              </div>
              <span className="font-display text-lg font-bold text-white tracking-tight">
                {COMPANY.name}
              </span>
            </div>
            <p className="text-sm text-slate-300 font-medium mb-2">
              {COMPANY.primaryTagline}
            </p>
            <p className="text-sm text-slate-400 leading-relaxed max-w-md mb-5">
              Authorized ABB business partner supplying genuine electrical protection devices, industrial automation systems, switchgear, and enterprise IT solutions across Bangladesh.
            </p>
            <a
              href={COMPANY.profilePdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm font-medium text-white hover:text-[#DC2626] transition-colors"
            >
              <FileText className="w-4 h-4" aria-hidden="true" />
              <span>Download Company Profile (PDF)</span>
            </a>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-sm font-semibold text-white mb-4">Navigation</h3>
            <ul className="space-y-2.5 text-sm">
              {(
                [
                  ['home', 'Home'],
                  ['buy', 'Buy Equipment'],
                  ['sell', 'Sell Equipment'],
                  ['about', 'Company Profile'],
                  ['contact', 'Contact & RFQ'],
                  ['signin', 'Sign In / Account'],
                ] as Array<[PageRoute, string]>
              ).map(([route, label]) => (
                <li key={route}>
                  <button
                    type="button"
                    onClick={() => onNavigate(route)}
                    className="text-slate-400 hover:text-white transition-colors cursor-pointer"
                  >
                    {label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4">
            <h3 className="text-sm font-semibold text-white mb-4">Contact Office</h3>
            <ul className="space-y-3 text-sm text-slate-300">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" aria-hidden="true" />
                <span>{COMPANY.address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
                <a href={COMPANY.phoneHref} className="hover:text-white transition-colors font-mono">
                  {COMPANY.phone}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
                <a href={COMPANY.emailHref} className="hover:text-white transition-colors">
                  {COMPANY.email}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} {COMPANY.name}. All rights reserved.</p>
          <p>{COMPANY.motto}</p>
        </div>
      </div>
    </footer>
  );
}
