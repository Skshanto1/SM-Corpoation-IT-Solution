import { useState } from 'react';
import { Minus, Plus, X } from 'lucide-react';
import { SafeImage } from './SafeImage';
import { formatBdt } from '../utils/marketplace';
import type { MarketplaceProduct } from '../types';

interface ProductDetailModalProps {
  product: MarketplaceProduct | null;
  onClose: () => void;
  onAddToCart: (product: MarketplaceProduct, quantity: number) => void;
}

export function ProductDetailModal({
  product,
  onClose,
  onAddToCart,
}: ProductDetailModalProps) {
  const [qty, setQty] = useState(1);

  if (!product) return null;

  const handleAdd = () => {
    onAddToCart(product, qty);
    setQty(1);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={product.title}
    >
      <button
        type="button"
        aria-label="Close product details"
        onClick={onClose}
        className="fixed inset-0 bg-slate-900/55 cursor-pointer"
      />
      <div className="relative bg-white border border-slate-200 max-w-3xl w-full max-h-[90vh] overflow-y-auto z-10 grid grid-cols-1 md:grid-cols-2">
        <div className="bg-slate-50 border-b md:border-b-0 md:border-r border-slate-200 p-6 flex items-center justify-center min-h-[260px]">
          <SafeImage
            src={product.imageUrl}
            alt={product.title}
            className={`max-h-72 w-full ${product.imageUrl.includes('abb-') ? 'object-contain' : 'object-cover'}`}
          />
        </div>

        <div className="p-6 sm:p-8 flex flex-col">
          <div className="flex items-start justify-between gap-4 mb-3">
            <p className="text-xs text-slate-500">
              <span>{product.brand}</span>
              <span aria-hidden="true"> · </span>
              <span>{product.category}</span>
              <span aria-hidden="true"> · </span>
              <span>{product.condition}</span>
            </p>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="p-1 text-slate-400 hover:text-[#0F172A] cursor-pointer -mt-1 -mr-1"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <h2 className="font-display text-xl font-bold text-[#0F172A] leading-snug mb-3">
            {product.title}
          </h2>

          <p className="font-mono text-2xl font-semibold text-[#0F172A] tabular-nums mb-4">
            {formatBdt(product.priceBdt)}
          </p>

          <p className="text-sm text-slate-600 leading-relaxed mb-4">
            {product.description}
          </p>

          {product.specs && (
            <div className="border-t border-b border-slate-200 py-3 mb-5 text-xs text-slate-700 leading-relaxed">
              <span className="font-semibold text-[#0F172A]">Specifications: </span>
              {product.specs}
            </div>
          )}

          <dl className="grid grid-cols-2 gap-3 text-xs mb-6">
            <div>
              <dt className="text-slate-500">Seller</dt>
              <dd className="font-medium text-[#0F172A] mt-0.5">{product.sellerName}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Location &amp; Stock</dt>
              <dd className="font-medium text-[#0F172A] mt-0.5">
                {product.location} · <span className="text-[#15803D]">{product.quantity} available</span>
              </dd>
            </div>
          </dl>

          <div className="mt-auto flex items-center gap-3">
            <div className="inline-flex items-center border border-slate-300">
              <button
                type="button"
                onClick={() => setQty((prev) => Math.max(1, prev - 1))}
                aria-label="Decrease quantity"
                className="p-2.5 text-slate-600 hover:text-[#0F172A] cursor-pointer"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="px-3.5 text-sm font-mono font-medium tabular-nums">{qty}</span>
              <button
                type="button"
                onClick={() => setQty((prev) => Math.min(product.quantity, prev + 1))}
                aria-label="Increase quantity"
                className="p-2.5 text-slate-600 hover:text-[#0F172A] cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
            <button
              type="button"
              onClick={handleAdd}
              className="flex-1 py-2.5 px-5 bg-[#DC2626] text-white text-sm font-semibold hover:bg-[#B91C1C] transition-colors cursor-pointer"
            >
              Add to Cart
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
