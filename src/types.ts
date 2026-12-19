export type PageRoute = 'home' | 'buy' | 'sell' | 'about' | 'contact' | 'signin';

export type ProductCategory =
  | 'ABB Electrical'
  | 'Industrial Automation'
  | 'Switchgear & Panels'
  | 'IT Solutions';

export type ProductCondition = 'New' | 'Refurbished' | 'Used - Tested';

export type ListingStatus = 'active' | 'sold' | 'removed';

export type OrderStatus = 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';

export type PaymentMethod = 'Cash on Delivery' | 'Bank Transfer' | 'Corporate PO';

export type InquiryStatus = 'open' | 'reviewed' | 'closed';

export interface MarketplaceProduct {
  id: string;
  sku?: string;
  title: string;
  category: ProductCategory;
  brand: string;
  condition: ProductCondition;
  priceBdt: number;
  quantity: number;
  location: string;
  description: string;
  specs: string;
  imageUrl: string;
  source: 'official' | 'community';
  sellerId?: string;
  sellerName: string;
  status: ListingStatus;
  createdAtMs?: number;
}

export interface CartItem {
  id: string;
  title: string;
  brand: string;
  category: ProductCategory;
  priceBdt: number;
  quantity: number;
  maxQuantity: number;
  imageUrl: string;
}

export interface UserProfileRecord {
  uid: string;
  displayName: string;
  email: string;
  phone?: string;
  company?: string;
  address?: string;
}

export interface OrderRecord {
  id: string;
  buyerId: string;
  buyerName: string;
  buyerPhone: string;
  shippingAddress: string;
  city: string;
  paymentMethod: PaymentMethod;
  notes?: string;
  items: Array<{
    id: string;
    title: string;
    priceBdt: number;
    quantity: number;
  }>;
  totalBdt: number;
  status: OrderStatus;
  createdAtMs: number;
}

export interface InquiryRecord {
  id: string;
  userId: string;
  senderName: string;
  senderEmail: string;
  senderPhone: string;
  company?: string;
  subject: string;
  message: string;
  status: InquiryStatus;
  createdAtMs: number;
}

export interface ListingFormInput {
  title: string;
  category: ProductCategory;
  brand: string;
  condition: ProductCondition;
  priceBdt: string;
  quantity: string;
  location: string;
  description: string;
  specs: string;
  imageUrl: string;
}

export interface CheckoutFormInput {
  buyerName: string;
  buyerPhone: string;
  shippingAddress: string;
  city: string;
  paymentMethod: PaymentMethod;
  notes: string;
}

export interface InquiryFormInput {
  senderName: string;
  senderEmail: string;
  senderPhone: string;
  company: string;
  subject: string;
  message: string;
}
