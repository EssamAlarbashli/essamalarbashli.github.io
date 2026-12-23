'use client';

import { useCallback, useRef, type CSSProperties } from 'react';
import { hero, person } from '@/content';
import { Wall } from '@/components/Wall';
import { lerp, range, smooth, windowed } from '@/lib/math';
import { prefersReducedMotion, useStage, type StageInfo } from '@/lib/scroll';

/*
 * The opening scene. The first screen of the site is taken through the way it was made:
 *
 *   0.00–0.06  the finished page, full screen
 *   0.06–0.38  design: it shrinks onto a canvas and turns into a measured layout
 *   0.38–0.68  build: it tips over and separates into its components, then closes up
 *   0.68–1.00  hand over: an admin panel edits the headline and publishes it
 */
const CAPTIONS: [number, number, number, number][] = [
  [0.14, 0.19, 0.34, 0.38],
  [0.4, 0.45, 0.6, 0.64],
  [0.68, 0.74, 2, 3],
];
const [first, last] = person.name.split(' ');
const TYPE = [0.76, 0.88] as const;
const PUBLISH = 0.91;

const depth = (z: number) => ({ '--z': z }) as CSSProperties;

export function BuildStage() {
  const ref = useRef<HTMLElement>(null);
  const published = useRef<boolean | null>(null);

  const render = useCallback((stage: HTMLElement, p: number, { small, resized }: StageInfo) => {
    const page = stage.querySelector<HTMLElement>('.page')!;
    if (resized) {
      const headline = stage.querySelector<HTMLElement>('.headline')!;
      headline.querySelector('.size')!.textContent = `${headline.offsetWidth} × ${headline.offsetHeight}`;
    }

    const shrink = smooth(range(p, 0.06, 0.2));
    const wire = shrink * (1 - smooth(range(p, 0.37, 0.45)));
    const tilt = smooth(range(p, 0.37, 0.48)) * (1 - smooth(range(p, 0.58, 0.68)));
    const spin = prefersReducedMotion() ? 0 : tilt;
    const scale = lerp(1, small ? 0.46 : 0.58, shrink) * lerp(1, small ? 0.86 : 0.88, spin);
    page.style.transform =
      `translate3d(${small ? 0 : 18 * shrink}vw, ${small ? -17 * shrink : 0}svh, 0) scale(${scale}) ` +
      `rotateX(${50 * spin}deg) rotateZ(${-24 * spin}deg)`;
    stage.style.setProperty('--shrink', String(shrink));
    stage.style.setProperty('--wire', String(wire));
    stage.style.setProperty('--open', String(tilt));
    stage.style.setProperty('--lift', String(spin));

    stage.querySelectorAll<HTMLElement>('.caption').forEach((el, i) => {
      const o = windowed(p, ...CAPTIONS[i]);
      el.style.opacity = String(o);
      el.style.transform = `translate3d(0, ${(1 - o) * 28}px, 0)`;
      el.style.visibility = o < 0.01 ? 'hidden' : 'visible';
    });

    // The draft: the old line is deleted, then the new one is typed.
    const typed = range(p, ...TYPE);
    const from = hero.headline;
    const text = typed < 0.35
      ? from.slice(0, Math.ceil(from.length * (1 - typed / 0.35)))
      : hero.draft.slice(0, Math.ceil(hero.draft.length * range(typed, 0.4, 1)));
    stage.querySelector('.field span')!.textContent = text;

    const isLive = p >= PUBLISH;
    if (isLive !== published.current) {
      published.current = isLive;
      stage.toggleAttribute('data-published', isLive);
      stage.querySelector('.state')!.textContent = isLive ? 'Published' : 'Draft';
      stage.querySelector('[data-live]')!.textContent = isLive ? hero.draft : from;
    }
  }, []);

  useStage(ref, render);

  return (
    <section data-panel className="stage build" id="top" ref={ref} style={{ height: '270svh' }}>
      <div className="pin">
        <div className="captions">
          {hero.steps.map((step, i) => (
            <div className="caption" key={step.title}>
              <h2>{step.title}</h2>
              <p>{step.body}</p>
              {i === 2 && (
                <div className="panel" aria-hidden="true">
                  <div className="panel-top"><b>Home page</b><span className="state">Draft</span></div>
                  <small>Headline</small>
                  <div className="field"><span>{hero.headline}</span><i /></div>
                  <div className="publish">Publish</div>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="camera">
          <div className="page">
            <div className="ground" style={depth(0)} />
            <Wall style={depth(0.5)} />
            <div className="el name" style={depth(3)}>
              <span>{first} <span className="last">{last}</span></span><span className="tag">Nav.tsx</span>
            </div>
            <nav className="el menu" style={depth(3)} aria-label="Main">
              {hero.nav.map((item) => (
                <a key={item.id} href={`#${item.id}`}>{item.label}</a>
              ))}
            </nav>
            <h1 className="el headline" style={depth(2.4)}>
              <span data-live>{hero.headline}</span>
              <span className="size" aria-hidden="true" />
              <span className="tag" aria-hidden="true">Headline.tsx</span>
            </h1>
            <p className="el sub" style={depth(1.8)}>{hero.sub}</p>
            <a className="el cta" style={depth(1.8)} href="#work">{hero.cta}</a>
          </div>
        </div>
      </div>
    </section>
  );
}
