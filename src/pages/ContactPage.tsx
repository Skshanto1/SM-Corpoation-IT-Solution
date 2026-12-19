import { useState, type FormEvent } from 'react';
import { CheckCircle2, FileText, Mail, MapPin, Phone } from 'lucide-react';
import { COMPANY } from '../data/company';
import { useFirebase } from '../context/FirebaseContext';
import { createInquiry } from '../services/firestoreService';
import { validateInquiryInput } from '../utils/marketplace';
import type { InquiryFormInput, InquiryRecord } from '../types';

interface ContactPageProps {
  onInquiryCreated: (inquiry: InquiryRecord) => void;
}

export function ContactPage({ onInquiryCreated }: ContactPageProps) {
  const { user, signInWithGoogle, authBusy } = useFirebase();
  const [form, setForm] = useState<InquiryFormInput>({
    senderName: user?.displayName || '',
    senderEmail: user?.email || '',
    senderPhone: '',
    company: '',
    subject: '',
    message: '',
  });
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const handleChange = (field: keyof InquiryFormInput, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (error) setError(null);
    if (submittedRef) setSubmittedRef(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const validationErr = validateInquiryInput(form);
    if (validationErr) {
      setError(validationErr);
      return;
    }

    if (!user) {
      setError('Please sign in with Google below to save your inquiry directly to our request desk.');
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const record = await createInquiry(user, form);
      onInquiryCreated(record);
      setSubmittedRef(record.id);
      setForm({
        senderName: user.displayName || '',
        senderEmail: user.email || '',
        senderPhone: '',
        company: '',
        subject: '',
        message: '',
      });
    } catch {
      setError('Unable to submit your inquiry right now. Please try again or call us directly.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#F8FAFC] py-12 lg:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-semibold text-[#DC2626] mb-2">Contact &amp; RFQ</p>
          <h1
            className="font-display font-bold text-[#0F172A] tracking-tight mb-3"
            style={{ fontSize: 'clamp(2rem, 3.2vw, 2.75rem)' }}
          >
            Speak With Our Electrical &amp; IT Desk
          </h1>
          <p className="text-base text-slate-600 leading-relaxed">
            Request product pricing, ABB switchgear specifications, industrial automation consultation, or nationwide delivery timelines.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Office details column */}
          <aside className="lg:col-span-5 bg-[#0F172A] text-white p-8 space-y-6">
            <div>
              <h2 className="font-display text-xl font-bold mb-2">{COMPANY.name}</h2>
              <p className="text-sm text-slate-300">{COMPANY.secondaryTagline}</p>
            </div>

            <div className="space-y-4 pt-4 border-t border-slate-800 text-sm">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#DC2626] mt-0.5 shrink-0" aria-hidden="true" />
                <div>
                  <p className="text-xs text-slate-400 mb-0.5">Head Office</p>
                  <p className="text-white">{COMPANY.address}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-[#DC2626] mt-0.5 shrink-0" aria-hidden="true" />
                <div>
                  <p className="text-xs text-slate-400 mb-0.5">Direct Phone / On-Call Support</p>
                  <a href={COMPANY.phoneHref} className="font-mono text-white hover:underline">
                    {COMPANY.phone}
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-[#DC2626] mt-0.5 shrink-0" aria-hidden="true" />
                <div>
                  <p className="text-xs text-slate-400 mb-0.5">Email Desk</p>
                  <a href={COMPANY.emailHref} className="text-white hover:underline">
                    {COMPANY.email}
                  </a>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-800 space-y-3">
              <p className="text-xs text-slate-400">Nationwide Supply &amp; After-Sales Support</p>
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
          </aside>

          {/* Inquiry form column */}
          <div className="lg:col-span-7 bg-white border border-slate-200 p-6 sm:p-8">
            <h2 className="font-display text-xl font-bold text-[#0F172A] mb-1">
              Submit a Quotation or Technical Inquiry
            </h2>
            <p className="text-sm text-slate-600 mb-6">
              Our engineers respond with authentic ABB pricing, lead times, and datasheet support.
            </p>

            {submittedRef && (
              <div
                role="status"
                className="mb-6 p-4 bg-emerald-50 border border-emerald-200 text-emerald-900 flex items-start gap-3"
              >
                <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="text-sm font-semibold">Inquiry received successfully</p>
                  <p className="text-xs text-emerald-800 mt-0.5 font-mono">
                    Reference ID: {submittedRef}
                  </p>
                </div>
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="mb-6 p-3.5 bg-red-50 border border-red-200 text-sm text-red-800"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="inq-name" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Full Name *
                  </label>
                  <input
                    id="inq-name"
                    type="text"
                    required
                    value={form.senderName}
                    onChange={(e) => handleChange('senderName', e.target.value)}
                    placeholder="e.g. Tariqul Islam"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 bg-white text-[#0F172A] focus:border-[#0F172A] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="inq-company" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Company / Organization
                  </label>
                  <input
                    id="inq-company"
                    type="text"
                    value={form.company}
                    onChange={(e) => handleChange('company', e.target.value)}
                    placeholder="e.g. Bengal Textiles Ltd."
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 bg-white text-[#0F172A] focus:border-[#0F172A] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="inq-email" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Email Address *
                  </label>
                  <input
                    id="inq-email"
                    type="email"
                    required
                    value={form.senderEmail}
                    onChange={(e) => handleChange('senderEmail', e.target.value)}
                    placeholder="name@company.com"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 bg-white text-[#0F172A] focus:border-[#0F172A] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="inq-phone" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Phone Number *
                  </label>
                  <input
                    id="inq-phone"
                    type="tel"
                    required
                    value={form.senderPhone}
                    onChange={(e) => handleChange('senderPhone', e.target.value)}
                    placeholder="+880 1XXX XXXXXX"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 bg-white text-[#0F172A] focus:border-[#0F172A] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="inq-subject" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Subject / Equipment Required *
                </label>
                <input
                  id="inq-subject"
                  type="text"
                  required
                  value={form.subject}
                  onChange={(e) => handleChange('subject', e.target.value)}
                  placeholder="e.g. ABB 1600A Emax 2 ACB Bulk Quote"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 bg-white text-[#0F172A] focus:border-[#0F172A] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="inq-message" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Project Details &amp; Quantity *
                </label>
                <textarea
                  id="inq-message"
                  rows={5}
                  required
                  value={form.message}
                  onChange={(e) => handleChange('message', e.target.value)}
                  placeholder="Share amperage, pole count, panel scope, or delivery city..."
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 bg-white text-[#0F172A] focus:border-[#0F172A] focus:outline-none resize-y"
                />
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-3 bg-[#DC2626] text-white text-sm font-semibold hover:bg-[#B91C1C] transition-colors disabled:opacity-60 cursor-pointer"
                >
                  {submitting ? 'Submitting...' : 'Submit Inquiry'}
                </button>
                {!user && (
                  <button
                    type="button"
                    disabled={authBusy}
                    onClick={() => void signInWithGoogle()}
                    className="px-5 py-3 border border-slate-300 bg-white text-[#0F172A] text-sm font-semibold hover:border-[#0F172A] transition-colors cursor-pointer"
                  >
                    {authBusy ? 'Signing in...' : 'Sign In with Google'}
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
