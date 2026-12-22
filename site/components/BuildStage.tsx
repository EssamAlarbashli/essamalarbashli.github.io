'use client';

import { useCallback, useRef, type CSSProperties } from 'react';
import { hero, person } from '@/content';
import { Pattern } from '@/components/Pattern';
import { asset } from '@/lib/asset';
import { lerp, range, smooth, windowed } from '@/lib/math';
import { prefersReducedMotion, useStage, type StageInfo } from '@/lib/scroll';

/*
 * The opening scene. The first screen of the site is taken through the way it was made:
 *
 *   0.00–0.05  the finished page, full screen
 *   0.05–0.24  design: it shrinks onto a canvas and turns into a measured layout
 *   0.24–0.50  build: it tips over and separates into its components, then closes up
 *   0.50–0.69  both directions: every element crosses to the other side, in Arabic
 *   0.69–1.00  hand over: an admin panel edits the headline and publishes it
 */
const CAPTIONS: [number, number, number, number][] = [
  [0.11, 0.15, 0.23, 0.26],
  [0.27, 0.31, 0.44, 0.47],
  [0.49, 0.53, 0.67, 0.7],
  [0.72, 0.77, 2, 3],
];
const TYPE = [0.79, 0.88] as const;
const PUBLISH = 0.91;

/** Text in both languages, stacked in one box so the box can move while the words change. */
function Both({ en, ar, live }: { en: string; ar: string; live?: boolean }) {
  return (
    <span className="both">
      <span className="en" data-live={live || undefined}>{en}</span>
      <span className="ar" lang="ar" dir="rtl" aria-hidden="true">{ar}</span>
    </span>
  );
}

const depth = (z: number) => ({ '--z': z }) as CSSProperties;

export function BuildStage() {
  const ref = useRef<HTMLElement>(null);
  const flips = useRef<{ el: HTMLElement; dx: number }[]>([]);
  const published = useRef<boolean | null>(null);

  const measure = useCallback((page: HTMLElement) => {
    const width = page.offsetWidth;
    flips.current = [...page.querySelectorAll<HTMLElement>('[data-flip]')].map((el) => {
      let left = 0;
      for (let n: HTMLElement | null = el; n && n !== page; n = n.offsetParent as HTMLElement | null) left += n.offsetLeft;
      const size = el.querySelector('.size');
      if (size) size.textContent = `${el.offsetWidth} × ${el.offsetHeight}`;
      return { el, dx: width - 2 * left - el.offsetWidth };
    });
  }, []);

  const render = useCallback((stage: HTMLElement, p: number, { small, resized }: StageInfo) => {
    const page = stage.querySelector<HTMLElement>('.page')!;
    if (resized) measure(page);

    const shrink = smooth(range(p, 0.05, 0.16));
    const wire = shrink * (1 - smooth(range(p, 0.25, 0.32)));
    const tilt = smooth(range(p, 0.25, 0.35)) * (1 - smooth(range(p, 0.41, 0.49)));
    const spin = prefersReducedMotion() ? 0 : tilt;
    const scale = lerp(1, small ? 0.5 : 0.58, shrink) * lerp(1, small ? 0.86 : 0.88, spin);
    page.style.transform =
      `translate3d(${small ? 0 : 18 * shrink}vw, ${small ? -21 * shrink : 0}svh, 0) scale(${scale}) ` +
      `rotateX(${50 * spin}deg) rotateZ(${-24 * spin}deg)`;
    stage.style.setProperty('--shrink', String(shrink));
    stage.style.setProperty('--wire', String(wire));
    stage.style.setProperty('--open', String(tilt));
    stage.style.setProperty('--lift', String(spin));

    flips.current.forEach(({ el, dx }, i) => {
      const at = 0.505 + i * 0.006;
      const back = 0.685 + i * 0.003;
      const t = smooth(range(p, at, at + 0.075)) * (1 - smooth(range(p, back, back + 0.05)));
      el.style.setProperty('--x', `${dx * t}px`);
      el.style.setProperty('--ar', String(range(t, 0.45, 0.75)));
      el.style.setProperty('--en', String(1 - range(t, 0.25, 0.55)));
    });

    stage.querySelectorAll<HTMLElement>('.caption').forEach((el, i) => {
      const o = windowed(p, ...CAPTIONS[i]);
      el.style.opacity = String(o);
      el.style.transform = `translate3d(0, ${(1 - o) * 28}px, 0)`;
      el.style.visibility = o < 0.01 ? 'hidden' : 'visible';
    });

    // The draft: the old line is deleted, then the new one is typed.
    const typed = range(p, ...TYPE);
    const from = hero.headline.en;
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
  }, [measure]);

  useStage(ref, render);

  return (
    <section className="stage build" id="top" ref={ref} style={{ height: '380svh' }}>
      <div className="pin">
        <div className="captions">
          {hero.steps.map((step, i) => (
            <div className="caption" key={step.title}>
              <h2>{step.title}</h2>
              <p>{step.body}</p>
              {i === 3 && (
                <div className="panel" aria-hidden="true">
                  <div className="panel-top"><b>Home page</b><span className="state">Draft</span></div>
                  <small>Headline</small>
                  <div className="field"><span>{hero.headline.en}</span><i /></div>
                  <div className="publish">Publish</div>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="camera">
          <div className="page">
            <div className="ground" style={depth(0)} />
            <div className="el name" data-flip style={depth(3)}>{person.name}<span className="tag">Nav.tsx</span></div>
            <nav className="el menu" style={depth(3)} aria-label="Main">
              {hero.nav.map((item) => (
                <a key={item.id} data-flip href={`#${item.id}`}><Both en={item.en} ar={item.ar} /></a>
              ))}
            </nav>
            <div className="el pattern" data-flip style={depth(0.5)} aria-hidden="true">
              <Pattern />
              <span className="tag">Pattern.tsx</span>
            </div>
            <div className="el portrait" data-flip style={depth(1.3)}>
              <svg className="cross" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                <path d="M0 0 100 100M100 0 0 100" vectorEffect="non-scaling-stroke" />
              </svg>
              <img src={asset('/img/essam.webp')} alt="Portrait of Essam Alarbashli" width={1200} height={1200} fetchPriority="high" />
              <span className="size" aria-hidden="true" />
              <span className="tag">Portrait.tsx</span>
            </div>
            <h1 className="el headline" data-flip style={depth(2.4)}>
              <Both {...hero.headline} live />
              <span className="size" aria-hidden="true" />
              <span className="tag" aria-hidden="true">Headline.tsx</span>
            </h1>
            <p className="el sub" data-flip style={depth(1.8)}>
              <Both {...hero.sub} />
            </p>
            <a className="el cta" data-flip style={depth(1.8)} href="#work">
              <Both {...hero.cta} />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
