import { work, type Project } from '@/content';
import { asset } from '@/lib/asset';

/** The whole card is the link. Its name lets the browser grow it into the project's first screen. */
export function ProjectCard({ project }: { project: Project }) {
  return (
    <a className="project-card" data-project={project.slug} href={asset(`/work/${project.slug}/`)} style={{ viewTransitionName: project.slug }}>
      <div className="project-words">
        <h3>{project.title}</h3>
        <p>{project.line}</p>
        <span className="open">{work.open}</span>
      </div>
      <div className="project-shot">
        <img src={asset(project.image)} alt={project.alt} width={project.width} height={project.height} loading="lazy" />
      </div>
    </a>
  );
}
