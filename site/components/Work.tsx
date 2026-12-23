import { ProjectCard } from '@/components/ProjectCard';
import { work } from '@/content';

export function Work() {
  return (
    <section className="work" id="work">
      <div className="panel-screen" data-panel>
        <div className="lead">
          <h2>{work.title}</h2>
          <p>{work.body}</p>
        </div>
        <div className="cards">{work.projects.slice(0, 2).map((p) => <ProjectCard key={p.slug} project={p} />)}</div>
      </div>
      <div className="panel-screen" data-panel>
        <div className="cards">{work.projects.slice(2).map((p) => <ProjectCard key={p.slug} project={p} />)}</div>
      </div>
    </section>
  );
}
