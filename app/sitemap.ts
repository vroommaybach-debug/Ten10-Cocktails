import type {MetadataRoute} from 'next';
import {SITE_CONFIG} from '@/lib/site-config';

const PUBLIC_ROUTES: Array<{
  path: string;
  changeFrequency: 'weekly' | 'monthly';
  priority: number;
}> = [
  {path: '', changeFrequency: 'weekly', priority: 1.0},
  {path: '/menu', changeFrequency: 'weekly', priority: 0.9},
  {path: '/packages', changeFrequency: 'weekly', priority: 0.9},
  {path: '/services', changeFrequency: 'monthly', priority: 0.8},
  {path: '/events', changeFrequency: 'weekly', priority: 0.8},
  {path: '/book', changeFrequency: 'monthly', priority: 0.8},
  {path: '/quote', changeFrequency: 'monthly', priority: 0.8},
  {path: '/order', changeFrequency: 'monthly', priority: 0.7},
  {path: '/about', changeFrequency: 'monthly', priority: 0.7},
  {path: '/faq', changeFrequency: 'monthly', priority: 0.7},
  {path: '/contact', changeFrequency: 'monthly', priority: 0.7},
];

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return PUBLIC_ROUTES.map((route) => ({
    url: `${SITE_CONFIG.siteUrl}${route.path || '/'}`,
    lastModified,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}
