'use client';

import { useEffect, useRef } from 'react';
import { hero, person } from '@/content';
import { onFrame } from '@/lib/scroll';

const [first, last] = person.name.split(' ');

/** Takes over from the menu inside the opening scene once that page starts to shrink, then stays.
 *  It wears the colors of whichever section is under it. */
export function SiteNav() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    let shown = false;
    let current: string | null = null;
    let under: Element | undefined;
    const sections = [...document.querySelectorAll('section, footer')];
    return onFrame(() => {
      const stage = document.getElementById('top');
      if (!stage || !ref.current) return;
      // The scene's own menu starts to move 5% of the way through (see BuildStage).
      const next = window.scrollY > (stage.offsetHeight - window.innerHeight) * 0.05;
      const middle = window.innerHeight / 2;
      const passed = (id: string) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) < middle;
      const ended = (document.getElementById('club')?.getBoundingClientRect().bottom ?? Infinity) < middle;
      // The section after the club has no menu entry, so nothing is marked there.
      const here = passed('contact') ? 'contact' : ended ? '' : passed('club') ? 'club' : passed('work') ? 'work' : passed('about') ? 'about' : '';
      if (here !== current) {
        current = here;
        ref.current.querySelectorAll('nav a').forEach((a) => {
          if (a.getAttribute('href') === `#${here}`) a.setAttribute('aria-current', 'true');
          else a.removeAttribute('aria-current');
        });
      }
      const now = sections.find((el) => el.getBoundingClientRect().bottom > 28);
      if (now && now !== under) {
        under = now;
        const pin = getComputedStyle(now.querySelector('.pin') ?? now);
        const own = getComputedStyle(now);
        ref.current.style.setProperty('--bar', pin.backgroundColor === 'rgba(0, 0, 0, 0)' ? own.backgroundColor : pin.backgroundColor);
        ref.current.style.color = own.color;
      }
      if (next === shown) return;
      shown = next;
      ref.current.toggleAttribute('data-shown', next);
      ref.current.inert = !next;
    });
  }, []);

  return (
    <header className="sitenav" ref={ref} inert>
      <a href="#top" aria-label={person.name}>{first} <span className="last">{last}</span></a>
      <nav aria-label="Sections">
        {hero.nav.map((item) => (
          <a key={item.id} href={`#${item.id}`}>{item.en}</a>
        ))}
      </nav>
    </header>
  );
}
