import type { Metadata } from 'next';
import type { CSSProperties } from 'react';
import { Brand } from '@/components/Brand';
import { Game } from '@/components/Game';
import { HikingSeekers } from '@/components/HikingSeekers';
import { NextProject } from '@/components/NextProject';
import { ScrollRoot } from '@/components/ScrollRoot';
import { SiteNav } from '@/components/SiteNav';
import { Sites } from '@/components/Sites';
import { Triangle } from '@/components/Triangle';
import { person, work } from '@/content';

const PAGES: Record<string, () => React.ReactNode> = {
  'triangle-events': Triangle,
  'hiking-seekers': HikingSeekers,
  'club-websites': Sites,
  'brand-design': Brand,
  'horror-game': Game,
};
type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => work.projects.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = work.projects.find((p) => p.slug === slug)!;
  const url = `https://nightraven20x.github.io/essam-portfolio/work/${slug}/`;
  const title = `${project.title} · ${person.name}`;
  return {
    title,
    description: project.line,
    alternates: { canonical: url },
    openGraph: { type: 'article', url, title, description: project.line, images: ['https://nightraven20x.github.io/essam-portfolio/img/share.jpg'] },
  };
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const at = work.projects.findIndex((p) => p.slug === slug);
  const Page = PAGES[slug];
  return (
    <ScrollRoot>
      <SiteNav />
      <main className="project" style={{ '--project': slug } as CSSProperties}>
        <Page />
        <NextProject project={work.projects[(at + 1) % work.projects.length]} />
      </main>
    </ScrollRoot>
  );
}
