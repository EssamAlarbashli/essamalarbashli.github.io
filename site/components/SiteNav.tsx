'use client';

import { useEffect, useRef } from 'react';
import { hero, person } from '@/content';
import { onFrame } from '@/lib/scroll';

/** Takes over from the menu inside the opening scene once that page starts to shrink, then stays. */
export function SiteNav() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    let shown = false;
    return onFrame(() => {
      const stage = document.getElementById('top');
      if (!stage || !ref.current) return;
      // The scene's own menu starts to move 5% of the way through (see BuildStage).
      const next = window.scrollY > (stage.offsetHeight - window.innerHeight) * 0.05;
      if (next === shown) return;
      shown = next;
      ref.current.toggleAttribute('data-shown', next);
      ref.current.inert = !next;
    });
  }, []);

  return (
    <header className="sitenav" ref={ref} inert>
      <a href="#top">{person.name}</a>
      <nav aria-label="Sections">
        {hero.nav.map((item) => (
          <a key={item.id} href={`#${item.id}`}>{item.en}</a>
        ))}
      </nav>
    </header>
  );
}
