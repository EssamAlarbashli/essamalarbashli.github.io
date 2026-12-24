'use client';

import type { CSSProperties, ReactNode } from 'react';
import { about, background, brand, business, businessWork, club, contact, game, hiking, invite, person, projects, sites, skills, triangle, ui } from '@/content';
import { asset } from '@/lib/asset';
import { chatUrl, previewUrl } from '@/lib/contact';
import { Browser, Chapters, Climb, Clip, Dark, Journey, Pic, Rise, Tour, Visit, type Chapter } from './parts';

type Go = (id: string | null) => void;
type RoomProps = { go: Go };

/** The opening every project shares: a big picture, the name, one paragraph and the facts. */
function Opening({ media, title, lead, facts, visit }: { media: ReactNode; title: string; lead: string; facts: [string, string][]; visit?: ReactNode }) {
  return (
    <>
      <div className="well">{media}</div>
      <div className="intro">
        <h1>{title}</h1>
        <div>
          <p className="lead">{lead}</p>
          {visit}
        </div>
      </div>
      <dl className="facts">
        {facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
      </dl>
    </>
  );
}

/** The end of a page: a piece of the pool with the next project floating in it. */
function Next({ slug, go }: { slug: string; go: Go }) {
  const next = projects[(projects.findIndex((p) => p.slug === slug) + 1) % projects.length];
  return (
    <a className="next" href={asset(`/work/${next.slug}/`)} onClick={(e) => { e.preventDefault(); go(next.slug); }}>
      <span>{ui.next}</span>
      <strong>{next.title}</strong>
      <i aria-hidden="true" />
      <Pic src={`/img/float/${next.slug}.webp`} alt="" w={620} h={620} />
    </a>
  );
}

/** A window with its name and story underneath, the way every site on these pages is shown. */
const Story = ({ title, body, children }: { title: string; body: string; children?: ReactNode }) => (
  <Rise className="about-site"><h2>{title}</h2><div><p>{body}</p>{children}</div></Rise>
);

const Text = ({ title, body, note, children }: { title: string; body: string; note?: ReactNode; children?: ReactNode }) => (
  <Rise className="words"><h2>{title}</h2><p>{body}</p>{note && <p className="small">{note}</p>}{children}</Rise>
);

const TRIANGLE: Chapter[] = [{ id: 'site', label: 'The site' }, { id: 'arabic', label: 'Arabic' }, { id: 'phone', label: 'On a phone' }, { id: 'staff', label: 'Staff portal' }];
function Triangle({ go }: RoomProps) {
  const { arabic, phone, staff, page, site } = triangle;
  return (
    <article className="page" style={{ '--tint': '#8a3cc8' } as CSSProperties}>
      <Chapters items={TRIANGLE} />
      <header className="intro first"><h1>{triangle.title}</h1><p className="lead">{triangle.summary}</p></header>
      <Tour id="site" page={page} w={page.width} h={page.height} stops={page.stops} />
      <Story {...site}><p className="small">{triangle.stack}</p><Visit href={triangle.url}>{triangle.urlLabel}</Visit></Story>
      <section id="arabic">
        <Browser src={arabic.image} alt={arabic.alt} w={1279} h={2379} />
        <Story {...arabic} />
      </section>
      <section id="phone"><Trio images={phone.images} /><Story {...phone} /></section>
      <section id="staff">
        <Browser src="/img/tri-admin.webp" alt="The staff portal: a list of enquiries with their status" w={2158} h={1421} />
        <Story {...staff}><p className="small">{triangle.note}</p></Story>
      </section>
      <Next slug="triangle-events" go={go} />
    </article>
  );
}

const Trio = ({ images }: { images: { image: string; alt: string }[] }) => (
  <div className="trio">{images.map((p) => <Pic key={p.image} src={p.image} alt={p.alt} w={488} h={1055} />)}</div>
);

const HIKING: Chapter[] = [{ id: 'home', label: 'The site' }, { id: 'pick', label: 'Pick' }, { id: 'request', label: 'Request' }, { id: 'confirm', label: 'Confirm' }, { id: 'pay', label: 'Pay' }];
function Hiking({ go }: RoomProps) {
  const { site, pick, request, confirm, pay } = hiking;
  return (
    <article className="page" style={{ '--tint': '#3f9a62' } as CSSProperties}>
      <Chapters items={HIKING} />
      <header className="intro first"><h1>{hiking.title}</h1><p className="lead">{hiking.summary}</p></header>
      <section id="home" className="site">
        <Browser src={site.image} alt={site.alt} w={1536} h={1460} />
        <Story {...site}><p className="small">{hiking.stack}</p><Visit href={hiking.url}>{hiking.urlLabel}</Visit></Story>
      </section>
      <section id="pick"><Trio images={pick.images} /><Story {...pick} /></section>
      <section id="request">
        <Browser src={request.image} alt={request.alt} w={1440} h={2147} />
        <Story {...request}><p className="small">{request.note}</p></Story>
      </section>
      <section id="confirm">
        <Browser src={confirm.image} alt={confirm.alt} w={2160} h={1410} />
        <Story {...confirm}><p className="small">{confirm.note}</p></Story>
      </section>
      <section id="pay">
        <Climb />
        <Story {...pay}><p className="small">{pay.note} <strong>{pay.credit}</strong>.</p></Story>
      </section>
      <Next slug="hiking-seekers" go={go} />
    </article>
  );
}

const SITES: Chapter[] = sites.items.map((s) => ({ id: s.title.toLowerCase().replace(/\W+/g, '-'), label: s.title }));
function Sites({ go }: RoomProps) {
  return (
    <article className="page" style={{ '--tint': '#ff4f2e' } as CSSProperties}>
      <Chapters items={SITES} />
      <header className="intro first"><h1>{sites.title}</h1><p className="lead">{sites.body}</p></header>
      {sites.items.map((s, i) => (
        <section id={SITES[i].id} key={s.title} className="site">
          <Browser src={s.image} alt={s.alt} h={s.height} />
          <Rise className="about-site">
            <h2>{s.title}</h2>
            <div>
              <p>{s.body}</p>
              <p className="part">{s.part}</p>
              <p className="small">{s.stack}</p>
              {s.url && <Visit href={s.url}>{s.urlLabel}</Visit>}
            </div>
          </Rise>
        </section>
      ))}
      <Next slug="club-websites" go={go} />
    </article>
  );
}

const BRAND: Chapter[] = [{ id: 'zino', label: 'Zino' }, { id: 'clinic', label: 'ADALYN' }, { id: 'event', label: 'Elevate' }];
function Brand({ go }: RoomProps) {
  return (
    <article className="page" style={{ '--tint': '#b58e4c' } as CSSProperties}>
      <Chapters items={BRAND} />
      <header className="intro first"><h1>{brand.title}</h1></header>
      <section id="zino" className="zino">
        <Rise><Pic src={brand.zino.cover.image} alt={brand.zino.cover.alt} w={1600} h={900} eager /></Rise>
        <Text title={brand.zino.name} body={brand.zino.body} />
      </section>
      <Tour w={1400} h={786} stops={brand.zino.pages} />
      <section id="clinic" className="linen">
        <Rise><Pic src={brand.card.image} alt={brand.card.alt} w={1003} h={648} eager /></Rise>
        <Rise className="words"><h2>{brand.name}</h2><p>{brand.body}</p></Rise>
      </section>
      <section>
        <Rise className="bars">
          {brand.colours.map((c) => <div key={c.name} style={{ flexGrow: c.share, background: c.hex, color: ['Navy', 'Dusty blue'].includes(c.name) ? '#fff' : '#17150f' }}><b>{c.name}</b></div>)}
        </Rise>
        <p className="lead bars-note">{brand.coloursNote}</p>
      </section>
      <Tour id="rules" w={1400} h={788} stops={brand.pages} />
      <section id="event">
        <Text title={brand.event.name} body={brand.event.body} />
        <div className="posters">
          <Rise><Pic src={brand.event.post.image} alt={brand.event.post.alt} w={550} h={688} /></Rise>
          <Browser src={brand.event.site.image} alt={brand.event.site.alt} h={1450} />
        </div>
      </section>
      <Next slug="brand-design" go={go} />
    </article>
  );
}

const GAME: Chapter[] = [{ id: 'light', label: 'Light' }, { id: 'clock', label: 'The clock' }];
function Game({ go }: RoomProps) {
  return (
    <article className="page" style={{ '--tint': '#c02a1c' } as CSSProperties}>
      <Chapters items={GAME} />
      <div id="light">
        <Opening
          media={<Dark src={game.dark.image} alt={game.dark.alt} />}
          title={game.title} lead={game.body}
          facts={[['My part', 'Development lead'], ['Team', 'Four people'], ['Built with', game.stack]]}
        />
      </div>
      <section id="clock">
        <Rise className="words"><h2>{game.rule}</h2><p>{game.team}</p></Rise>
        <Rise className="well"><Pic src={game.red.image} alt={game.red.alt} w={1536} h={864} /></Rise>
      </section>
      <Next slug="horror-game" go={go} />
    </article>
  );
}

const ABOUT: Chapter[] = [{ id: 'me', label: 'Me' }, { id: 'tools', label: 'Tools' }, { id: 'events', label: 'Events' }, { id: 'before', label: 'Before code' }, { id: 'contact', label: 'Contact' }];
function About({ go }: RoomProps) {
  return (
    <article className="page" style={{ '--tint': '#e0699b' } as CSSProperties}>
      <Chapters items={ABOUT} />
      <section id="me" className="me">
        <div><h1>{about.title}</h1><p className="lead">{about.lead}</p><p>{about.body}</p></div>
        <div className="well"><Pic src={about.image} alt={about.alt} w={1500} h={1000} eager /></div>
      </section>
      <section id="tools">
        <Rise className="words"><h2>{skills.title}</h2></Rise>
        <Rise><dl className="tools">{skills.groups.map((g) => <div key={g.name}><dt>{g.name}</dt><dd><ul>{g.items.map((s) => <li key={s}><span>{s}</span></li>)}</ul></dd></div>)}</dl></Rise>
        <p className="small made">{skills.note}</p>
      </section>
      <section id="events">
        <Text title={club.title} body={club.body} />
      </section>
      <Journey photos={club.photos} />
      <div className="split talks">
        <Rise className="well"><Clip src={club.talks.video} poster={club.talks.poster} label={club.talks.alt} /></Rise>
        <Rise className="words"><h2>{club.talks.title}</h2><p>{club.talks.body}</p></Rise>
      </div>
      <section id="before">
        <Text title={background.title} body={background.body} />
        <Rise><ul className="jobs">{background.roles.map((r) => <li key={r.what}><span>{r.when}</span><div><h3>{r.what}</h3><p>{r.where}</p></div></li>)}</ul></Rise>
        <p className="small made">{background.study}</p>
      </section>
      <section id="contact" className="ask">
        <h2>{contact.title}</h2><p className="lead">{contact.body}</p>
        <Reach />
      </section>
      <a className="next" href={asset('/business/')} onClick={(e) => { e.preventDefault(); go('business'); }}>
        <span>{invite.line}</span>
        <strong>{invite.title}</strong>
        <i aria-hidden="true" />
        <Pic src="/img/float/business.webp" alt="" w={620} h={620} />
      </a>
    </article>
  );
}

/** Every way to write to Essam. WhatsApp shows once its number is in content.ts. */
const Reach = () => (
  <>
    <a className="mail" href={`mailto:${person.email}`}>{person.email}</a>
    <p className="links">
      {chatUrl() ? <a href={chatUrl()!} target="_blank" rel="noreferrer">WhatsApp</a> : <Waiting inline>WhatsApp number</Waiting>}
      <a href={person.linkedin} target="_blank" rel="noreferrer">LinkedIn</a><a href={person.github} target="_blank" rel="noreferrer">GitHub</a>
    </p>
  </>
);

/** Marks a missing fact in a private preview (NEXT_PUBLIC_DRAFT=1). The live site shows nothing in its place. */
const Waiting = ({ children, inline }: { children: ReactNode; inline?: boolean }) =>
  process.env.NEXT_PUBLIC_DRAFT ? <span className="waiting" data-inline={inline || undefined}>Waiting for: {children}</span> : null;

type Words = (typeof business)['en' | 'ar'];
const Ask = ({ t }: { t: Words }) => <a className="visit ask-now" href={previewUrl(t)}>{t.cta}</a>;

const SAMPLE = process.env.NEXT_PUBLIC_SAMPLE_URL ?? asset('/sample/metal-shop/');
const chaptersOf = (t: Words): Chapter[] => Object.entries(t.chapters).map(([id, label]) => ({ id, label }));
const CHAPTERS = { en: chaptersOf(business.en), ar: chaptersOf(business.ar) };

function Business({ go, lang }: RoomProps & { lang: 'en' | 'ar' }) {
  const t = business[lang], { offer, quote, sample } = t, pics = businessWork;
  return (
    <article className="page business" lang={lang} dir={lang === 'ar' ? 'rtl' : 'ltr'} style={{ '--tint': '#2f6bff' } as CSSProperties}>
      <Chapters items={CHAPTERS[lang]} />
      <header className="intro first">
        <a className="tongue" lang={t.other.lang} hrefLang={t.other.lang} href={asset(lang === 'ar' ? '/business/' : '/business/ar/')} onClick={(e) => { e.preventDefault(); go(t.other.room); }}>{t.other.label}</a>
        <h1>{t.title}</h1>
        <p className="lead">{t.lead}</p>
        <div className="begin"><Ask t={t} /><span className="small">{t.reply}</span></div>
      </header>
      {t.work.map((w) => {
        const arabic = lang === 'ar' && w.id === 'triangle';
        return (
          <section id={w.id} key={w.id} className="site">
            <Browser src={arabic ? pics.triangle.imageAr : pics[w.id].image} alt={w.alt} w={pics[w.id].width} h={arabic ? pics.triangle.heightAr : pics[w.id].height} />
            <Rise className="job">
              <p className="small">{w.kind}</p>
              <h2>{w.name}</h2>
              <p className="lead">{w.line}</p>
              <dl>{(['need', 'built', 'does'] as const).map((k) => <div key={k}><dt>{t.labels[k]}</dt><dd>{w[k]}</dd></div>)}</dl>
              <Visit href={pics[w.id].url}>{w.visit}</Visit>
            </Rise>
            {w.id === 'triangle' && (quote
              ? <Rise><figure className="quote"><blockquote>{quote.text}</blockquote><figcaption><b>{quote.name}</b>, {quote.role}</figcaption></figure></Rise>
              : <Waiting>a short quote from Triangle, with a name and job title</Waiting>)}
            {w.id === 'triangle' && t.events && <Rise><p className="lead events">{t.events}</p></Rise>}
          </section>
        );
      })}
      <section id="sample" className="site">
        <div className="sampled"><Browser src={lang === 'ar' ? pics.sample.imageAr : pics.sample.image} alt={sample.alt} w={pics.sample.width} h={pics.sample.height} /><b>{sample.badge}</b></div>
        <Story title={sample.title} body={sample.body}><Visit href={lang === 'ar' ? `${SAMPLE}#ar` : SAMPLE}>{sample.link}</Visit></Story>
        <Rise className="workshop">
          <Pic src={pics.zino.image} alt={sample.zino.alt} w={pics.zino.width} h={pics.zino.height} />
          <div><h3>{sample.zino.title}</h3><p>{sample.zino.body}</p></div>
        </Rise>
      </section>
      <section id="offer">
        <Rise className="words"><h2>{offer.title}</h2></Rise>
        <Rise className="offer">
          <div>
            <h3>{offer.name}</h3>
            {offer.price ? <p className="price"><span>{offer.from}</span> {offer.price}</p> : <Waiting>your starting price</Waiting>}
            <Ask t={t} />
          </div>
          <ul>{offer.items.map((x) => <li key={x}>{x}</li>)}</ul>
        </Rise>
        <Rise><ul className="promises">{offer.promises.map((x) => <li key={x.title}><h3>{x.title}</h3><p>{x.body}</p></li>)}</ul></Rise>
        <Rise className="words how"><h2>{offer.how}</h2></Rise>
        <Rise><ol className="steps">{offer.steps.map((x) => <li key={x.title}><h3>{x.title}</h3><p>{x.body}</p></li>)}</ol></Rise>
      </section>
      <section id="who" className="me">
        <div><h2>{t.me.title}</h2><p>{t.me.body}</p><p>{t.me.more}</p></div>
        <div className="well"><Pic src={pics.me.image} alt={t.me.photo} w={pics.me.width} h={pics.me.height} /></div>
      </section>
      <section id="start">
        <div className="next start">
          <strong>{t.end.title}</strong>
          <span>{t.end.body} {t.reply}</span>
          <Ask t={t} />
          <i aria-hidden="true" />
          <Pic src="/img/float/business.webp" alt="" w={620} h={620} />
        </div>
        <Reach />
      </section>
    </article>
  );
}

export const ROOMS: Record<string, (p: RoomProps) => ReactNode> = {
  about: About,
  business: (p) => <Business {...p} lang="en" />,
  'business-ar': (p) => <Business {...p} lang="ar" />,
  'triangle-events': Triangle,
  'hiking-seekers': Hiking,
  'club-websites': Sites,
  'brand-design': Brand,
  'horror-game': Game,
};
