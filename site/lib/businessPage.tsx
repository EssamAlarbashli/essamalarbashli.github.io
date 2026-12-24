import type { Metadata } from 'next';
import { App } from '@/components/App';
import { JsonLd } from '@/components/JsonLd';
import { business } from '@/content';
import { SHARE, SITE, personData, serviceData, titleOf } from './seo';

const urls = { en: `${SITE}business/`, ar: `${SITE}business/ar/` };

export function businessMetadata(lang: 'en' | 'ar'): Metadata {
  const { room, about: description } = business[lang];
  const title = titleOf(room);
  return {
    title,
    description,
    alternates: { canonical: urls[lang], languages: urls },
    openGraph: { type: 'website', url: urls[lang], title, description, images: [SHARE] },
  };
}

export const BusinessPage = ({ lang }: { lang: 'en' | 'ar' }) => (
  <>
    <JsonLd data={[serviceData, personData]} />
    <App initial={business[lang].room} />
  </>
);
