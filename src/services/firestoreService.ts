import type { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Timestamp,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import type {
  CartItem,
  CheckoutFormInput,
  InquiryFormInput,
  InquiryRecord,
  ListingFormInput,
  ListingStatus,
  MarketplaceProduct,
  OrderRecord,
  OrderStatus,
  UserProfileRecord,
} from '../types';
import { BLUEPRINT_LIMITS, generateSafeDocId } from '../utils/marketplace';

function toMillis(value: unknown): number {
  if (value && typeof value === 'object' && 'toMillis' in value) {
    return (value as Timestamp).toMillis();
  }
  return Date.now();
}

export async function ensureUserProfile(user: User): Promise<void> {
  const path = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        uid: user.uid,
        displayName: (user.displayName || 'Marketplace Member').slice(0, BLUEPRINT_LIMITS.nameMax),
        email: (user.email || '').slice(0, BLUEPRINT_LIMITS.emailMax),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchUserProfile(uid: string): Promise<UserProfileRecord | null> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      uid: String(data.uid || uid),
      displayName: String(data.displayName || ''),
      email: String(data.email || ''),
      phone: data.phone ? String(data.phone) : undefined,
      company: data.company ? String(data.company) : undefined,
      address: data.address ? String(data.address) : undefined,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function updateUserProfile(
  uid: string,
  updates: { displayName: string; phone: string; company: string; address: string },
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      displayName: updates.displayName.trim().slice(0, BLUEPRINT_LIMITS.nameMax),
      phone: updates.phone.trim().slice(0, BLUEPRINT_LIMITS.phoneMax),
      company: updates.company.trim().slice(0, BLUEPRINT_LIMITS.companyMax),
      address: updates.address.trim().slice(0, BLUEPRINT_LIMITS.addressMax),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

function mapListingDoc(id: string, data: Record<string, unknown>): MarketplaceProduct {
  return {
    id,
    title: String(data.title || ''),
    category: data.category as MarketplaceProduct['category'],
    brand: String(data.brand || ''),
    condition: data.condition as MarketplaceProduct['condition'],
    priceBdt: Number(data.priceBdt || 0),
    quantity: Number(data.quantity || 1),
    location: String(data.location || 'Dhaka'),
    description: String(data.description || ''),
    specs: String(data.specs || ''),
    imageUrl: String(data.imageUrl || '/assets/company/abb-mccb.jpg'),
    source: 'community',
    sellerId: String(data.sellerId || ''),
    sellerName: String(data.sellerName || 'Verified Seller'),
    status: (data.status as ListingStatus) || 'active',
    createdAtMs: toMillis(data.createdAt),
  };
}

export async function fetchActiveListings(): Promise<MarketplaceProduct[]> {
  const path = 'listings';
  try {
    const q = query(
      collection(db, path),
      where('status', '==', 'active'),
      limit(50),
    );
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => mapListingDoc(docSnap.id, docSnap.data()));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchMyListings(uid: string): Promise<MarketplaceProduct[]> {
  const path = 'listings';
  try {
    const q = query(
      collection(db, path),
      where('sellerId', '==', uid),
      limit(50),
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((docSnap) => mapListingDoc(docSnap.id, docSnap.data()))
      .sort((a, b) => (b.createdAtMs ?? 0) - (a.createdAtMs ?? 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createListing(
  user: User,
  input: ListingFormInput,
): Promise<MarketplaceProduct> {
  const id = generateSafeDocId('lst');
  const path = `listings/${id}`;
  const priceBdt = Number(input.priceBdt);
  const quantity = Math.floor(Number(input.quantity));
  const payload = {
    sellerId: user.uid,
    sellerName: (user.displayName || 'Marketplace Seller').trim().slice(0, BLUEPRINT_LIMITS.nameMax),
    title: input.title.trim().slice(0, BLUEPRINT_LIMITS.titleMax),
    category: input.category,
    brand: input.brand.trim().slice(0, BLUEPRINT_LIMITS.brandMax),
    condition: input.condition,
    priceBdt,
    quantity,
    location: input.location.trim().slice(0, BLUEPRINT_LIMITS.locationMax),
    description: input.description.trim().slice(0, BLUEPRINT_LIMITS.descriptionMax),
    specs: input.specs.trim().slice(0, BLUEPRINT_LIMITS.specsMax),
    imageUrl: (input.imageUrl || '/assets/company/abb-mccb.jpg').slice(0, BLUEPRINT_LIMITS.imageUrlMax),
    status: 'active' as const,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'listings', id), payload);
    return {
      ...payload,
      id,
      source: 'community',
      createdAtMs: Date.now(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function setListingStatus(id: string, status: 'sold' | 'removed'): Promise<void> {
  const path = `listings/${id}`;
  try {
    await updateDoc(doc(db, 'listings', id), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteListing(id: string): Promise<void> {
  const path = `listings/${id}`;
  try {
    await deleteDoc(doc(db, 'listings', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function createOrder(
  user: User,
  input: CheckoutFormInput,
  items: CartItem[],
  totalBdt: number,
): Promise<OrderRecord> {
  const id = generateSafeDocId('ord');
  const path = `orders/${id}`;
  const orderItems = items.slice(0, BLUEPRINT_LIMITS.maxOrderItems).map((item) => ({
    id: item.id.slice(0, 128),
    title: item.title.slice(0, 140),
    priceBdt: item.priceBdt,
    quantity: item.quantity,
  }));

  const payload = {
    buyerId: user.uid,
    buyerName: input.buyerName.trim().slice(0, BLUEPRINT_LIMITS.nameMax),
    buyerPhone: input.buyerPhone.trim().slice(0, BLUEPRINT_LIMITS.phoneMax),
    shippingAddress: input.shippingAddress.trim().slice(0, BLUEPRINT_LIMITS.addressMax),
    city: input.city.trim().slice(0, BLUEPRINT_LIMITS.cityMax),
    paymentMethod: input.paymentMethod,
    notes: input.notes.trim().slice(0, BLUEPRINT_LIMITS.notesMax),
    items: orderItems,
    totalBdt,
    status: 'pending' as const,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'orders', id), payload);
    return {
      ...payload,
      id,
      createdAtMs: Date.now(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchMyOrders(uid: string): Promise<OrderRecord[]> {
  const path = 'orders';
  try {
    const q = query(collection(db, path), where('buyerId', '==', uid), limit(50));
    const snap = await getDocs(q);
    return snap.docs
      .map((docSnap) => {
        const data = docSnap.data();
        return {
          id: docSnap.id,
          buyerId: String(data.buyerId || ''),
          buyerName: String(data.buyerName || ''),
          buyerPhone: String(data.buyerPhone || ''),
          shippingAddress: String(data.shippingAddress || ''),
          city: String(data.city || ''),
          paymentMethod: data.paymentMethod as OrderRecord['paymentMethod'],
          notes: data.notes ? String(data.notes) : undefined,
          items: Array.isArray(data.items) ? (data.items as OrderRecord['items']) : [],
          totalBdt: Number(data.totalBdt || 0),
          status: (data.status as OrderStatus) || 'pending',
          createdAtMs: toMillis(data.createdAt),
        };
      })
      .sort((a, b) => b.createdAtMs - a.createdAtMs);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function cancelMyOrder(orderId: string): Promise<void> {
  const path = `orders/${orderId}`;
  try {
    await updateDoc(doc(db, 'orders', orderId), {
      status: 'cancelled',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function createInquiry(user: User, input: InquiryFormInput): Promise<InquiryRecord> {
  const id = generateSafeDocId('inq');
  const path = `inquiries/${id}`;
  const payload = {
    userId: user.uid,
    senderName: input.senderName.trim().slice(0, BLUEPRINT_LIMITS.nameMax),
    senderEmail: input.senderEmail.trim().slice(0, BLUEPRINT_LIMITS.emailMax),
    senderPhone: input.senderPhone.trim().slice(0, BLUEPRINT_LIMITS.phoneMax),
    company: input.company.trim().slice(0, BLUEPRINT_LIMITS.companyMax),
    subject: input.subject.trim().slice(0, BLUEPRINT_LIMITS.subjectMax),
    message: input.message.trim().slice(0, BLUEPRINT_LIMITS.messageMax),
    status: 'open' as const,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'inquiries', id), payload);
    return {
      ...payload,
      id,
      createdAtMs: Date.now(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchMyInquiries(uid: string): Promise<InquiryRecord[]> {
  const path = 'inquiries';
  try {
    const q = query(collection(db, path), where('userId', '==', uid), limit(50));
    const snap = await getDocs(q);
    return snap.docs
      .map((docSnap) => {
        const data = docSnap.data();
        return {
          id: docSnap.id,
          userId: String(data.userId || ''),
          senderName: String(data.senderName || ''),
          senderEmail: String(data.senderEmail || ''),
          senderPhone: String(data.senderPhone || ''),
          company: data.company ? String(data.company) : undefined,
          subject: String(data.subject || ''),
          message: String(data.message || ''),
          status: (data.status as InquiryRecord['status']) || 'open',
          createdAtMs: toMillis(data.createdAt),
        };
      })
      .sort((a, b) => b.createdAtMs - a.createdAtMs);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}
