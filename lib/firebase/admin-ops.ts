'use client';

import {
  collection,
  deleteDoc,
  doc,
  getCountFromServer,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  writeBatch,
  type Timestamp,
} from 'firebase/firestore';
import type {
  EventPackage,
  FaqItem,
  GalleryEventItem,
  MenuItem,
  PageCopy,
} from '@/lib/types';
import {db} from './client';
import {handleFirestoreError, OperationType} from './errors';
import type {
  LeadStatus,
  StoredEventLead,
  StoredOrderLead,
} from './firestore';
import {clampString} from './payload-validators';

export interface AdminActor {
  uid: string;
  email: string;
}

export interface AdminCounts {
  menu: number;
  packages: number;
  events: number;
  orders: number;
  quotes: number;
  bookings: number;
}

export interface AdminAllowlistEntry {
  uid: string;
  email: string;
  role: 'admin';
  displayName?: string;
  createdAtMs?: number;
}

export interface ActivityLogEntry {
  id: string;
  actorUid: string;
  actorEmail: string;
  action: string;
  entityType: string;
  entityId: string;
  summary: string;
  createdAtMs: number;
}

export type AdminLeadKind = 'orders' | 'quotes' | 'bookings';

export interface AdminMenuRecord extends MenuItem {
  createdAtMs?: number;
}

export interface AdminPackageRecord extends EventPackage {
  published: boolean;
}

export interface AdminEventRecord extends GalleryEventItem {
  published: boolean;
}

export interface AdminFaqRecord extends FaqItem {
  published: boolean;
}

export interface AdminOrderRecord extends StoredOrderLead {
  createdAtMs: number;
}

export interface AdminEventLeadRecord extends StoredEventLead {
  createdAtMs: number;
}

function toMillis(val: unknown): number {
  if (val && typeof val === 'object' && 'toMillis' in val) {
    return (val as Timestamp).toMillis();
  }
  return 0;
}

function makeLogId(): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `log_${Date.now()}_${rand}`;
}

export function slugifyId(input: string, fallback = 'item'): string {
  const clean = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 72);
  return clean || `${fallback}-${Date.now()}`;
}

function queueActivityLog(
  batch: ReturnType<typeof writeBatch>,
  actor: AdminActor,
  params: {action: string; entityType: string; entityId: string; summary: string}
) {
  const logRef = doc(db, 'activity_logs', makeLogId());
  batch.set(logRef, {
    actorUid: actor.uid,
    actorEmail: clampString(actor.email, 160),
    action: clampString(params.action, 80),
    entityType: clampString(params.entityType, 60),
    entityId: clampString(params.entityId, 128),
    summary: clampString(params.summary, 300),
    createdAt: serverTimestamp(),
  });
}

export async function fetchAdminCounts(): Promise<AdminCounts> {
  try {
    const [menuSnap, pkgSnap, eventSnap, orderSnap, quoteSnap, bookingSnap] =
      await Promise.all([
        getCountFromServer(collection(db, 'menu')),
        getCountFromServer(collection(db, 'packages')),
        getCountFromServer(collection(db, 'events')),
        getCountFromServer(collection(db, 'orders')),
        getCountFromServer(collection(db, 'quotes')),
        getCountFromServer(collection(db, 'bookings')),
      ]);

    return {
      menu: menuSnap.data().count,
      packages: pkgSnap.data().count,
      events: eventSnap.data().count,
      orders: orderSnap.data().count,
      quotes: quoteSnap.data().count,
      bookings: bookingSnap.data().count,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'counts');
  }
}

export async function fetchAdminLeads(kind: AdminLeadKind): Promise<{
  orders: AdminOrderRecord[];
  quotes: AdminEventLeadRecord[];
  bookings: AdminEventLeadRecord[];
}> {
  try {
    const snap = await getDocs(query(collection(db, kind), limit(50)));
    if (kind === 'orders') {
      const orders = snap.docs
        .map((entry) => {
          const data = entry.data() as Record<string, unknown>;
          return {
            ...(data as unknown as StoredOrderLead),
            id: entry.id,
            createdAtMs: toMillis(data.createdAt),
          };
        })
        .sort((a, b) => b.createdAtMs - a.createdAtMs);
      return {orders, quotes: [], bookings: []};
    }

    const items = snap.docs
      .map((entry) => {
        const data = entry.data() as Record<string, unknown>;
        return {
          ...(data as unknown as StoredEventLead),
          id: entry.id,
          createdAtMs: toMillis(data.createdAt),
        };
      })
      .sort((a, b) => b.createdAtMs - a.createdAtMs);

    return kind === 'quotes'
      ? {orders: [], quotes: items, bookings: []}
      : {orders: [], quotes: [], bookings: items};
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, kind);
  }
}

export async function updateAdminLead(params: {
  kind: AdminLeadKind;
  id: string;
  refId: string;
  status: LeadStatus;
  notes: string;
  actor: AdminActor;
}): Promise<void> {
  const {kind, id, refId, status, notes, actor} = params;
  const maxNotes = kind === 'orders' ? 1000 : 1200;
  const batch = writeBatch(db);

  batch.update(doc(db, kind, id), {
    status,
    notes: clampString(notes, maxNotes),
    updatedAt: serverTimestamp(),
  });

  queueActivityLog(batch, actor, {
    action: 'update_lead',
    entityType: kind,
    entityId: id,
    summary: `Updated ${refId} status to ${status}.`,
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `${kind}/${id}`);
  }
}

export async function deleteAdminLead(params: {
  kind: AdminLeadKind;
  id: string;
  refId: string;
  actor: AdminActor;
}): Promise<void> {
  const {kind, id, refId, actor} = params;
  const batch = writeBatch(db);
  batch.delete(doc(db, kind, id));
  queueActivityLog(batch, actor, {
    action: 'delete_lead',
    entityType: kind,
    entityId: id,
    summary: `Deleted lead ${refId}.`,
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${kind}/${id}`);
  }
}

export async function fetchAdminMenu(): Promise<AdminMenuRecord[]> {
  try {
    const snap = await getDocs(query(collection(db, 'menu'), limit(60)));
    return snap.docs
      .map((entry) => {
        const data = entry.data() as AdminMenuRecord;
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

export async function saveAdminMenuItem(params: {
  isNew: boolean;
  item: MenuItem;
  actor: AdminActor;
}): Promise<void> {
  const {isNew, item, actor} = params;
  const safeId = item.id.trim();
  const safeSlug = slugifyId(item.slug || item.name, 'drink');
  const tastingNotes = item.tastingNotes
    .map((n) => clampString(n, 60))
    .filter(Boolean)
    .slice(0, 8);

  const sharedFields: Record<string, unknown> = {
    slug: clampString(safeSlug, 100),
    name: clampString(item.name, 120),
    category: item.category,
    shortNote: clampString(item.shortNote, 200),
    description: clampString(item.description, 1000),
    tastingNotes,
    unitLabel: clampString(item.unitLabel, 60),
    servingsEstimate: clampString(item.servingsEstimate, 80),
    priceNgn: Math.max(0, Math.min(100_000_000, Math.round(item.priceNgn))),
    featured: Boolean(item.featured),
    available: Boolean(item.available),
    sortOrder: Math.max(0, Math.min(10_000, Math.round(item.sortOrder))),
    accentTone: item.accentTone,
    updatedAt: serverTimestamp(),
  };

  if (item.image?.trim()) {
    sharedFields.image = clampString(item.image, 500);
  } else if (!isNew) {
    sharedFields.image = '';
  }

  const batch = writeBatch(db);
  const ref = doc(db, 'menu', safeId);

  if (isNew) {
    batch.set(ref, {
      id: safeId,
      ...sharedFields,
      createdAt: serverTimestamp(),
    });
  } else {
    batch.update(ref, sharedFields);
  }

  queueActivityLog(batch, actor, {
    action: isNew ? 'create_menu_item' : 'update_menu_item',
    entityType: 'menu',
    entityId: safeId,
    summary: `${isNew ? 'Created' : 'Updated'} menu item "${clampString(item.name, 80)}".`,
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(
      error,
      isNew ? OperationType.CREATE : OperationType.UPDATE,
      `menu/${safeId}`
    );
  }
}

export async function deleteAdminMenuItem(params: {
  id: string;
  name: string;
  actor: AdminActor;
}): Promise<void> {
  const batch = writeBatch(db);
  batch.delete(doc(db, 'menu', params.id));
  queueActivityLog(batch, params.actor, {
    action: 'delete_menu_item',
    entityType: 'menu',
    entityId: params.id,
    summary: `Deleted menu item "${clampString(params.name, 80)}".`,
  });
  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `menu/${params.id}`);
  }
}

export async function fetchAdminPackages(): Promise<AdminPackageRecord[]> {
  try {
    const snap = await getDocs(query(collection(db, 'packages'), limit(20)));
    return snap.docs
      .map((entry) => {
        const data = entry.data() as AdminPackageRecord;
        return {
          ...data,
          id: data.id || entry.id,
          published: data.published ?? true,
        };
      })
      .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'packages');
  }
}

export async function updateAdminPackage(params: {
  pkg: AdminPackageRecord;
  actor: AdminActor;
}): Promise<void> {
  const {pkg, actor} = params;
  const inclusions = pkg.inclusions
    .map((inc) => clampString(inc, 200))
    .filter((inc) => inc.length >= 2)
    .slice(0, 12);

  const batch = writeBatch(db);
  batch.update(doc(db, 'packages', pkg.id), {
    slug: clampString(pkg.slug, 80),
    name: pkg.name,
    tagline: clampString(pkg.tagline, 240),
    guestRange: clampString(pkg.guestRange, 80),
    serviceWindow: clampString(pkg.serviceWindow, 120),
    priceBasis: clampString(pkg.priceBasis, 100),
    startingPriceNgn:
      pkg.startingPriceNgn == null
        ? null
        : Math.max(0, Math.round(pkg.startingPriceNgn)),
    featured: Boolean(pkg.featured),
    published: Boolean(pkg.published),
    inclusions: inclusions.length > 0 ? inclusions : ['Full mobile bar setup'],
    bestFor: clampString(pkg.bestFor, 240),
    comparisonSpecs: {
      bartenders: clampString(pkg.comparisonSpecs.bartenders, 140),
      cocktailSelection: clampString(pkg.comparisonSpecs.cocktailSelection, 140),
      juiceStation: clampString(pkg.comparisonSpecs.juiceStation, 140),
      glasswareAndIce: clampString(pkg.comparisonSpecs.glasswareAndIce, 140),
      setupAndBreakdown: clampString(pkg.comparisonSpecs.setupAndBreakdown, 140),
    },
    sortOrder: Math.max(0, Math.min(1000, Math.round(pkg.sortOrder))),
    updatedAt: serverTimestamp(),
  });

  queueActivityLog(batch, actor, {
    action: 'update_package',
    entityType: 'packages',
    entityId: pkg.id,
    summary: `Updated ${pkg.name} package pricing & details.`,
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `packages/${pkg.id}`);
  }
}

export async function fetchAdminEvents(): Promise<AdminEventRecord[]> {
  try {
    const snap = await getDocs(query(collection(db, 'events'), limit(40)));
    return snap.docs
      .map((entry) => {
        const data = entry.data() as AdminEventRecord;
        return {
          ...data,
          id: data.id || entry.id,
          published: data.published ?? true,
        };
      })
      .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'events');
  }
}

export async function saveAdminEvent(params: {
  isNew: boolean;
  eventItem: AdminEventRecord;
  actor: AdminActor;
}): Promise<void> {
  const {isNew, eventItem, actor} = params;
  const safeId = eventItem.id.trim();
  const safeSlug = slugifyId(eventItem.slug || eventItem.title, 'event');
  const poursServed = eventItem.poursServed
    .map((p) => clampString(p, 100))
    .filter(Boolean)
    .slice(0, 10);

  const sharedFields: Record<string, unknown> = {
    slug: clampString(safeSlug, 100),
    title: clampString(eventItem.title, 160),
    eventType: eventItem.eventType,
    location: clampString(eventItem.location, 120),
    guestCountLabel: clampString(eventItem.guestCountLabel, 60),
    summary: clampString(eventItem.summary, 800),
    poursServed: poursServed.length > 0 ? poursServed : ['Signature Cocktails'],
    outcomeMetric: clampString(eventItem.outcomeMetric, 120),
    accentTone: eventItem.accentTone,
    published: Boolean(eventItem.published),
    sortOrder: Math.max(0, Math.min(1000, Math.round(eventItem.sortOrder))),
    updatedAt: serverTimestamp(),
  };

  if (eventItem.image?.trim()) {
    sharedFields.image = clampString(eventItem.image, 500);
  } else if (!isNew) {
    sharedFields.image = '';
  }

  const batch = writeBatch(db);
  const ref = doc(db, 'events', safeId);

  if (isNew) {
    batch.set(ref, {
      id: safeId,
      ...sharedFields,
      createdAt: serverTimestamp(),
    });
  } else {
    batch.update(ref, sharedFields);
  }

  queueActivityLog(batch, actor, {
    action: isNew ? 'create_event' : 'update_event',
    entityType: 'events',
    entityId: safeId,
    summary: `${isNew ? 'Created' : 'Updated'} event "${clampString(eventItem.title, 80)}".`,
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(
      error,
      isNew ? OperationType.CREATE : OperationType.UPDATE,
      `events/${safeId}`
    );
  }
}

export async function deleteAdminEvent(params: {
  id: string;
  title: string;
  actor: AdminActor;
}): Promise<void> {
  const batch = writeBatch(db);
  batch.delete(doc(db, 'events', params.id));
  queueActivityLog(batch, params.actor, {
    action: 'delete_event',
    entityType: 'events',
    entityId: params.id,
    summary: `Deleted event "${clampString(params.title, 80)}".`,
  });
  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `events/${params.id}`);
  }
}

export async function fetchAdminFaqs(): Promise<AdminFaqRecord[]> {
  try {
    const snap = await getDocs(query(collection(db, 'faqs'), limit(50)));
    return snap.docs
      .map((entry) => {
        const data = entry.data() as AdminFaqRecord;
        return {
          ...data,
          id: data.id || entry.id,
          published: data.published ?? true,
        };
      })
      .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'faqs');
  }
}

export async function saveAdminFaq(params: {
  isNew: boolean;
  faq: AdminFaqRecord;
  actor: AdminActor;
}): Promise<void> {
  const {isNew, faq, actor} = params;
  const safeId = faq.id.trim();
  const sharedFields = {
    category: faq.category,
    question: clampString(faq.question, 240),
    answer: clampString(faq.answer, 1200),
    published: Boolean(faq.published),
    sortOrder: Math.max(0, Math.min(1000, Math.round(faq.sortOrder))),
    updatedAt: serverTimestamp(),
  };

  const batch = writeBatch(db);
  const ref = doc(db, 'faqs', safeId);
  if (isNew) {
    batch.set(ref, {
      id: safeId,
      ...sharedFields,
      createdAt: serverTimestamp(),
    });
  } else {
    batch.update(ref, sharedFields);
  }

  queueActivityLog(batch, actor, {
    action: isNew ? 'create_faq' : 'update_faq',
    entityType: 'faqs',
    entityId: safeId,
    summary: `${isNew ? 'Created' : 'Updated'} FAQ "${clampString(faq.question, 80)}".`,
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(
      error,
      isNew ? OperationType.CREATE : OperationType.UPDATE,
      `faqs/${safeId}`
    );
  }
}

export async function deleteAdminFaq(params: {
  id: string;
  question: string;
  actor: AdminActor;
}): Promise<void> {
  const batch = writeBatch(db);
  batch.delete(doc(db, 'faqs', params.id));
  queueActivityLog(batch, params.actor, {
    action: 'delete_faq',
    entityType: 'faqs',
    entityId: params.id,
    summary: `Deleted FAQ "${clampString(params.question, 80)}".`,
  });
  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `faqs/${params.id}`);
  }
}

export async function saveAdminHomeCopy(params: {
  copy: PageCopy;
  published?: boolean;
  actor: AdminActor;
}): Promise<void> {
  const {copy, published = true, actor} = params;
  const homeRef = doc(db, 'pages', 'home');
  let exists = false;
  try {
    const snap = await getDoc(homeRef);
    exists = snap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'pages/home');
  }

  const fields = {
    homeHeroEyebrow: clampString(copy.homeHeroEyebrow, 120),
    homeHeroHeadline: clampString(copy.homeHeroHeadline, 160),
    homeHeroSubheadline: clampString(copy.homeHeroSubheadline, 400),
    homeScorecardEyebrow: clampString(copy.homeScorecardEyebrow, 120),
    homeScorecardHeadline: clampString(copy.homeScorecardHeadline, 160),
    homeSignatureEyebrow: clampString(copy.homeSignatureEyebrow, 120),
    homeSignatureHeadline: clampString(copy.homeSignatureHeadline, 160),
    homeTestimonialsEyebrow: clampString(copy.homeTestimonialsEyebrow, 120),
    homeTestimonialsHeadline: clampString(copy.homeTestimonialsHeadline, 160),
    homeClosingEyebrow: clampString(copy.homeClosingEyebrow, 120),
    homeClosingHeadline: clampString(copy.homeClosingHeadline, 160),
    homeClosingBody: clampString(copy.homeClosingBody, 400),
    published,
    updatedAt: serverTimestamp(),
  };

  const batch = writeBatch(db);
  if (exists) {
    batch.update(homeRef, fields);
  } else {
    batch.set(homeRef, {id: 'home', ...fields});
  }

  queueActivityLog(batch, actor, {
    action: 'update_page_copy',
    entityType: 'pages',
    entityId: 'home',
    summary: 'Updated storefront home headlines and copy.',
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'pages/home');
  }
}

export async function fetchAdminAllowlist(): Promise<AdminAllowlistEntry[]> {
  try {
    const snap = await getDocs(query(collection(db, 'admins'), limit(30)));
    return snap.docs
      .map((entry) => {
        const data = entry.data() as Record<string, unknown>;
        return {
          uid: String(data.uid || entry.id),
          email: String(data.email || ''),
          role: 'admin' as const,
          displayName:
            typeof data.displayName === 'string' ? data.displayName : undefined,
          createdAtMs: toMillis(data.createdAt),
        };
      })
      .sort((a, b) => (b.createdAtMs ?? 0) - (a.createdAtMs ?? 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'admins');
  }
}

export async function addAdminAllowlistUser(params: {
  uid: string;
  email: string;
  displayName?: string;
  actor: AdminActor;
}): Promise<void> {
  const safeUid = params.uid.trim();
  const payload: Record<string, unknown> = {
    uid: safeUid,
    email: clampString(params.email.toLowerCase(), 160),
    role: 'admin',
    createdAt: serverTimestamp(),
  };
  if (params.displayName?.trim()) {
    payload.displayName = clampString(params.displayName, 120);
  }

  const batch = writeBatch(db);
  batch.set(doc(db, 'admins', safeUid), payload);
  queueActivityLog(batch, params.actor, {
    action: 'grant_admin',
    entityType: 'admins',
    entityId: safeUid,
    summary: `Added ${clampString(params.email, 80)} to admin allowlist.`,
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `admins/${safeUid}`);
  }
}

export async function removeAdminAllowlistUser(params: {
  uid: string;
  email: string;
  actor: AdminActor;
}): Promise<void> {
  try {
    await deleteDoc(doc(db, 'admins', params.uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `admins/${params.uid}`);
  }
}

export async function fetchActivityLogs(): Promise<ActivityLogEntry[]> {
  try {
    const snap = await getDocs(
      query(collection(db, 'activity_logs'), limit(40))
    );
    return snap.docs
      .map((entry) => {
        const data = entry.data() as Record<string, unknown>;
        return {
          id: entry.id,
          actorUid: String(data.actorUid || ''),
          actorEmail: String(data.actorEmail || ''),
          action: String(data.action || ''),
          entityType: String(data.entityType || ''),
          entityId: String(data.entityId || ''),
          summary: String(data.summary || ''),
          createdAtMs: toMillis(data.createdAt),
        };
      })
      .sort((a, b) => b.createdAtMs - a.createdAtMs);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'activity_logs');
  }
}
