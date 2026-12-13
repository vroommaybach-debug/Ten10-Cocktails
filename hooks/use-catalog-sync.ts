'use client';

import {useEffect, useState} from 'react';
import {
  fetchPublicEvents,
  fetchPublicFaqs,
  fetchPublicMenu,
  fetchPublicPackages,
} from '@/lib/firebase/firestore';
import type {
  EventPackage,
  FaqItem,
  GalleryEventItem,
  MenuItem,
} from '@/lib/types';

type CatalogKind = 'menu' | 'packages' | 'events' | 'faqs';

const FETCHERS: {
  menu: () => Promise<MenuItem[]>;
  packages: () => Promise<EventPackage[]>;
  events: () => Promise<GalleryEventItem[]>;
  faqs: () => Promise<FaqItem[]>;
} = {
  menu: fetchPublicMenu,
  packages: fetchPublicPackages,
  events: fetchPublicEvents,
  faqs: fetchPublicFaqs,
};

export function useLiveMenu(initialItems: MenuItem[]): MenuItem[] {
  return useCatalogSync('menu', initialItems);
}

export function useLivePackages(initialItems: EventPackage[]): EventPackage[] {
  return useCatalogSync('packages', initialItems);
}

export function useLiveEvents(
  initialItems: GalleryEventItem[]
): GalleryEventItem[] {
  return useCatalogSync('events', initialItems);
}

export function useLiveFaqs(initialItems: FaqItem[]): FaqItem[] {
  return useCatalogSync('faqs', initialItems);
}

function useCatalogSync<T>(kind: CatalogKind, initialItems: T[]): T[] {
  const [items, setItems] = useState<T[]>(initialItems);

  useEffect(() => {
    let active = true;
    const loader = FETCHERS[kind] as () => Promise<T[]>;

    loader()
      .then((remote) => {
        if (active && remote.length > 0) {
          setItems(remote);
        }
      })
      .catch((error) => {
        // handleFirestoreError already logs structured JSON when permission fails.
        console.error(`Live catalog sync skipped for ${kind}:`, error);
      });

    return () => {
      active = false;
    };
  }, [kind]);

  return items;
}
