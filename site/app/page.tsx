import { App } from '@/components/App';
import { JsonLd } from '@/components/JsonLd';
import { person } from '@/content';
import { SITE, personData } from '@/lib/seo';

export default function Home() {
  return (
    <>
      <JsonLd data={[personData, { '@type': 'WebSite', '@id': `${SITE}#site`, url: SITE, name: person.name, inLanguage: 'en', author: { '@id': personData['@id'] } }]} />
      <App />
    </>
  );
}
