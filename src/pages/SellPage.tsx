import { useState, type FormEvent } from 'react';
import { CheckCircle2, Trash2 } from 'lucide-react';
import { SELLER_IMAGE_PRESETS } from '../data/catalog';
import { useFirebase } from '../context/FirebaseContext';
import { createListing, deleteListing, setListingStatus } from '../services/firestoreService';
import { formatBdt, validateListingInput } from '../utils/marketplace';
import type {
  ListingFormInput,
  MarketplaceProduct,
  ProductCategory,
  ProductCondition,
} from '../types';

interface SellPageProps {
  myListings: MarketplaceProduct[];
  loadingMine: boolean;
  onListingCreated: (listing: MarketplaceProduct) => void;
  onListingUpdated: () => void;
  onViewInMarketplace: () => void;
}

const DEFAULT_FORM: ListingFormInput = {
  title: '',
  category: 'ABB Electrical',
  brand: 'ABB',
  condition: 'New',
  priceBdt: '',
  quantity: '1',
  location: 'Dhaka',
  description: '',
  specs: '',
  imageUrl: SELLER_IMAGE_PRESETS[0].url,
};

export function SellPage({
  myListings,
  loadingMine,
  onListingCreated,
  onListingUpdated,
  onViewInMarketplace,
}: SellPageProps) {
  const { user, signInWithGoogle, authBusy } = useFirebase();
  const [form, setForm] = useState<ListingFormInput>(DEFAULT_FORM);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [createdTitle, setCreatedTitle] = useState<string | null>(null);
  const [actionBusyId, setActionBusyId] = useState<string | null>(null);

  const updateField = <K extends keyof ListingFormInput>(field: K, value: ListingFormInput[K]) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (error) setError(null);
    if (createdTitle) setCreatedTitle(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const validationErr = validateListingInput(form);
    if (validationErr) {
      setError(validationErr);
      return;
    }
    if (!user) {
      setError('Please sign in with Google below to publish your listing to the Buy marketplace.');
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const created = await createListing(user, form);
      onListingCreated(created);
      setCreatedTitle(created.title);
      setForm(DEFAULT_FORM);
    } catch {
      setError('Unable to publish your listing right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleMarkSold = async (id: string) => {
    setActionBusyId(id);
    try {
      await setListingStatus(id, 'sold');
      onListingUpdated();
    } catch {
      setError('Unable to update listing status right now.');
    } finally {
      setActionBusyId(null);
    }
  };

  const handleDelete = async (id: string) => {
    setActionBusyId(id);
    try {
      await deleteListing(id);
      onListingUpdated();
    } catch {
      setError('Unable to delete listing right now.');
    } finally {
      setActionBusyId(null);
    }
  };

  return (
    <div className="bg-[#F8FAFC] py-12 lg:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-semibold text-[#DC2626] mb-2">Sell Equipment</p>
          <h1
            className="font-display font-bold text-[#0F172A] tracking-tight mb-3"
            style={{ fontSize: 'clamp(1.9rem, 3.2vw, 2.75rem)' }}
          >
            List Electrical &amp; IT Stock for Free
          </h1>
          <p className="text-base text-slate-600 leading-relaxed">
            Publish genuine circuit breakers, surplus automation panels, switchgear, or IT hardware directly to the SM Corporation marketplace.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Publish Listing Form */}
          <div className="lg:col-span-7 bg-white border border-slate-200 p-6 sm:p-8">
            <h2 className="font-display text-xl font-bold text-[#0F172A] mb-1">
              Create a New Listing
            </h2>
            <p className="text-sm text-slate-600 mb-6">
              Listings appear immediately on the Buy page. Public listings never display your personal phone number or email.
            </p>

            {createdTitle && (
              <div
                role="status"
                className="mb-6 p-4 bg-emerald-50 border border-emerald-200 text-emerald-900 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-semibold">Published to marketplace</p>
                    <p className="text-xs text-emerald-800">{createdTitle}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onViewInMarketplace}
                  className="text-xs font-semibold text-emerald-900 underline self-start sm:self-auto cursor-pointer"
                >
                  View on Buy page
                </button>
              </div>
            )}

            {error && (
              <div role="alert" className="mb-6 p-3.5 bg-red-50 border border-red-200 text-sm text-red-800">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div>
                <label htmlFor="sell-title" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Product Title *
                </label>
                <input
                  id="sell-title"
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => updateField('title', e.target.value)}
                  placeholder="e.g. ABB Tmax XT2 160A 3P MCCB"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 bg-white text-[#0F172A] focus:border-[#0F172A] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="sell-cat" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Category
                  </label>
                  <select
                    id="sell-cat"
                    value={form.category}
                    onChange={(e) => updateField('category', e.target.value as ProductCategory)}
                    className="w-full px-3 py-2.5 text-sm border border-slate-300 bg-white focus:border-[#0F172A] focus:outline-none"
                  >
                    <option value="ABB Electrical">ABB Electrical</option>
                    <option value="Industrial Automation">Industrial Automation</option>
                    <option value="Switchgear & Panels">Switchgear &amp; Panels</option>
                    <option value="IT Solutions">IT Solutions</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="sell-brand" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Brand *
                  </label>
                  <input
                    id="sell-brand"
                    type="text"
                    required
                    value={form.brand}
                    onChange={(e) => updateField('brand', e.target.value)}
                    placeholder="ABB"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 bg-white focus:border-[#0F172A] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="sell-cond" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Condition
                  </label>
                  <select
                    id="sell-cond"
                    value={form.condition}
                    onChange={(e) => updateField('condition', e.target.value as ProductCondition)}
                    className="w-full px-3 py-2.5 text-sm border border-slate-300 bg-white focus:border-[#0F172A] focus:outline-none"
                  >
                    <option value="New">New</option>
                    <option value="Refurbished">Refurbished</option>
                    <option value="Used - Tested">Used - Tested</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="sell-price" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Price (BDT) *
                  </label>
                  <input
                    id="sell-price"
                    type="number"
                    min="1"
                    required
                    value={form.priceBdt}
                    onChange={(e) => updateField('priceBdt', e.target.value)}
                    placeholder="e.g. 24500"
                    className="w-full px-3.5 py-2.5 text-sm font-mono border border-slate-300 bg-white focus:border-[#0F172A] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="sell-qty" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Quantity *
                  </label>
                  <input
                    id="sell-qty"
                    type="number"
                    min="1"
                    step="1"
                    required
                    value={form.quantity}
                    onChange={(e) => updateField('quantity', e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm font-mono border border-slate-300 bg-white focus:border-[#0F172A] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="sell-loc" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    City / Location *
                  </label>
                  <input
                    id="sell-loc"
                    type="text"
                    required
                    value={form.location}
                    onChange={(e) => updateField('location', e.target.value)}
                    placeholder="Dhaka"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 bg-white focus:border-[#0F172A] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="sell-specs" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Key Technical Specs (optional)
                </label>
                <input
                  id="sell-specs"
                  type="text"
                  value={form.specs}
                  onChange={(e) => updateField('specs', e.target.value)}
                  placeholder="e.g. 160A · 3-Pole · 36kA · 415V AC"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 bg-white focus:border-[#0F172A] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="sell-desc" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Description *
                </label>
                <textarea
                  id="sell-desc"
                  rows={4}
                  required
                  value={form.description}
                  onChange={(e) => updateField('description', e.target.value)}
                  placeholder="Describe item condition, warranty status, testing history, or packaging..."
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 bg-white focus:border-[#0F172A] focus:outline-none resize-y"
                />
              </div>

              <div>
                <label htmlFor="sell-img" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Product Category Photo
                </label>
                <select
                  id="sell-img"
                  value={form.imageUrl}
                  onChange={(e) => updateField('imageUrl', e.target.value)}
                  className="w-full px-3 py-2.5 text-sm border border-slate-300 bg-white focus:border-[#0F172A] focus:outline-none"
                >
                  {SELLER_IMAGE_PRESETS.map((preset) => (
                    <option key={preset.url} value={preset.url}>
                      {preset.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-3 bg-[#DC2626] text-white text-sm font-semibold hover:bg-[#B91C1C] transition-colors disabled:opacity-60 cursor-pointer"
                >
                  {submitting ? 'Publishing...' : 'Publish Listing'}
                </button>
                {!user && (
                  <button
                    type="button"
                    disabled={authBusy}
                    onClick={() => void signInWithGoogle()}
                    className="px-5 py-3 border border-slate-300 bg-white text-sm font-semibold text-[#0F172A] hover:border-[#0F172A] transition-colors cursor-pointer"
                  >
                    {authBusy ? 'Signing in...' : 'Sign In with Google'}
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* Seller Guide & My Listings Sidebar */}
          <aside className="lg:col-span-5 space-y-6">
            <div className="bg-white border border-slate-200 p-6">
              <h2 className="font-display text-lg font-bold text-[#0F172A] mb-3">
                How Selling Works
              </h2>
              <ol className="space-y-3.5 text-sm text-slate-600">
                <li className="flex items-start gap-2.5">
                  <span className="font-mono text-xs font-semibold text-[#DC2626] mt-0.5 shrink-0">01.</span>
                  <span>Sign in free with one click using your Google account.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-mono text-xs font-semibold text-[#DC2626] mt-0.5 shrink-0">02.</span>
                  <span>Enter equipment specs, condition, stock count, and asking price in BDT.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-mono text-xs font-semibold text-[#DC2626] mt-0.5 shrink-0">03.</span>
                  <span>Your listing publishes straight to the Buy marketplace where verified buyers place orders.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-mono text-xs font-semibold text-[#DC2626] mt-0.5 shrink-0">04.</span>
                  <span>Mark items as sold or remove them anytime from your dashboard below.</span>
                </li>
              </ol>
            </div>

            <div className="bg-white border border-slate-200 p-6">
              <h2 className="font-display text-lg font-bold text-[#0F172A] mb-4">
                Your Active Listings
              </h2>
              {!user ? (
                <p className="text-sm text-slate-500">
                  Sign in to view and manage equipment you have listed for sale.
                </p>
              ) : loadingMine ? (
                <p className="text-sm text-slate-500">Loading your listings...</p>
              ) : myListings.length === 0 ? (
                <p className="text-sm text-slate-500">
                  You have not published any listings yet. Use the form on the left to list your first item.
                </p>
              ) : (
                <ul className="divide-y divide-slate-200">
                  {myListings.map((item) => (
                    <li key={item.id} className="py-3.5 first:pt-0 last:pb-0">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#0F172A] truncate">
                            {item.title}
                          </p>
                          <p className="text-xs text-slate-500 mt-0.5 font-mono tabular-nums">
                            {formatBdt(item.priceBdt)} · Qty {item.quantity} ·{' '}
                            <span
                              className={
                                item.status === 'active'
                                  ? 'text-[#15803D] font-sans font-medium'
                                  : 'text-slate-500 font-sans'
                              }
                            >
                              {item.status === 'active' ? 'Active' : item.status === 'sold' ? 'Sold' : 'Removed'}
                            </span>
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          {item.status === 'active' && (
                            <button
                              type="button"
                              disabled={actionBusyId === item.id}
                              onClick={() => void handleMarkSold(item.id)}
                              className="px-2.5 py-1 text-xs font-medium border border-slate-300 text-slate-700 hover:border-[#0F172A] cursor-pointer"
                            >
                              Mark Sold
                            </button>
                          )}
                          <button
                            type="button"
                            disabled={actionBusyId === item.id}
                            onClick={() => void handleDelete(item.id)}
                            aria-label={`Delete listing ${item.title}`}
                            className="p-1.5 text-slate-400 hover:text-[#DC2626] cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
