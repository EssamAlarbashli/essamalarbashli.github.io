import type { Metadata } from 'next';
import { App } from '@/components/App';
import { projects } from '@/content';
import { SHARE, SITE, titleOf } from '@/lib/seo';

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => projects.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug)!;
  const url = `${SITE}work/${slug}/`;
  const title = titleOf(slug);
  return {
    title,
    description: project.about,
    alternates: { canonical: url },
    openGraph: { type: 'article', url, title, description: project.about, images: [SHARE] },
  };
}

export default async function ProjectPage({ params }: Props) {
  return <App initial={(await params).slug} />;
}
