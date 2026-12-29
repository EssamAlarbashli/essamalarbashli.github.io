import { about, business, card, club, person, projects, skills } from '@/content';

/** The address of the live site. Everything search engines read is built from this one line. */
export const SITE = 'https://essamalarbashli.github.io/';
export const SHARE = `${SITE}img/pool-preview.jpg`;

export const description =
  'Essam Alarbashli is a freelance full-stack developer and UI/UX designer based in Algiers. Websites that bring local businesses more customers, in Arabic, English and French.';

/** The browser tab and the search result use the same title. */
export const titleOf = (room: string | null) => {
  if (!room) return `${person.name} | ${card.role}`;
  const title = room === 'about' ? 'About' : room === 'business' ? 'Websites for businesses' : room === 'business-ar' ? 'مواقع للشركات والأنشطة التجارية' : projects.find((p) => p.slug === room)?.title;
  return title ? `${title} | ${person.name}` : person.name;
};

/** Tells search engines and AI assistants who the site is about, and which other profiles are the same person. */
export const personData = {
  '@type': 'Person',
  '@id': `${SITE}#person`,
  name: person.name,
  url: SITE,
  image: `${SITE}img/arc26_03.webp`,
  jobTitle: card.role,
  description: about.body,
  email: `mailto:${person.email}`,
  address: { '@type': 'PostalAddress', addressLocality: 'Algiers', addressCountry: 'DZ' },
  affiliation: [
    { '@type': 'CollegeOrUniversity', name: 'Numidia Institute of Technology' },
    { '@type': 'Organization', name: 'Numidia Computer Society', description: club.body },
  ],
  knowsLanguage: ['ar', 'en', 'fr'],
  knowsAbout: skills.groups.slice(0, 3).flatMap((g) => g.items),
  sameAs: [person.linkedin, person.github, person.behance],
};

/** The service on the business page. The price is added once it is set in content.ts. */
export const serviceData = {
  '@type': 'Service',
  '@id': `${SITE}business/#service`,
  name: business.en.offer.name,
  serviceType: 'Website design and development',
  description: business.en.about,
  url: `${SITE}business/`,
  provider: { '@id': personData['@id'] },
  availableLanguage: ['ar', 'en', 'fr'],
};
