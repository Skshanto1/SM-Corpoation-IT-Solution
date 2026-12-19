import { useMemo, useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import { SafeImage } from '../components/SafeImage';
import {
  filterAndSortProducts,
  formatBdt,
  PRODUCT_CATEGORIES,
  type ProductSort,
} from '../utils/marketplace';
import type { MarketplaceProduct, PageRoute, ProductCategory } from '../types';

interface BuyPageProps {
  products: MarketplaceProduct[];
  loadingListings: boolean;
  initialCategory: 'All' | ProductCategory;
  onCategoryChange: (cat: 'All' | ProductCategory) => void;
  onAddToCart: (product: MarketplaceProduct) => void;
  onSelectProduct: (product: MarketplaceProduct) => void;
  onNavigate: (page: PageRoute) => void;
}

export function BuyPage({
  products,
  loadingListings,
  initialCategory,
  onCategoryChange,
  onAddToCart,
  onSelectProduct,
  onNavigate,
}: BuyPageProps) {
  const [query, setQuery] = useState('');
  const [sourceFilter, setSourceFilter] = useState<'all' | 'official' | 'community'>('all');
  const [sort, setSort] = useState<ProductSort>('featured');

  const visibleProducts = useMemo(
    () => filterAndSortProducts(products, query, initialCategory, sourceFilter, sort),
    [products, query, initialCategory, sourceFilter, sort],
  );

  return (
    <div className="bg-[#F8FAFC] min-h-[75vh]">
      {/* Header banner */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-3xl">
              <p className="text-xs font-semibold text-[#DC2626] mb-2">Buy Marketplace</p>
              <h1
                className="font-display font-bold text-[#0F172A] tracking-tight mb-2"
                style={{ fontSize: 'clamp(1.85rem, 3vw, 2.5rem)' }}
              >
                Electrical, Automation &amp; IT Equipment
              </h1>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Shop genuine ABB circuit breakers, switchgear panels, automation hardware, and IT racks—plus verified surplus listings from industry sellers.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('sell')}
              className="inline-flex items-center gap-2 px-5 py-2.5 border border-slate-300 bg-white text-sm font-semibold text-[#0F172A] hover:border-[#0F172A] transition-colors whitespace-nowrap shrink-0 self-start md:self-auto cursor-pointer"
            >
              <span>Want to sell equipment?</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {/* Toolbar: Search, Source Filter, Sort, Category Tabs */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-200">
          <div className="relative flex-1 max-w-md">
            <label htmlFor="buy-search" className="sr-only">
              Search products
            </label>
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="buy-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search ABB, MCCB, PLC, rack, Dhaka..."
              className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-300 bg-white text-[#0F172A] focus:border-[#0F172A] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center bg-slate-200/70 p-0.5" role="group" aria-label="Listing source filter">
              {(
                [
                  ['all', 'All'],
                  ['official', 'SM Official'],
                  ['community', 'Seller Listings'],
                ] as const
              ).map(([val, label]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setSourceFilter(val)}
                  className={`px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    sourceFilter === val
                      ? 'bg-white text-[#0F172A] shadow-xs'
                      : 'text-slate-600 hover:text-[#0F172A]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <label htmlFor="buy-sort" className="sr-only">
              Sort products
            </label>
            <select
              id="buy-sort"
              value={sort}
              onChange={(e) => setSort(e.target.value as ProductSort)}
              className="px-3 py-2 text-xs font-medium border border-slate-300 bg-white text-[#0F172A] focus:border-[#0F172A] focus:outline-none"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="newest">Sort: Newest</option>
            </select>
          </div>
        </div>

        {/* Category segmented buttons */}
        <div
          className="flex flex-wrap items-center gap-2 pt-5 pb-6"
          role="tablist"
          aria-label="Product categories"
        >
          {PRODUCT_CATEGORIES.map((cat) => {
            const active = initialCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onCategoryChange(cat)}
                className={`px-4 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer border ${
                  active
                    ? 'bg-[#0F172A] text-white border-[#0F172A]'
                    : 'bg-white text-slate-700 border-slate-300 hover:border-[#0F172A]'
                }`}
              >
                {cat}
              </button>
            );
          })}
          <span className="ml-auto text-xs text-slate-500 font-mono tabular-nums">
            {visibleProducts.length} {visibleProducts.length === 1 ? 'item' : 'items'}
            {loadingListings ? ' · Loading seller listings...' : ''}
          </span>
        </div>

        {/* Product Grid */}
        {visibleProducts.length === 0 ? (
          <div className="bg-white border border-slate-200 py-16 px-6 text-center">
            <h2 className="font-display text-lg font-bold text-[#0F172A] mb-2">
              No matching equipment found
            </h2>
            <p className="text-sm text-slate-600 mb-6">
              Try clearing your search query or switching to another category or source filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setSourceFilter('all');
                onCategoryChange('All');
              }}
              className="px-5 py-2.5 bg-[#0F172A] text-white text-xs font-semibold cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 pb-12">
            {visibleProducts.map((item) => {
              const isStudioCutout = item.imageUrl.includes('abb-');
              return (
                <article
                  key={item.id}
                  className="group bg-white border border-slate-200 flex flex-col transition-shadow hover:shadow-sm"
                >
                  <button
                    type="button"
                    onClick={() => onSelectProduct(item)}
                    className="block w-full aspect-[4/3] bg-slate-50 border-b border-slate-100 overflow-hidden cursor-pointer text-left"
                  >
                    <SafeImage
                      src={item.imageUrl}
                      alt={item.title}
                      className={`w-full h-full transition-transform duration-200 group-hover:scale-[1.03] ${
                        isStudioCutout ? 'object-contain p-4 bg-white' : 'object-cover'
                      }`}
                    />
                  </button>

                  <div className="p-6 flex flex-col flex-1">
                    <p className="text-xs text-slate-500 mb-2">
                      <span>{item.brand}</span>
                      <span aria-hidden="true"> · </span>
                      <span>{item.condition}</span>
                      <span aria-hidden="true"> · </span>
                      <span>{item.source === 'official' ? 'SM Official' : 'Seller'}</span>
                    </p>

                    <button
                      type="button"
                      onClick={() => onSelectProduct(item)}
                      className="text-left text-base font-semibold text-[#0F172A] hover:text-[#DC2626] transition-colors leading-snug mb-2 cursor-pointer"
                    >
                      {item.title}
                    </button>

                    <p className="text-xs text-slate-500 mb-4 line-clamp-2">
                      {item.specs || item.description}
                    </p>

                    <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                      <div>
                        <p className="font-mono text-base font-semibold text-[#0F172A] tabular-nums">
                          {formatBdt(item.priceBdt)}
                        </p>
                        <p className="text-xs text-slate-500">
                          {item.location} · <span className="text-[#15803D]">{item.quantity} in stock</span>
                        </p>
                      </div>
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
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
