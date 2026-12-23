import type { Metadata } from 'next';
import { App } from '@/components/App';
import { person, projects } from '@/content';

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => projects.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug)!;
  const url = `https://nightraven20x.github.io/essam-portfolio/work/${slug}/`;
  const title = `${project.title} · ${person.name}`;
  return {
    title,
    description: project.line,
    alternates: { canonical: url },
    openGraph: { type: 'article', url, title, description: project.line, images: ['https://nightraven20x.github.io/essam-portfolio/img/pool-preview.jpg'] },
  };
}

export default async function ProjectPage({ params }: Props) {
  return <App initial={(await params).slug} />;
}
