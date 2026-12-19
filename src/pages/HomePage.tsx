import { ArrowRight, FileText } from 'lucide-react';
import { COMPANY } from '../data/company';
import { OFFICIAL_CATALOG } from '../data/catalog';
import { SafeImage } from '../components/SafeImage';
import { formatBdt } from '../utils/marketplace';
import type { MarketplaceProduct, PageRoute, ProductCategory } from '../types';

interface HomePageProps {
  onNavigate: (page: PageRoute, category?: 'All' | ProductCategory) => void;
  onAddToCart: (product: MarketplaceProduct) => void;
  onSelectProduct: (product: MarketplaceProduct) => void;
}

export function HomePage({ onNavigate, onAddToCart, onSelectProduct }: HomePageProps) {
  const featured = OFFICIAL_CATALOG.slice(0, 3);

  return (
    <div className="bg-[#F8FAFC]">
      {/* Section 1: Hero split with balanced visual presence */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs font-semibold text-[#DC2626] mb-3 tracking-wide">
                {COMPANY.partnerStatus} · Dhaka, Bangladesh
              </p>
              <h1
                className="font-display font-bold text-[#0F172A] tracking-tight leading-[1.08] mb-5"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.65rem)' }}
              >
                Powering Progress. Connecting the Future.
              </h1>
              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl mb-8">
                Genuine ABB electrical protection devices, industrial automation control panels, and enterprise IT infrastructure—ready to buy, sell, or source with dependable nationwide technical support.
              </p>
              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onNavigate('buy', 'All')}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#DC2626] text-white text-sm font-semibold hover:bg-[#B91C1C] transition-colors cursor-pointer"
                >
                  <span>Explore Buy Marketplace</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('sell')}
                  className="inline-flex items-center justify-center px-6 py-3 border border-slate-300 bg-white text-[#0F172A] text-sm font-semibold hover:border-[#0F172A] transition-colors cursor-pointer"
                >
                  Sell Equipment
                </button>
              </div>
            </div>

            <div className="lg:col-span-6 min-h-[300px] lg:min-h-[420px]">
              <div className="w-full h-full border border-slate-200 bg-slate-100 overflow-hidden">
                <SafeImage
                  src={COMPANY.images.industrialPanel}
                  alt="SM Corporation industrial automation switchboard and VFD control panel"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Full-width factual corporate strip directly under the hero split */}
        <div className="border-t border-slate-200 bg-[#F8FAFC]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
            <div className="py-5 pr-4 lg:pr-6">
              <p className="text-xs text-slate-500 mb-1">Authorized Brand</p>
              <p className="text-sm font-semibold text-[#0F172A]">ABB Business Partner</p>
            </div>
            <div className="py-5 px-0 sm:px-4 lg:px-6">
              <p className="text-xs text-slate-500 mb-1">Service Coverage</p>
              <p className="text-sm font-semibold text-[#0F172A]">Nationwide Bangladesh</p>
            </div>
            <div className="py-5 pr-4 lg:px-6">
              <p className="text-xs text-slate-500 mb-1">Support Approach</p>
              <p className="text-sm font-semibold text-[#0F172A]">On-Call Technical Service</p>
            </div>
            <div className="py-5 px-0 sm:px-4 lg:pl-6">
              <p className="text-xs text-slate-500 mb-1">Head Office</p>
              <p className="text-sm font-semibold text-[#0F172A]">Zigatola, Dhaka-1209</p>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Featured Equipment (3-column uniform retail grid) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-medium text-slate-500 mb-2">Direct Supply</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A] tracking-tight">
              Featured ABB &amp; Electrical Equipment
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('buy', 'All')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F172A] hover:text-[#DC2626] transition-colors cursor-pointer self-start sm:self-auto"
          >
            <span>View Full Catalog</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {featured.map((item) => (
            <article
              key={item.id}
              className="group bg-white border border-slate-200 flex flex-col transition-shadow hover:shadow-sm"
            >
              <button
                type="button"
                onClick={() => onSelectProduct(item)}
                className="block w-full aspect-[4/3] bg-white border-b border-slate-100 overflow-hidden cursor-pointer text-left"
              >
                <SafeImage
                  src={item.imageUrl}
                  alt={item.title}
                  className={`w-full h-full transition-transform duration-200 group-hover:scale-[1.03] ${
                    item.imageUrl.includes('abb-') ? 'object-contain p-4 bg-white' : 'object-cover'
                  }`}
                />
              </button>
              <div className="p-6 flex flex-col flex-1">
                <p className="text-xs text-slate-500 mb-2">
                  <span>{item.brand}</span>
                  <span aria-hidden="true"> · </span>
                  <span>{item.category}</span>
                  <span aria-hidden="true"> · </span>
                  <span className="text-[#15803D] font-medium">In Stock</span>
                </p>
                <button
                  type="button"
                  onClick={() => onSelectProduct(item)}
                  className="text-left text-base font-semibold text-[#0F172A] hover:text-[#DC2626] transition-colors mb-3 cursor-pointer"
                >
                  {item.title}
                </button>
                <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                  <span className="font-mono text-base font-semibold text-[#0F172A] tabular-nums">
                    {formatBdt(item.priceBdt)}
                  </span>
                  <button
                    type="button"
                    onClick={() => onAddToCart(item)}
                    className="px-4 py-2 text-xs font-semibold bg-[#0F172A] text-white hover:bg-[#DC2626] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Add to Cart
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Section 3: Asymmetric Core Business Areas Bento Grid */}
      <section className="bg-white border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-medium text-slate-500 mb-2">Business Areas</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A] tracking-tight mb-3">
              Integrated Electrical, Automation &amp; IT Capabilities
            </h2>
            <p className="text-base text-slate-600 leading-relaxed">
              We bring together authorized industrial electrical distribution and practical information technology engineering for factories, commercial buildings, and institutions across Bangladesh.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {COMPANY.businessAreas.map((area, idx) => {
              const wide = idx === 0 || idx === 3;
              return (
                <article
                  key={area.number}
                  className={`border border-slate-200 bg-[#F8FAFC] overflow-hidden flex flex-col ${
                    wide ? 'lg:col-span-2 md:flex-row' : 'lg:col-span-1'
                  }`}
                >
                  <div
                    className={`bg-white border-slate-200 overflow-hidden shrink-0 ${
                      wide ? 'md:w-1/2 md:border-r border-b md:border-b-0 h-56 md:h-auto' : 'h-52 border-b'
                    }`}
                  >
                    <SafeImage
                      src={area.image}
                      alt={area.title}
                      className={`w-full h-full ${idx === 0 ? 'object-contain p-4' : 'object-cover'}`}
                    />
                  </div>
                  <div className="p-6 flex flex-col justify-between flex-1">
                    <div>
                      <h3 className="font-display text-lg font-bold text-[#0F172A] mb-2">
                        {area.number}. {area.title}
                      </h3>
                      <p className="text-sm text-slate-600 leading-relaxed mb-4">
                        {area.description}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 mb-4">{area.highlights}</p>
                      <button
                        type="button"
                        onClick={() => onNavigate('buy', area.category)}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#DC2626] hover:text-[#991B1B] transition-colors cursor-pointer"
                      >
                        <span>Browse {area.category}</span>
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 4: Corporate Identity & Action CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center bg-[#0F172A] text-white p-8 sm:p-12">
          <div className="lg:col-span-7">
            <p className="text-xs font-medium text-slate-400 mb-2">Our Promise</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight mb-4">
              {COMPANY.motto}
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl mb-7">
              {COMPANY.promise}
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="px-5 py-2.5 bg-[#DC2626] text-white text-sm font-semibold hover:bg-[#B91C1C] transition-colors cursor-pointer"
              >
                Request Quotation
              </button>
              <button
                type="button"
                onClick={() => onNavigate('about')}
                className="px-5 py-2.5 border border-slate-600 text-white text-sm font-semibold hover:border-white transition-colors cursor-pointer"
              >
                Read Company Profile
              </button>
              <a
                href={COMPANY.profilePdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-300 hover:text-white transition-colors"
              >
                <FileText className="w-4 h-4" aria-hidden="true" />
                <span>Download PDF</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-5 h-64 sm:h-72 overflow-hidden border border-slate-700">
            <SafeImage
              src={COMPANY.images.engineerDiagnostics}
              alt="Field engineer performing electrical switchgear diagnostics"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
