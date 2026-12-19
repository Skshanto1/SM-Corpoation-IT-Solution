import type {
  CartItem,
  CheckoutFormInput,
  InquiryFormInput,
  ListingFormInput,
  MarketplaceProduct,
  ProductCategory,
} from '../types';

export const BLUEPRINT_LIMITS = {
  titleMin: 3,
  titleMax: 120,
  brandMax: 60,
  locationMin: 2,
  locationMax: 80,
  descriptionMin: 10,
  descriptionMax: 1200,
  specsMax: 400,
  imageUrlMax: 300,
  nameMin: 2,
  nameMax: 100,
  emailMax: 160,
  phoneMin: 7,
  phoneMax: 32,
  companyMax: 120,
  addressMin: 5,
  addressMax: 240,
  cityMin: 2,
  cityMax: 80,
  notesMax: 400,
  subjectMin: 3,
  subjectMax: 140,
  messageMin: 10,
  messageMax: 1500,
  maxOrderItems: 20,
  maxPriceBdt: 500000000,
  maxQuantity: 10000,
} as const;

export const PRODUCT_CATEGORIES: Array<'All' | ProductCategory> = [
  'All',
  'ABB Electrical',
  'Industrial Automation',
  'Switchgear & Panels',
  'IT Solutions',
];

export type ProductSort = 'featured' | 'price-asc' | 'price-desc' | 'newest';

export function formatBdt(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `৳${safe.toLocaleString('en-BD')}`;
}

export function filterAndSortProducts(
  products: MarketplaceProduct[],
  query: string,
  category: 'All' | ProductCategory,
  sourceFilter: 'all' | 'official' | 'community',
  sort: ProductSort,
): MarketplaceProduct[] {
  const normalized = query.trim().toLowerCase();
  const filtered = products.filter((item) => {
    if (item.status !== 'active') return false;
    if (category !== 'All' && item.category !== category) return false;
    if (sourceFilter !== 'all' && item.source !== sourceFilter) return false;
    if (!normalized) return true;
    const haystack = `${item.title} ${item.brand} ${item.category} ${item.location} ${item.specs} ${item.description}`.toLowerCase();
    return haystack.includes(normalized);
  });

  const sorted = [...filtered];
  if (sort === 'price-asc') {
    sorted.sort((a, b) => a.priceBdt - b.priceBdt);
  } else if (sort === 'price-desc') {
    sorted.sort((a, b) => b.priceBdt - a.priceBdt);
  } else if (sort === 'newest') {
    sorted.sort((a, b) => (b.createdAtMs ?? 0) - (a.createdAtMs ?? 0));
  }
  return sorted;
}

export function calculateCartTotals(items: CartItem[]): {
  itemCount: number;
  subtotalBdt: number;
  deliveryBdt: number;
  totalBdt: number;
} {
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotalBdt = items.reduce((sum, item) => sum + item.priceBdt * item.quantity, 0);
  // Free nationwide delivery on orders >= BDT 100,000; flat BDT 500 courier fee below
  const deliveryBdt = items.length === 0 ? 0 : subtotalBdt >= 100000 ? 0 : 500;
  return {
    itemCount,
    subtotalBdt,
    deliveryBdt,
    totalBdt: subtotalBdt + deliveryBdt,
  };
}

export function upsertCartItem(
  current: CartItem[],
  product: MarketplaceProduct,
  addQty = 1,
): CartItem[] {
  const existing = current.find((item) => item.id === product.id);
  const qtyToAdd = Math.max(1, Math.floor(addQty));
  if (existing) {
    return current.map((item) =>
      item.id === product.id
        ? { ...item, quantity: Math.min(product.quantity, item.quantity + qtyToAdd) }
        : item,
    );
  }
  if (current.length >= BLUEPRINT_LIMITS.maxOrderItems) {
    return current;
  }
  return [
    ...current,
    {
      id: product.id,
      title: product.title,
      brand: product.brand,
      category: product.category,
      priceBdt: product.priceBdt,
      quantity: Math.min(product.quantity, qtyToAdd),
      maxQuantity: product.quantity,
      imageUrl: product.imageUrl,
    },
  ];
}

export function updateCartQuantity(
  current: CartItem[],
  productId: string,
  nextQty: number,
): CartItem[] {
  if (nextQty <= 0) {
    return current.filter((item) => item.id !== productId);
  }
  return current.map((item) =>
    item.id === productId
      ? { ...item, quantity: Math.min(item.maxQuantity, Math.floor(nextQty)) }
      : item,
  );
}

export function validateListingInput(input: ListingFormInput): string | null {
  const title = input.title.trim();
  const brand = input.brand.trim();
  const location = input.location.trim();
  const description = input.description.trim();
  const specs = input.specs.trim();
  const price = Number(input.priceBdt);
  const qty = Number(input.quantity);

  if (title.length < BLUEPRINT_LIMITS.titleMin || title.length > BLUEPRINT_LIMITS.titleMax) {
    return `Product title must be between ${BLUEPRINT_LIMITS.titleMin} and ${BLUEPRINT_LIMITS.titleMax} characters.`;
  }
  if (brand.length < 1 || brand.length > BLUEPRINT_LIMITS.brandMax) {
    return 'Please enter a valid brand name.';
  }
  if (!Number.isFinite(price) || price <= 0 || price > BLUEPRINT_LIMITS.maxPriceBdt) {
    return 'Please enter a valid positive price in BDT.';
  }
  if (!Number.isInteger(qty) || qty < 1 || qty > BLUEPRINT_LIMITS.maxQuantity) {
    return `Quantity must be a whole number between 1 and ${BLUEPRINT_LIMITS.maxQuantity}.`;
  }
  if (location.length < BLUEPRINT_LIMITS.locationMin || location.length > BLUEPRINT_LIMITS.locationMax) {
    return 'Please enter the city or warehouse location.';
  }
  if (
    description.length < BLUEPRINT_LIMITS.descriptionMin ||
    description.length > BLUEPRINT_LIMITS.descriptionMax
  ) {
    return `Description must be between ${BLUEPRINT_LIMITS.descriptionMin} and ${BLUEPRINT_LIMITS.descriptionMax} characters.`;
  }
  if (specs.length > BLUEPRINT_LIMITS.specsMax) {
    return `Technical specs must be ${BLUEPRINT_LIMITS.specsMax} characters or fewer.`;
  }
  return null;
}

export function validateCheckoutInput(input: CheckoutFormInput, itemCount: number): string | null {
  if (itemCount < 1) {
    return 'Your cart is empty. Add at least one product before ordering.';
  }
  if (itemCount > BLUEPRINT_LIMITS.maxOrderItems) {
    return `A single order can contain at most ${BLUEPRINT_LIMITS.maxOrderItems} distinct items.`;
  }
  const name = input.buyerName.trim();
  const phone = input.buyerPhone.trim();
  const address = input.shippingAddress.trim();
  const city = input.city.trim();

  if (name.length < BLUEPRINT_LIMITS.nameMin || name.length > BLUEPRINT_LIMITS.nameMax) {
    return 'Please enter your full name or contact person.';
  }
  if (phone.length < BLUEPRINT_LIMITS.phoneMin || phone.length > BLUEPRINT_LIMITS.phoneMax) {
    return 'Please enter a valid phone number.';
  }
  if (address.length < BLUEPRINT_LIMITS.addressMin || address.length > BLUEPRINT_LIMITS.addressMax) {
    return 'Please enter a complete delivery address.';
  }
  if (city.length < BLUEPRINT_LIMITS.cityMin || city.length > BLUEPRINT_LIMITS.cityMax) {
    return 'Please enter your city or district.';
  }
  if (input.notes.trim().length > BLUEPRINT_LIMITS.notesMax) {
    return `Order notes must be ${BLUEPRINT_LIMITS.notesMax} characters or fewer.`;
  }
  return null;
}

const SIMPLE_EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateInquiryInput(input: InquiryFormInput): string | null {
  const name = input.senderName.trim();
  const email = input.senderEmail.trim();
  const phone = input.senderPhone.trim();
  const subject = input.subject.trim();
  const message = input.message.trim();

  if (name.length < BLUEPRINT_LIMITS.nameMin || name.length > BLUEPRINT_LIMITS.nameMax) {
    return 'Please enter your full name.';
  }
  if (!SIMPLE_EMAIL_RE.test(email) || email.length > BLUEPRINT_LIMITS.emailMax) {
    return 'Please enter a valid email address.';
  }
  if (phone.length < BLUEPRINT_LIMITS.phoneMin || phone.length > BLUEPRINT_LIMITS.phoneMax) {
    return 'Please enter a valid phone number.';
  }
  if (subject.length < BLUEPRINT_LIMITS.subjectMin || subject.length > BLUEPRINT_LIMITS.subjectMax) {
    return 'Please enter a brief subject for your inquiry.';
  }
  if (message.length < BLUEPRINT_LIMITS.messageMin || message.length > BLUEPRINT_LIMITS.messageMax) {
    return 'Please provide at least 10 characters describing your requirement.';
  }
  if (input.company.trim().length > BLUEPRINT_LIMITS.companyMax) {
    return `Company name must be ${BLUEPRINT_LIMITS.companyMax} characters or fewer.`;
  }
  return null;
}

export function generateSafeDocId(prefix: string): string {
  const cleanPrefix = prefix.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 16) || 'item';
  const rand = Math.random().toString(36).slice(2, 10);
  return `${cleanPrefix}_${Date.now().toString(36)}_${rand}`;
}
