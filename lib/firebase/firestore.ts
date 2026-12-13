'use client';

import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import type {CartItem} from '@/lib/cart-store';
import {GALLERY_EVENTS} from '@/lib/events';
import {FAQ_ITEMS} from '@/lib/faq';
import {MENU_ITEMS} from '@/lib/menu';
import {EVENT_PACKAGES} from '@/lib/packages';
import {PAGE_COPY} from '@/lib/pages';
import {SERVICE_OFFERINGS} from '@/lib/services';
import {TESTIMONIALS} from '@/lib/testimonials';
import type {
  EventPackage,
  FaqItem,
  GalleryEventItem,
  MenuItem,
  PageCopy,
  ServiceOffering,
  TestimonialItem,
} from '@/lib/types';
import type {EventRequestInput, OrderCustomerInput} from '@/lib/whatsapp';
import {db} from './client';
import {handleFirestoreError, OperationType} from './errors';
import {
  sanitizeEventLeadDocumentPayload,
  sanitizeOrderDocumentPayload,
} from './payload-validators';

export type LeadStatus = 'new' | 'contacted' | 'confirmed' | 'completed' | 'archived';

export interface StoredOrderLead {
  id: string;
  refId: string;
  status: LeadStatus;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  deliveryArea: string;
  deliveryAddress: string;
  preferredDate: string;
  preferredTime?: string;
  notes?: string;
  items: CartItem[];
  totalUnits: number;
  estimatedSubtotalNgn: number;
  whatsappMessage: string;
}

export interface StoredEventLead {
  id: string;
  refId: string;
  status: LeadStatus;
  packageSlug: string;
  packageLabel: string;
  serviceFocus?: string;
  eventType: string;
  eventDate: string;
  startTime?: string;
  guestCount: number;
  venueLocation: string;
  fullName: string;
  phone: string;
  email?: string;
  notes?: string;
  whatsappMessage: string;
}

// Single-field where() + JS sort avoids unindexed composite query errors in production.
export async function fetchPublicMenu(): Promise<MenuItem[]> {
  try {
    const q = query(
      collection(db, 'menu'),
      where('available', '==', true),
      limit(50)
    );
    const snap = await getDocs(q);
    if (snap.empty) return MENU_ITEMS;

    return snap.docs
      .map((entry) => {
        const data = entry.data() as MenuItem;
        return {
          ...data,
          id: data.id || entry.id,
        };
      })
      .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'menu');
  }
}

export async function fetchPublicPackages(): Promise<EventPackage[]> {
  try {
    const q = query(
      collection(db, 'packages'),
      where('published', '==', true),
      limit(20)
    );
    const snap = await getDocs(q);
    if (snap.empty) return EVENT_PACKAGES;

    return snap.docs
      .map((entry) => {
        const data = entry.data() as EventPackage;
        return {
          ...data,
          id: data.id || entry.id,
        };
      })
      .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'packages');
  }
}

export async function fetchPublicServices(): Promise<ServiceOffering[]> {
  try {
    const q = query(
      collection(db, 'services'),
      where('published', '==', true),
      limit(20)
    );
    const snap = await getDocs(q);
    if (snap.empty) return SERVICE_OFFERINGS;

    return snap.docs
      .map((entry) => {
        const data = entry.data() as ServiceOffering & {sortOrder?: number};
        return {
          ...data,
          id: data.id || entry.id,
        };
      })
      .sort(
        (a, b) =>
          ((a as ServiceOffering & {sortOrder?: number}).sortOrder ?? 0) -
          ((b as ServiceOffering & {sortOrder?: number}).sortOrder ?? 0)
      );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'services');
  }
}

export async function fetchPublicEvents(): Promise<GalleryEventItem[]> {
  try {
    const q = query(
      collection(db, 'events'),
      where('published', '==', true),
      limit(30)
    );
    const snap = await getDocs(q);
    if (snap.empty) return GALLERY_EVENTS;

    return snap.docs
      .map((entry) => {
        const data = entry.data() as GalleryEventItem;
        return {
          ...data,
          id: data.id || entry.id,
        };
      })
      .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'events');
  }
}

export async function fetchPublicTestimonials(): Promise<TestimonialItem[]> {
  try {
    const q = query(
      collection(db, 'testimonials'),
      where('published', '==', true),
      limit(20)
    );
    const snap = await getDocs(q);
    if (snap.empty) return TESTIMONIALS;

    return snap.docs
      .map((entry) => {
        const data = entry.data() as TestimonialItem;
        return {
          ...data,
          id: data.id || entry.id,
        };
      })
      .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'testimonials');
  }
}

export async function fetchPublicFaqs(): Promise<FaqItem[]> {
  try {
    const q = query(
      collection(db, 'faqs'),
      where('published', '==', true),
      limit(50)
    );
    const snap = await getDocs(q);
    if (snap.empty) return FAQ_ITEMS;

    return snap.docs
      .map((entry) => {
        const data = entry.data() as FaqItem;
        return {
          ...data,
          id: data.id || entry.id,
        };
      })
      .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'faqs');
  }
}

export async function fetchPublicHomeCopy(): Promise<PageCopy> {
  const path = 'pages/home';
  try {
    const snap = await getDoc(doc(db, 'pages', 'home'));
    if (!snap.exists()) return PAGE_COPY;

    const data = snap.data() as Partial<PageCopy> & {published?: boolean};
    if (data.published === false) return PAGE_COPY;

    return {
      homeHeroEyebrow: data.homeHeroEyebrow || PAGE_COPY.homeHeroEyebrow,
      homeHeroHeadline: data.homeHeroHeadline || PAGE_COPY.homeHeroHeadline,
      homeHeroSubheadline:
        data.homeHeroSubheadline || PAGE_COPY.homeHeroSubheadline,
      homeScorecardEyebrow:
        data.homeScorecardEyebrow || PAGE_COPY.homeScorecardEyebrow,
      homeScorecardHeadline:
        data.homeScorecardHeadline || PAGE_COPY.homeScorecardHeadline,
      homeSignatureEyebrow:
        data.homeSignatureEyebrow || PAGE_COPY.homeSignatureEyebrow,
      homeSignatureHeadline:
        data.homeSignatureHeadline || PAGE_COPY.homeSignatureHeadline,
      homeTestimonialsEyebrow:
        data.homeTestimonialsEyebrow || PAGE_COPY.homeTestimonialsEyebrow,
      homeTestimonialsHeadline:
        data.homeTestimonialsHeadline || PAGE_COPY.homeTestimonialsHeadline,
      homeClosingEyebrow:
        data.homeClosingEyebrow || PAGE_COPY.homeClosingEyebrow,
      homeClosingHeadline:
        data.homeClosingHeadline || PAGE_COPY.homeClosingHeadline,
      homeClosingBody: data.homeClosingBody || PAGE_COPY.homeClosingBody,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function createOrderLeadDoc(params: {
  refId: string;
  customer: OrderCustomerInput;
  items: CartItem[];
  totalUnits: number;
  estimatedSubtotalNgn: number;
  whatsappMessage: string;
}): Promise<string> {
  const orderRef = doc(collection(db, 'orders'));
  const path = `orders/${orderRef.id}`;
  const payload = sanitizeOrderDocumentPayload(params);

  try {
    await setDoc(orderRef, {
      ...payload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return orderRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function createQuoteLeadDoc(params: {
  refId: string;
  input: EventRequestInput;
  packageLabel: string;
  whatsappMessage: string;
}): Promise<string> {
  const quoteRef = doc(collection(db, 'quotes'));
  const path = `quotes/${quoteRef.id}`;
  const payload = sanitizeEventLeadDocumentPayload({
    mode: 'quote',
    ...params,
  });

  try {
    await setDoc(quoteRef, {
      ...payload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return quoteRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function createBookingLeadDoc(params: {
  refId: string;
  input: EventRequestInput;
  packageLabel: string;
  whatsappMessage: string;
}): Promise<string> {
  const bookingRef = doc(collection(db, 'bookings'));
  const path = `bookings/${bookingRef.id}`;
  const payload = sanitizeEventLeadDocumentPayload({
    mode: 'book',
    ...params,
  });

  try {
    await setDoc(bookingRef, {
      ...payload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return bookingRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}
