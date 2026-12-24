import type { MetadataRoute } from 'next';
import { projects } from '@/content';
import { SITE } from '@/lib/seo';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  return ['', 'business/', 'business/ar/', 'about/', ...projects.map((p) => `work/${p.slug}/`)].map((path) => ({ url: SITE + path }));
}
