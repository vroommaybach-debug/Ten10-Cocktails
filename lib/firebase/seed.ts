'use client';

import {
  collection,
  doc,
  getDoc,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore';
import {GALLERY_EVENTS} from '@/lib/events';
import {FAQ_ITEMS} from '@/lib/faq';
import {MENU_ITEMS} from '@/lib/menu';
import {EVENT_PACKAGES} from '@/lib/packages';
import {PAGE_COPY} from '@/lib/pages';
import {SERVICE_OFFERINGS} from '@/lib/services';
import {TESTIMONIALS} from '@/lib/testimonials';
import {db} from './client';
import {handleFirestoreError, OperationType} from './errors';

export interface SeedCatalogSummary {
  skipped: boolean;
  counts: {
    menu: number;
    packages: number;
    services: number;
    events: number;
    testimonials: number;
    faqs: number;
    pages: number;
  };
}

function chunkArray<T>(items: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < items.length; i += size) {
    chunks.push(items.slice(i, i + size));
  }
  return chunks;
}

/**
 * Explicit admin-triggered idempotent seed utility.
 * Never invoked automatically on mount or empty snapshots per quota rules.
 */
export async function seedCatalogIfNeeded(params: {
  actorUid: string;
  actorEmail: string;
  force?: boolean;
}): Promise<SeedCatalogSummary> {
  const {actorUid, actorEmail, force = false} = params;

  if (!force) {
    try {
      const sentinel = await getDoc(doc(db, 'pages', 'home'));
      if (sentinel.exists()) {
        return {
          skipped: true,
          counts: {
            menu: 0,
            packages: 0,
            services: 0,
            events: 0,
            testimonials: 0,
            faqs: 0,
            pages: 0,
          },
        };
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, 'pages/home');
    }
  }

  // Batch writes in chunks <= 10 docs to keep commits bounded and predictable.
  for (const chunk of chunkArray(MENU_ITEMS, 8)) {
    const batch = writeBatch(db);
    for (const item of chunk) {
      const record: Record<string, unknown> = {
        id: item.id,
        slug: item.slug,
        name: item.name,
        category: item.category,
        shortNote: item.shortNote,
        description: item.description,
        tastingNotes: item.tastingNotes,
        unitLabel: item.unitLabel,
        servingsEstimate: item.servingsEstimate,
        priceNgn: item.priceNgn,
        featured: item.featured,
        available: item.available,
        sortOrder: item.sortOrder,
        accentTone: item.accentTone,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (item.image) {
        record.image = item.image;
      }
      batch.set(doc(db, 'menu', item.id), record);
    }
    try {
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'menu');
    }
  }

  // Seed packages, services, and pages/home in compact batches.
  {
    const batch = writeBatch(db);
    for (const pkg of EVENT_PACKAGES) {
      batch.set(doc(db, 'packages', pkg.id), {
        id: pkg.id,
        slug: pkg.slug,
        name: pkg.name,
        tagline: pkg.tagline,
        guestRange: pkg.guestRange,
        serviceWindow: pkg.serviceWindow,
        priceBasis: pkg.priceBasis,
        startingPriceNgn: pkg.startingPriceNgn,
        featured: pkg.featured,
        published: true,
        inclusions: pkg.inclusions,
        bestFor: pkg.bestFor,
        comparisonSpecs: pkg.comparisonSpecs,
        sortOrder: pkg.sortOrder,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    for (const [idx, service] of SERVICE_OFFERINGS.entries()) {
      batch.set(doc(db, 'services', service.id), {
        id: service.id,
        index: service.index,
        title: service.title,
        subtitle: service.subtitle,
        description: service.description,
        highlights: service.highlights,
        ctaLabel: service.ctaLabel,
        ctaHref: service.ctaHref,
        published: true,
        sortOrder: idx + 1,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    batch.set(doc(db, 'pages', 'home'), {
      id: 'home',
      ...PAGE_COPY,
      published: true,
      updatedAt: serverTimestamp(),
    });

    try {
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'packages/services/pages');
    }
  }

  // Seed events, testimonials, faqs, and initial audit log.
  {
    const batch = writeBatch(db);
    for (const eventItem of GALLERY_EVENTS) {
      const record: Record<string, unknown> = {
        id: eventItem.id,
        slug: eventItem.slug,
        title: eventItem.title,
        eventType: eventItem.eventType,
        location: eventItem.location,
        guestCountLabel: eventItem.guestCountLabel,
        summary: eventItem.summary,
        poursServed: eventItem.poursServed,
        outcomeMetric: eventItem.outcomeMetric,
        accentTone: eventItem.accentTone,
        published: true,
        sortOrder: eventItem.sortOrder,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (eventItem.image) {
        record.image = eventItem.image;
      }
      batch.set(doc(db, 'events', eventItem.id), record);
    }

    for (const t of TESTIMONIALS) {
      batch.set(doc(db, 'testimonials', t.id), {
        id: t.id,
        quote: t.quote,
        author: t.author,
        role: t.role,
        eventType: t.eventType,
        location: t.location,
        published: true,
        sortOrder: t.sortOrder,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    try {
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'events/testimonials');
    }
  }

  {
    const batch = writeBatch(db);
    for (const faq of FAQ_ITEMS) {
      batch.set(doc(db, 'faqs', faq.id), {
        id: faq.id,
        category: faq.category,
        question: faq.question,
        answer: faq.answer,
        published: true,
        sortOrder: faq.sortOrder,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    const logRef = doc(collection(db, 'activity_logs'));
    batch.set(logRef, {
      actorUid,
      actorEmail,
      action: 'seed_catalog',
      entityType: 'catalog',
      entityId: 'initial_seed',
      summary: `Seeded ${MENU_ITEMS.length} menu items, ${EVENT_PACKAGES.length} packages, ${SERVICE_OFFERINGS.length} services, ${GALLERY_EVENTS.length} events, and ${FAQ_ITEMS.length} FAQs.`,
      createdAt: serverTimestamp(),
    });

    try {
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'faqs/activity_logs');
    }
  }

  return {
    skipped: false,
    counts: {
      menu: MENU_ITEMS.length,
      packages: EVENT_PACKAGES.length,
      services: SERVICE_OFFERINGS.length,
      events: GALLERY_EVENTS.length,
      testimonials: TESTIMONIALS.length,
      faqs: FAQ_ITEMS.length,
      pages: 1,
    },
  };
}
