import { ProjectCard } from '@/components/ProjectCard';
import { work, type Project } from '@/content';
import { asset } from '@/lib/asset';

/** The end of a project's page: straight on to the next one, or back to all of them. */
export function NextProject({ project }: { project: Project }) {
  return (
    <section className="work next panel-screen" data-panel>
      <div className="next-top">
        <h2>{work.next}</h2>
        <a className="link" href={asset('/#work')}>{work.all}</a>
      </div>
      <div className="cards"><ProjectCard project={project} /></div>
    </section>
  );
}
