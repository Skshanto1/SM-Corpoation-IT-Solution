import { useState, type FormEvent } from 'react';
import { CheckCircle2, Minus, Plus, Trash2, X } from 'lucide-react';
import { SafeImage } from './SafeImage';
import { useFirebase } from '../context/FirebaseContext';
import { createOrder } from '../services/firestoreService';
import { calculateCartTotals, formatBdt, validateCheckoutInput } from '../utils/marketplace';
import type { CartItem, CheckoutFormInput, OrderRecord, PaymentMethod } from '../types';

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQty: (id: string, nextQty: number) => void;
  onClearCart: () => void;
  onOrderCreated: (order: OrderRecord) => void;
}

export function CartDrawer({
  open,
  onClose,
  items,
  onUpdateQty,
  onClearCart,
  onOrderCreated,
}: CartDrawerProps) {
  const { user, signInWithGoogle, authBusy } = useFirebase();
  const [step, setStep] = useState<'cart' | 'checkout' | 'done'>('cart');
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState<CheckoutFormInput>({
    buyerName: user?.displayName || '',
    buyerPhone: '',
    shippingAddress: '',
    city: 'Dhaka',
    paymentMethod: 'Cash on Delivery',
    notes: '',
  });

  if (!open) return null;

  const totals = calculateCartTotals(items);

  const handleClose = () => {
    setError(null);
    if (step === 'done') setStep('cart');
    onClose();
  };

  const handlePlaceOrder = async (e: FormEvent) => {
    e.preventDefault();
    const validationErr = validateCheckoutInput(form, items.length);
    if (validationErr) {
      setError(validationErr);
      return;
    }

    if (!user) {
      setError('Please sign in with Google to confirm and track your order.');
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const order = await createOrder(user, form, items, totals.totalBdt);
      setConfirmedOrder(order);
      onOrderCreated(order);
      onClearCart();
      setStep('done');
    } catch {
      setError('Unable to place order right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Shopping cart">
      <button
        type="button"
        aria-label="Close cart backdrop"
        onClick={handleClose}
        className="fixed inset-0 bg-slate-900/50 cursor-pointer"
      />
      <div className="relative w-full max-w-md bg-white h-full flex flex-col border-l border-slate-200 z-10">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-[#0F172A]">
              {step === 'cart' && `Your Cart (${totals.itemCount})`}
              {step === 'checkout' && 'Checkout & Delivery'}
              {step === 'done' && 'Order Confirmed'}
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close shopping cart"
            className="p-2 text-slate-500 hover:text-[#0F172A] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {step === 'done' && confirmedOrder ? (
            <div className="py-6">
              <CheckCircle2 className="w-10 h-10 text-[#15803D] mb-4" aria-hidden="true" />
              <h3 className="font-display text-xl font-bold text-[#0F172A] mb-2">
                Thank you for your order
              </h3>
              <p className="text-sm text-slate-600 mb-5 leading-relaxed">
                Your order has been recorded with SM Corporation &amp; IT Solution. Our sales desk will contact you shortly on {confirmedOrder.buyerPhone} to confirm dispatch.
              </p>
              <div className="border border-slate-200 bg-slate-50 p-4 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-500">Order Reference</span>
                  <span className="font-mono font-medium text-[#0F172A]">{confirmedOrder.id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Payment Method</span>
                  <span className="text-[#0F172A]">{confirmedOrder.paymentMethod}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Delivery City</span>
                  <span className="text-[#0F172A]">{confirmedOrder.city}</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-slate-200 font-semibold">
                  <span>Total Amount</span>
                  <span className="font-mono tabular-nums">{formatBdt(confirmedOrder.totalBdt)}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={handleClose}
                className="mt-6 w-full py-3 bg-[#0F172A] text-white text-sm font-semibold hover:bg-[#DC2626] transition-colors cursor-pointer"
              >
                Continue Browsing
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="py-16 text-center">
              <p className="text-base font-semibold text-[#0F172A] mb-2">Your cart is empty</p>
              <p className="text-sm text-slate-500 mb-6">
                Add ABB circuit breakers, automation panels, or IT hardware from the Buy marketplace.
              </p>
              <button
                type="button"
                onClick={handleClose}
                className="px-5 py-2.5 bg-[#0F172A] text-white text-sm font-semibold cursor-pointer"
              >
                Browse Products
              </button>
            </div>
          ) : step === 'cart' ? (
            <ul className="divide-y divide-slate-200">
              {items.map((item) => (
                <li key={item.id} className="py-4 flex gap-4">
                  <div className="w-18 h-18 bg-slate-50 border border-slate-200 shrink-0 overflow-hidden">
                    <SafeImage
                      src={item.imageUrl}
                      alt={item.title}
                      className="w-full h-full object-contain p-1.5"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-slate-500 mb-0.5">{item.brand}</p>
                    <h3 className="text-sm font-semibold text-[#0F172A] leading-snug mb-1.5">
                      {item.title}
                    </h3>
                    <p className="font-mono text-sm font-medium text-[#0F172A] tabular-nums mb-2">
                      {formatBdt(item.priceBdt)}
                    </p>
                    <div className="flex items-center justify-between">
                      <div className="inline-flex items-center border border-slate-300">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.id, item.quantity - 1)}
                          aria-label={`Decrease quantity for ${item.title}`}
                          className="p-1.5 text-slate-600 hover:text-[#0F172A] cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-3 text-xs font-mono font-medium tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.id, item.quantity + 1)}
                          disabled={item.quantity >= item.maxQuantity}
                          aria-label={`Increase quantity for ${item.title}`}
                          className="p-1.5 text-slate-600 hover:text-[#0F172A] disabled:opacity-40 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.id, 0)}
                        aria-label={`Remove ${item.title}`}
                        className="p-1.5 text-slate-400 hover:text-[#DC2626] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <form id="checkout-form" onSubmit={handlePlaceOrder} className="space-y-4" noValidate>
              {error && (
                <div role="alert" className="p-3 bg-red-50 border border-red-200 text-xs text-red-800">
                  {error}
                </div>
              )}

              <div>
                <label htmlFor="co-name" className="block text-xs font-semibold text-slate-700 mb-1">
                  Contact Person Name *
                </label>
                <input
                  id="co-name"
                  type="text"
                  required
                  value={form.buyerName}
                  onChange={(e) => setForm((prev) => ({ ...prev, buyerName: e.target.value }))}
                  placeholder="Full name"
                  className="w-full px-3 py-2 text-sm border border-slate-300 focus:border-[#0F172A] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="co-phone" className="block text-xs font-semibold text-slate-700 mb-1">
                  Phone Number *
                </label>
                <input
                  id="co-phone"
                  type="tel"
                  required
                  value={form.buyerPhone}
                  onChange={(e) => setForm((prev) => ({ ...prev, buyerPhone: e.target.value }))}
                  placeholder="+880 1XXX XXXXXX"
                  className="w-full px-3 py-2 text-sm border border-slate-300 focus:border-[#0F172A] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="co-address" className="block text-xs font-semibold text-slate-700 mb-1">
                  Delivery Address *
                </label>
                <textarea
                  id="co-address"
                  rows={2}
                  required
                  value={form.shippingAddress}
                  onChange={(e) => setForm((prev) => ({ ...prev, shippingAddress: e.target.value }))}
                  placeholder="House/Road/Plot, Area"
                  className="w-full px-3 py-2 text-sm border border-slate-300 focus:border-[#0F172A] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="co-city" className="block text-xs font-semibold text-slate-700 mb-1">
                    City / District *
                  </label>
                  <input
                    id="co-city"
                    type="text"
                    required
                    value={form.city}
                    onChange={(e) => setForm((prev) => ({ ...prev, city: e.target.value }))}
                    className="w-full px-3 py-2 text-sm border border-slate-300 focus:border-[#0F172A] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="co-pay" className="block text-xs font-semibold text-slate-700 mb-1">
                    Payment Method
                  </label>
                  <select
                    id="co-pay"
                    value={form.paymentMethod}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        paymentMethod: e.target.value as PaymentMethod,
                      }))
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-300 bg-white focus:border-[#0F172A] focus:outline-none"
                  >
                    <option value="Cash on Delivery">Cash on Delivery</option>
                    <option value="Bank Transfer">Bank Transfer</option>
                    <option value="Corporate PO">Corporate PO</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="co-notes" className="block text-xs font-semibold text-slate-700 mb-1">
                  Delivery Notes (optional)
                </label>
                <input
                  id="co-notes"
                  type="text"
                  value={form.notes}
                  onChange={(e) => setForm((prev) => ({ ...prev, notes: e.target.value }))}
                  placeholder="Preferred timing or PO reference"
                  className="w-full px-3 py-2 text-sm border border-slate-300 focus:border-[#0F172A] focus:outline-none"
                />
              </div>

              {!user && (
                <div className="p-3.5 bg-slate-50 border border-slate-200 text-xs text-slate-700 space-y-2">
                  <p>Sign in with your Google account to submit and track this order.</p>
                  <button
                    type="button"
                    disabled={authBusy}
                    onClick={() => void signInWithGoogle()}
                    className="px-4 py-2 bg-[#0F172A] text-white font-semibold hover:bg-[#DC2626] transition-colors cursor-pointer"
                  >
                    {authBusy ? 'Signing in...' : 'Sign In with Google'}
                  </button>
                </div>
              )}
            </form>
          )}
        </div>

        {items.length > 0 && step !== 'done' && (
          <div className="px-6 py-4 border-t border-slate-200 bg-[#F8FAFC] space-y-3">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums">{formatBdt(totals.subtotalBdt)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Nationwide Delivery</span>
                <span className="font-mono tabular-nums">
                  {totals.deliveryBdt === 0 ? 'Free' : formatBdt(totals.deliveryBdt)}
                </span>
              </div>
              <div className="flex justify-between font-bold text-[#0F172A] pt-2 border-t border-slate-200">
                <span>Total</span>
                <span className="font-mono tabular-nums">{formatBdt(totals.totalBdt)}</span>
              </div>
              {totals.subtotalBdt < 100000 && (
                <p className="text-xs text-slate-500">
                  Free delivery on orders of {formatBdt(100000)} or above.
                </p>
              )}
            </div>

            {step === 'cart' ? (
              <button
                type="button"
                onClick={() => {
                  setForm((prev) => ({
                    ...prev,
                    buyerName: prev.buyerName || user?.displayName || '',
                  }));
                  setStep('checkout');
                }}
                className="w-full py-3 bg-[#DC2626] text-white text-sm font-semibold hover:bg-[#B91C1C] transition-colors cursor-pointer"
              >
                Proceed to Checkout
              </button>
            ) : (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    setStep('cart');
                  }}
                  className="px-4 py-3 border border-slate-300 bg-white text-sm font-semibold text-[#0F172A] cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="submit"
                  form="checkout-form"
                  disabled={submitting}
                  className="flex-1 py-3 bg-[#DC2626] text-white text-sm font-semibold hover:bg-[#B91C1C] transition-colors disabled:opacity-60 cursor-pointer"
                >
                  {submitting ? 'Confirming Order...' : 'Place Order'}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
