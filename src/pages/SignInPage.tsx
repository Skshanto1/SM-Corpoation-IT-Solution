import { useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, LogOut, ShieldCheck, Trash2 } from 'lucide-react';
import { COMPANY } from '../data/company';
import { useFirebase } from '../context/FirebaseContext';
import {
  cancelMyOrder,
  deleteListing,
  fetchUserProfile,
  setListingStatus,
  updateUserProfile,
} from '../services/firestoreService';
import { formatBdt } from '../utils/marketplace';
import type { InquiryRecord, MarketplaceProduct, OrderRecord, PageRoute } from '../types';

interface SignInPageProps {
  myListings: MarketplaceProduct[];
  myOrders: OrderRecord[];
  myInquiries: InquiryRecord[];
  onRefreshAccountData: () => void;
  onNavigate: (page: PageRoute) => void;
}

export function SignInPage({
  myListings,
  myOrders,
  myInquiries,
  onRefreshAccountData,
  onNavigate,
}: SignInPageProps) {
  const { user, authReady, authBusy, authError, clearAuthError, signInWithGoogle, signOutUser } =
    useFirebase();
  const [tab, setTab] = useState<'profile' | 'orders' | 'listings' | 'inquiries'>('orders');
  const [profileForm, setProfileForm] = useState({
    displayName: '',
    phone: '',
    company: '',
    address: '',
  });
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileSaved, setProfileSaved] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    let active = true;
    void fetchUserProfile(user.uid)
      .then((profile) => {
        if (!active) return;
        setProfileForm({
          displayName: profile?.displayName || user.displayName || '',
          phone: profile?.phone || '',
          company: profile?.company || '',
          address: profile?.address || '',
        });
      })
      .catch(() => {
        if (!active) return;
        setProfileForm((prev) => ({
          ...prev,
          displayName: prev.displayName || user.displayName || '',
        }));
      });
    return () => {
      active = false;
    };
  }, [user]);

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!profileForm.displayName.trim()) {
      setActionError('Display name is required.');
      return;
    }
    setSavingProfile(true);
    setActionError(null);
    setProfileSaved(false);
    try {
      await updateUserProfile(user.uid, profileForm);
      setProfileSaved(true);
    } catch {
      setActionError('Unable to save profile changes right now.');
    } finally {
      setSavingProfile(false);
    }
  };

  if (!authReady) {
    return (
      <div className="bg-[#F8FAFC] min-h-[70vh] flex items-center justify-center">
        <p className="text-sm text-slate-500">Checking account status...</p>
      </div>
    );
  }

  // Signed-out Sign-In screen
  if (!user) {
    return (
      <div className="bg-[#F8FAFC] min-h-[75vh] py-14 lg:py-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 bg-white border border-slate-200 overflow-hidden">
            {/* Left corporate brand panel */}
            <div className="lg:col-span-6 bg-[#0F172A] text-white p-8 sm:p-12 flex flex-col justify-between">
              <div>
                <div className="bg-white p-2 w-14 h-14 flex items-center justify-center mb-6">
                  <img
                    src={COMPANY.logoUrl}
                    alt="SM Corporation & IT Solution logo"
                    className="w-full h-full object-contain"
                  />
                </div>
                <p className="text-xs font-medium text-slate-400 mb-2">
                  {COMPANY.partnerStatus}
                </p>
                <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight mb-4">
                  One Account for Buying, Selling &amp; Technical Quotes
                </h1>
                <p className="text-sm text-slate-300 leading-relaxed mb-8">
                  Access your SM Corporation &amp; IT Solution marketplace portal to place orders, publish electrical or IT hardware for sale, and track quotation requests across Bangladesh.
                </p>
              </div>

              <ul className="space-y-3.5 text-sm text-slate-200 border-t border-slate-800 pt-6">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#DC2626] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>Place Cash on Delivery, Bank Transfer, or Corporate PO orders</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#DC2626] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>Publish and manage surplus or new equipment listings for free</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#DC2626] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>Keep your RFQ inquiries and delivery addresses synced securely</span>
                </li>
              </ul>
            </div>

            {/* Right sign-in action panel */}
            <div className="lg:col-span-6 p-8 sm:p-12 flex flex-col justify-center">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#15803D] mb-3">
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                <span>Free · One-Click Secure Sign-In</span>
              </div>
              <h2 className="font-display text-2xl font-bold text-[#0F172A] mb-2">
                Sign In to Your Account
              </h2>
              <p className="text-sm text-slate-600 mb-8 leading-relaxed">
                Continue with Google to sign in or create your free marketplace account immediately—no separate password required.
              </p>

              {authError && (
                <div
                  role="alert"
                  className="mb-5 p-3.5 bg-red-50 border border-red-200 text-sm text-red-800 flex items-start justify-between gap-3"
                >
                  <span>{authError}</span>
                  <button
                    type="button"
                    onClick={clearAuthError}
                    className="text-xs font-semibold underline cursor-pointer shrink-0"
                  >
                    Dismiss
                  </button>
                </div>
              )}

              <button
                type="button"
                disabled={authBusy}
                onClick={() => void signInWithGoogle()}
                className="w-full py-3.5 px-5 bg-[#0F172A] text-white text-sm font-semibold hover:bg-[#DC2626] transition-colors flex items-center justify-center gap-3 disabled:opacity-60 cursor-pointer"
              >
                <span className="bg-white text-[#0F172A] font-bold text-xs w-5 h-5 inline-flex items-center justify-center">
                  G
                </span>
                <span>{authBusy ? 'Signing in...' : 'Continue with Google'}</span>
              </button>

              <p className="text-xs text-slate-500 mt-6 leading-relaxed">
                Your contact information (phone, company, and shipping address) is strictly private to your account and SM Corporation &amp; IT Solution order desk.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Signed-in Account Dashboard
  return (
    <div className="bg-[#F8FAFC] min-h-[75vh] py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white border border-slate-200 p-6 sm:p-8 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#DC2626] mb-1">Member Account</p>
            <h1 className="font-display text-2xl font-bold text-[#0F172A]">
              {user.displayName || 'Marketplace Member'}
            </h1>
            <p className="text-sm text-slate-500">{user.email}</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('sell')}
              className="px-4 py-2 bg-[#DC2626] text-white text-xs font-semibold hover:bg-[#B91C1C] transition-colors cursor-pointer"
            >
              Sell Equipment
            </button>
            <button
              type="button"
              disabled={authBusy}
              onClick={() => void signOutUser()}
              className="inline-flex items-center gap-1.5 px-4 py-2 border border-slate-300 bg-white text-xs font-semibold text-[#0F172A] hover:border-[#0F172A] transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* Account tabs */}
        <div className="flex flex-wrap gap-2 mb-6" role="tablist" aria-label="Account sections">
          {(
            [
              ['orders', `My Orders (${myOrders.length})`],
              ['listings', `My Listings (${myListings.length})`],
              ['inquiries', `My Inquiries (${myInquiries.length})`],
              ['profile', 'Profile Settings'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              onClick={() => {
                setTab(id);
                setActionError(null);
                setProfileSaved(false);
              }}
              className={`px-4 py-2 text-xs font-semibold border whitespace-nowrap shrink-0 cursor-pointer ${
                tab === id
                  ? 'bg-[#0F172A] text-white border-[#0F172A]'
                  : 'bg-white text-slate-700 border-slate-300 hover:border-[#0F172A]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {actionError && (
          <div role="alert" className="mb-4 p-3 bg-red-50 border border-red-200 text-xs text-red-800">
            {actionError}
          </div>
        )}

        <div className="bg-white border border-slate-200 p-6 sm:p-8">
          {tab === 'orders' && (
            <div>
              <h2 className="font-display text-lg font-bold text-[#0F172A] mb-4">Order History</h2>
              {myOrders.length === 0 ? (
                <div className="py-10 text-center">
                  <p className="text-sm text-slate-600 mb-4">You have not placed any orders yet.</p>
                  <button
                    type="button"
                    onClick={() => onNavigate('buy')}
                    className="px-5 py-2.5 bg-[#0F172A] text-white text-xs font-semibold cursor-pointer"
                  >
                    Browse Buy Marketplace
                  </button>
                </div>
              ) : (
                <ul className="divide-y divide-slate-200">
                  {myOrders.map((order) => (
                    <li key={order.id} className="py-4 first:pt-0 last:pb-0">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                        <div>
                          <p className="font-mono text-xs text-slate-500">{order.id}</p>
                          <p className="text-sm font-semibold text-[#0F172A]">
                            {order.items.length} {order.items.length === 1 ? 'item' : 'items'} ·{' '}
                            <span className="font-mono tabular-nums">{formatBdt(order.totalBdt)}</span>
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-xs font-semibold text-slate-700 capitalize">
                            Status: {order.status}
                          </span>
                          {order.status === 'pending' && (
                            <button
                              type="button"
                              onClick={() => {
                                void cancelMyOrder(order.id)
                                  .then(() => onRefreshAccountData())
                                  .catch(() => setActionError('Could not cancel order.'));
                              }}
                              className="px-3 py-1 text-xs font-medium border border-slate-300 text-slate-700 hover:border-[#DC2626] hover:text-[#DC2626] cursor-pointer"
                            >
                              Cancel
                            </button>
                          )}
                        </div>
                      </div>
                      <p className="text-xs text-slate-600">
                        {order.paymentMethod} · {order.shippingAddress}, {order.city}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {tab === 'listings' && (
            <div>
              <h2 className="font-display text-lg font-bold text-[#0F172A] mb-4">Your Seller Listings</h2>
              {myListings.length === 0 ? (
                <div className="py-10 text-center">
                  <p className="text-sm text-slate-600 mb-4">No listings posted yet.</p>
                  <button
                    type="button"
                    onClick={() => onNavigate('sell')}
                    className="px-5 py-2.5 bg-[#0F172A] text-white text-xs font-semibold cursor-pointer"
                  >
                    Create First Listing
                  </button>
                </div>
              ) : (
                <ul className="divide-y divide-slate-200">
                  {myListings.map((item) => (
                    <li key={item.id} className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-[#0F172A]">{item.title}</p>
                        <p className="text-xs text-slate-500 font-mono tabular-nums mt-0.5">
                          {formatBdt(item.priceBdt)} · Qty {item.quantity} · {item.location} ·{' '}
                          <span className="font-sans capitalize">{item.status}</span>
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {item.status === 'active' && (
                          <button
                            type="button"
                            onClick={() => {
                              void setListingStatus(item.id, 'sold')
                                .then(() => onRefreshAccountData())
                                .catch(() => setActionError('Could not update listing.'));
                            }}
                            className="px-3 py-1.5 text-xs font-medium border border-slate-300 text-slate-700 hover:border-[#0F172A] cursor-pointer"
                          >
                            Mark Sold
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            void deleteListing(item.id)
                              .then(() => onRefreshAccountData())
                              .catch(() => setActionError('Could not delete listing.'));
                          }}
                          aria-label={`Delete ${item.title}`}
                          className="p-1.5 text-slate-400 hover:text-[#DC2626] cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {tab === 'inquiries' && (
            <div>
              <h2 className="font-display text-lg font-bold text-[#0F172A] mb-4">Quotation Inquiries</h2>
              {myInquiries.length === 0 ? (
                <div className="py-10 text-center">
                  <p className="text-sm text-slate-600 mb-4">You have no submitted inquiries yet.</p>
                  <button
                    type="button"
                    onClick={() => onNavigate('contact')}
                    className="px-5 py-2.5 bg-[#0F172A] text-white text-xs font-semibold cursor-pointer"
                  >
                    Submit an Inquiry
                  </button>
                </div>
              ) : (
                <ul className="divide-y divide-slate-200">
                  {myInquiries.map((inq) => (
                    <li key={inq.id} className="py-4 first:pt-0 last:pb-0">
                      <div className="flex items-center justify-between gap-3 mb-1">
                        <p className="text-sm font-semibold text-[#0F172A]">{inq.subject}</p>
                        <span className="text-xs font-medium text-slate-600 capitalize">
                          {inq.status}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 mb-1 line-clamp-2">{inq.message}</p>
                      <p className="font-mono text-xs text-slate-400">{inq.id}</p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {tab === 'profile' && (
            <form onSubmit={handleSaveProfile} className="max-w-lg space-y-4">
              <h2 className="font-display text-lg font-bold text-[#0F172A] mb-2">
                Profile &amp; Delivery Defaults
              </h2>
              {profileSaved && (
                <div role="status" className="p-3 bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700" aria-hidden="true" />
                  <span>Profile saved successfully.</span>
                </div>
              )}
              <div>
                <label htmlFor="pf-name" className="block text-xs font-semibold text-slate-700 mb-1">
                  Display Name
                </label>
                <input
                  id="pf-name"
                  type="text"
                  required
                  value={profileForm.displayName}
                  onChange={(e) => setProfileForm((prev) => ({ ...prev, displayName: e.target.value }))}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 focus:border-[#0F172A] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="pf-phone" className="block text-xs font-semibold text-slate-700 mb-1">
                  Phone Number
                </label>
                <input
                  id="pf-phone"
                  type="tel"
                  value={profileForm.phone}
                  onChange={(e) => setProfileForm((prev) => ({ ...prev, phone: e.target.value }))}
                  placeholder="+880 1XXX XXXXXX"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 focus:border-[#0F172A] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="pf-company" className="block text-xs font-semibold text-slate-700 mb-1">
                  Company Name
                </label>
                <input
                  id="pf-company"
                  type="text"
                  value={profileForm.company}
                  onChange={(e) => setProfileForm((prev) => ({ ...prev, company: e.target.value }))}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 focus:border-[#0F172A] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="pf-address" className="block text-xs font-semibold text-slate-700 mb-1">
                  Default Delivery Address
                </label>
                <textarea
                  id="pf-address"
                  rows={2}
                  value={profileForm.address}
                  onChange={(e) => setProfileForm((prev) => ({ ...prev, address: e.target.value }))}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 focus:border-[#0F172A] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={savingProfile}
                className="px-6 py-2.5 bg-[#0F172A] text-white text-sm font-semibold hover:bg-[#DC2626] transition-colors disabled:opacity-60 cursor-pointer"
              >
                {savingProfile ? 'Saving...' : 'Save Profile'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
