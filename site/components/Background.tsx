import { background } from '@/content';

export function Background() {
  return (
    <section className="background panel-screen" data-panel>
      <div className="lead">
        <h2>{background.title}</h2>
        <p>{background.body}</p>
      </div>
      <ul className="roles">
        {background.roles.map((role) => (
          <li key={role.what}>
            <span>{role.when}</span>
            <h3>{role.what}</h3>
            <p>{role.where}</p>
          </li>
        ))}
      </ul>
      <dl className="facts">
        {background.facts.map((fact) => (
          <div key={fact.title}><dt>{fact.title}</dt><dd>{fact.body}</dd></div>
        ))}
      </dl>
    </section>
  );
}
