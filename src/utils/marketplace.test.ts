import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateCartTotals,
  filterAndSortProducts,
  formatBdt,
  generateSafeDocId,
  updateCartQuantity,
  upsertCartItem,
  validateCheckoutInput,
  validateInquiryInput,
  validateListingInput,
} from './marketplace';
import type { MarketplaceProduct } from '../types';

const sampleProducts: MarketplaceProduct[] = [
  {
    id: 'p1',
    title: 'ABB Emax 2 ACB',
    category: 'ABB Electrical',
    brand: 'ABB',
    condition: 'New',
    priceBdt: 385000,
    quantity: 5,
    location: 'Dhaka',
    description: 'High capacity air circuit breaker for main switchboard.',
    specs: '1600A 66kA',
    imageUrl: '/assets/company/abb-breaker-family.jpg',
    source: 'official',
    sellerName: 'SM Corporation',
    status: 'active',
    createdAtMs: 100,
  },
  {
    id: 'p2',
    title: '42U Server Rack',
    category: 'IT Solutions',
    brand: 'APC',
    condition: 'New',
    priceBdt: 65000,
    quantity: 3,
    location: 'Chattogram',
    description: 'Structured cabling rack with cooling fans.',
    specs: '42U 1000mm',
    imageUrl: '/assets/company/it-server-rack.jpg',
    source: 'community',
    sellerName: 'Tech Partner',
    status: 'active',
    createdAtMs: 200,
  },
  {
    id: 'p3',
    title: 'Sold Breaker',
    category: 'ABB Electrical',
    brand: 'ABB',
    condition: 'Used - Tested',
    priceBdt: 12000,
    quantity: 1,
    location: 'Dhaka',
    description: 'Previously listed circuit breaker now marked sold.',
    specs: '100A',
    imageUrl: '/assets/company/abb-mccb.jpg',
    source: 'community',
    sellerName: 'Old Seller',
    status: 'sold',
    createdAtMs: 300,
  },
];

test('formatBdt formats Taka amounts cleanly', () => {
  assert.equal(formatBdt(28500), '৳28,500');
  assert.equal(formatBdt(0), '৳0');
});

test('filterAndSortProducts excludes non-active items and filters by category, source, and query', () => {
  const allActive = filterAndSortProducts(sampleProducts, '', 'All', 'all', 'featured');
  assert.equal(allActive.length, 2);

  const abbOnly = filterAndSortProducts(sampleProducts, '', 'ABB Electrical', 'all', 'featured');
  assert.equal(abbOnly.length, 1);
  assert.equal(abbOnly[0].id, 'p1');

  const communityOnly = filterAndSortProducts(sampleProducts, '', 'All', 'community', 'featured');
  assert.equal(communityOnly.length, 1);
  assert.equal(communityOnly[0].id, 'p2');

  const searchResult = filterAndSortProducts(sampleProducts, 'chattogram', 'All', 'all', 'price-asc');
  assert.equal(searchResult.length, 1);
  assert.equal(searchResult[0].id, 'p2');

  const sortedAsc = filterAndSortProducts(sampleProducts, '', 'All', 'all', 'price-asc');
  assert.deepEqual(
    sortedAsc.map((p) => p.id),
    ['p2', 'p1'],
  );

  const sortedDesc = filterAndSortProducts(sampleProducts, '', 'All', 'all', 'price-desc');
  assert.deepEqual(
    sortedDesc.map((p) => p.id),
    ['p1', 'p2'],
  );
});

test('cart upsert, quantity clamp, removal, and delivery fee threshold', () => {
  let cart = upsertCartItem([], sampleProducts[1], 1);
  assert.equal(cart.length, 1);
  assert.equal(cart[0].quantity, 1);

  const underThreshold = calculateCartTotals(cart);
  assert.equal(underThreshold.subtotalBdt, 65000);
  assert.equal(underThreshold.deliveryBdt, 500);
  assert.equal(underThreshold.totalBdt, 65500);

  cart = upsertCartItem(cart, sampleProducts[1], 10);
  assert.equal(cart[0].quantity, 3); // clamped to stock max

  const overThreshold = calculateCartTotals(cart);
  assert.equal(overThreshold.subtotalBdt, 195000);
  assert.equal(overThreshold.deliveryBdt, 0);
  assert.equal(overThreshold.totalBdt, 195000);

  cart = updateCartQuantity(cart, 'p2', 0);
  assert.equal(cart.length, 0);
  assert.equal(calculateCartTotals(cart).totalBdt, 0);
});

test('validateListingInput catches invalid fields and passes valid payload', () => {
  assert.ok(
    validateListingInput({
      title: 'AB',
      category: 'ABB Electrical',
      brand: 'ABB',
      condition: 'New',
      priceBdt: '15000',
      quantity: '2',
      location: 'Dhaka',
      description: 'Valid long enough product description.',
      specs: '',
      imageUrl: '',
    }),
  );

  assert.ok(
    validateListingInput({
      title: 'ABB MCCB 100A',
      category: 'ABB Electrical',
      brand: 'ABB',
      condition: 'New',
      priceBdt: '-10',
      quantity: '2',
      location: 'Dhaka',
      description: 'Valid long enough product description.',
      specs: '',
      imageUrl: '',
    }),
  );

  assert.equal(
    validateListingInput({
      title: 'ABB MCCB 100A',
      category: 'ABB Electrical',
      brand: 'ABB',
      condition: 'New',
      priceBdt: '15000',
      quantity: '2',
      location: 'Dhaka',
      description: 'Genuine ABB breaker with complete terminal kit.',
      specs: '100A 3P',
      imageUrl: '/assets/company/abb-mccb.jpg',
    }),
    null,
  );
});

test('validateCheckoutInput and validateInquiryInput enforce required rules', () => {
  assert.ok(
    validateCheckoutInput(
      {
        buyerName: 'Karim Uddin',
        buyerPhone: '01714847154',
        shippingAddress: '23/5 Zigatola',
        city: 'Dhaka',
        paymentMethod: 'Cash on Delivery',
        notes: '',
      },
      0,
    ),
  );

  assert.equal(
    validateCheckoutInput(
      {
        buyerName: 'Karim Uddin',
        buyerPhone: '01714847154',
        shippingAddress: '23/5 Zigatola, Dhanmondi',
        city: 'Dhaka',
        paymentMethod: 'Cash on Delivery',
        notes: 'Deliver between 10am and 5pm',
      },
      2,
    ),
    null,
  );

  assert.ok(
    validateInquiryInput({
      senderName: 'Karim',
      senderEmail: 'not-an-email',
      senderPhone: '01714847154',
      company: '',
      subject: 'ACB Quote',
      message: 'Please send quotation for 2 units.',
    }),
  );

  assert.equal(
    validateInquiryInput({
      senderName: 'Karim Uddin',
      senderEmail: 'karim@example.com',
      senderPhone: '01714847154',
      company: 'Apex Textiles',
      subject: 'ABB Emax 2 Quotation',
      message: 'Please share pricing and delivery timeline for Dhaka factory.',
    }),
    null,
  );
});

test('generateSafeDocId matches hardened Firestore ID pattern', () => {
  const id = generateSafeDocId('lst');
  assert.match(id, /^[a-zA-Z0-9_-]+$/);
  assert.ok(id.length <= 128);
});
