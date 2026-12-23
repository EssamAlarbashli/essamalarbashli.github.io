'use client';

import { useEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react';
import { asset } from '@/lib/asset';
import AnimatedContent from './react-bits/AnimatedContent';

/** Content rises into place as it scrolls into the page. */
export const Rise = ({ children, className, delay = 0, stagger = 0 }: { children: ReactNode; className?: string; delay?: number; stagger?: number }) => (
  <AnimatedContent container=".room" distance={28} duration={0.7} threshold={0.06} delay={delay} stagger={stagger} className={className}>
    {children}
  </AnimatedContent>
);

export function Pic({ src, alt, w, h, className, eager }: { src: string; alt: string; w: number; h: number; className?: string; eager?: boolean }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img className={className} src={asset(src)} alt={alt} width={w} height={h} loading={eager ? 'eager' : 'lazy'} decoding={eager ? 'sync' : 'async'} />;
}

export const Visit = ({ href, children }: { href: string; children: ReactNode }) => (
  <a className="visit" href={href} target="_blank" rel="noreferrer">{children}</a>
);

export type Chapter = { id: string; label: string };

/** The page's own small map: it follows along and jumps to a chapter. */
export function Chapters({ items }: { items: Chapter[] }) {
  const [at, setAt] = useState(0);
  const bar = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const room = document.querySelector('.room')!;
    const read = () => {
      if (!document.getElementById(items[0].id)) return; // the page is being swapped
      const tops = items.map((c) => document.getElementById(c.id)!.getBoundingClientRect().top);
      const line = innerHeight * 0.45;
      const end = room.scrollTop + room.clientHeight > room.scrollHeight - 40;
      const found = end ? items.length - 1 : Math.max(0, tops.findLastIndex((t) => t < line));
      setAt(found);
      bar.current!.style.transform = `scaleY(${items.length > 1 ? found / (items.length - 1) : 1})`;
    };
    read();
    room.addEventListener('scroll', read, { passive: true });
    return () => room.removeEventListener('scroll', read);
  }, [items]);
  return (
    <nav className="chapters" aria-label="On this page" style={{ '--n': items.length } as CSSProperties}>
      <i aria-hidden="true"><span ref={bar} /></i>
      {items.map((c, i) => (
        <button key={c.id} aria-current={i === at ? 'true' : undefined} onClick={() => document.getElementById(c.id)!.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth', block: 'start' })}>
          {c.label}
        </button>
      ))}
    </nav>
  );
}

/** A website in a browser window. Its long page moves by itself as the window crosses the screen. */
export const Browser = ({ src, alt, w = 1280, h, className = '' }: { src: string; alt: string; w?: number; h: number; className?: string }) => (
  <Rise className={`browser ${className}`}>
    <span aria-hidden="true"><i /><i /><i /></span>
    <div style={{ '--long': h / w } as CSSProperties}><Pic src={src} alt={alt} w={w} h={h} /></div>
  </Rise>
);

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const ease = (t: number) => t * t * (3 - 2 * t);

/**
 * Turns the scroll through a tall section into a position between its stops, resting on each one for a moment.
 * `paint` gets that position on every frame; the result is the stop to highlight and a way to jump to one.
 */
function useStops(root: RefObject<HTMLElement | null>, last: number, paint: (place: number) => void) {
  const [now, setNow] = useState(0);
  const draw = useRef(paint);
  useEffect(() => { draw.current = paint; });
  const run = () => root.current!.offsetHeight - (root.current!.firstElementChild as HTMLElement).offsetHeight;
  const top = () => root.current!.getBoundingClientRect().top - root.current!.closest('.room')!.getBoundingClientRect().top;

  useEffect(() => {
    if (calm()) return;
    const room = root.current!.closest('.room')!;
    let at = -1, frame = 0;
    const step = () => {
      if (!root.current) return; // the page is being swapped
      const to = Math.min(1, Math.max(0, -top() / run())) * last;
      at = at < 0 || Math.abs(to - at) < 0.002 ? to : at + (to - at) * 0.2;
      const i = Math.min(last - 1, Math.floor(at));
      const place = i + ease(Math.min(1, Math.max(0, (at - i - 0.22) / 0.56)));
      draw.current(place);
      setNow(Math.round(place));
      frame = at === to ? 0 : requestAnimationFrame(step);
    };
    const wake = () => { frame ||= requestAnimationFrame(step); };
    step();
    room.addEventListener('scroll', wake, { passive: true });
    addEventListener('resize', wake);
    return () => { cancelAnimationFrame(frame); room.removeEventListener('scroll', wake); removeEventListener('resize', wake); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [last]);

  const jump = (n: number) => {
    const room = root.current!.closest('.room')!;
    room.scrollTo({ top: room.scrollTop + top() + (n / last) * run(), behavior: 'smooth' });
  };
  return { now, jump };
}

type Stop = { label: string; at?: number; image?: string; alt?: string };
/**
 * A frame that stays put while the scroll moves what is inside it.
 * With `page`, one long screenshot travels from stop to stop. Without it, each stop's picture slides over the last.
 */
export function Tour({ id, stops, page, w, h }: { id?: string; stops: Stop[]; page?: { src: string; alt: string }; w: number; h: number }) {
  const root = useRef<HTMLElement>(null);
  const view = useRef<HTMLDivElement>(null);
  const last = stops.length - 1;
  const { now, jump } = useStops(root, last, (place) => {
    const box = view.current!;
    if (page) {
      const img = box.firstElementChild as HTMLElement;
      const top = (n: number) => Math.min((stops[n].at! / w) * img.offsetWidth, img.offsetHeight - box.offsetHeight);
      const from = top(Math.floor(place)), next = top(Math.min(last, Math.floor(place) + 1));
      img.style.transform = `translateY(${-(from + (next - from) * (place % 1))}px)`;
    } else {
      [...box.children].forEach((el, n) => {
        const under = Math.min(1, Math.max(0, place - n));
        (el as HTMLElement).style.transform = n > place ? `translateY(${Math.min(1, n - place) * 104}%)` : `scale(${1 - under * 0.05})`;
      });
    }
  });
  return (
    <section id={id} ref={root} className="tour" style={{ '--n': last, '--w': w, '--h': h } as CSSProperties}>
      <div className="stage">
        <div className="browser">
          {page && <span aria-hidden="true"><i /><i /><i /></span>}
          <div ref={view} className={page ? undefined : 'slides'}>
            {page ? <Pic src={page.src} alt={page.alt} w={w} h={h} eager /> : stops.map((s) => <Pic key={s.image} src={s.image!} alt={s.alt!} w={w} h={h} eager />)}
          </div>
        </div>
        <div className="stops">
          {stops.map((s, n) => <button key={s.label} aria-current={n === now ? 'step' : undefined} onClick={() => jump(n)}>{s.label}</button>)}
        </div>
      </div>
    </section>
  );
}

type Photo = { title: string; body: string; image: string; alt: string; ratio: number };
const TILT = [-2, 2.5, -3, 3, -2.5, 2];
/** One event after another: the whole photo lands on the pile while its name lights up. */
export function Journey({ photos }: { photos: Photo[] }) {
  const root = useRef<HTMLElement>(null);
  const pile = useRef<HTMLDivElement>(null);
  const { now, jump } = useStops(root, photos.length - 1, (place) => {
    [...pile.current!.children].forEach((el, n) => {
      const off = Math.max(0, n - place), under = Math.max(0, place - n), card = el as HTMLElement;
      card.style.transform = off ? `translateY(${Math.min(1.15, off * 1.15) * 100}vh) rotate(${TILT[n % 6] * (1 + off * 4)}deg)` : `rotate(${TILT[n % 6]}deg) scale(${1 - Math.min(under, 2) * 0.035})`;
      card.style.opacity = String(Math.min(1, Math.max(0, 2.6 - under)));
    });
  });
  return (
    <section ref={root} className="tour journey" style={{ '--n': photos.length - 1 } as CSSProperties}>
      <div className="stage">
        <ol>
          {photos.map((p, n) => (
            <li key={p.title} data-on={n === now || undefined}>
              <button aria-current={n === now ? 'step' : undefined} onClick={() => jump(n)}>{p.title}</button>
              <p>{p.body}</p>
            </li>
          ))}
        </ol>
        <div className="photos" ref={pile}>
          {photos.map((p) => <figure key={p.image} style={{ '--r': p.ratio } as CSSProperties}><Pic src={p.image} alt={p.alt} w={1000} h={Math.round(1000 / p.ratio)} eager /></figure>)}
        </div>
      </div>
    </section>
  );
}

/** True while at least `share` of the element is on screen. */
function useSeen(box: RefObject<Element | null>, share: number) {
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const watch = new IntersectionObserver(([e]) => setSeen(e.intersectionRatio >= share), { threshold: [0, share] });
    watch.observe(box.current!);
    return () => watch.disconnect();
  }, [box, share]);
  return seen;
}

/** Plays while you are looking at it and pauses once you scroll past. */
export function Clip({ src, poster, label }: { src: string; poster: string; label: string }) {
  const video = useRef<HTMLVideoElement>(null);
  const seen = useSeen(video, 0.5);
  useEffect(() => {
    if (seen && !calm()) video.current!.play().catch(() => {}); // a phone saving power may refuse; the play button is still there
    else video.current!.pause();
  }, [seen]);
  return <video ref={video} src={asset(src)} poster={asset(poster)} controls muted loop playsInline preload="none" aria-label={label} />;
}

/** The trail climbs to the summit as you reach it, then the flag goes up. */
export const Climb = () => (
  <svg className="climb" viewBox="0 0 1000 330" aria-hidden="true">
    <defs>
      <linearGradient id="fall" x2="0" y2="1"><stop offset="0.1" stopColor="var(--tint)" stopOpacity="0.6" /><stop offset="1" stopColor="var(--tint)" stopOpacity="0" /></linearGradient>
    </defs>
    <path className="far" d="M0 250C90 236 130 176 205 160S300 206 372 186 500 110 570 122 700 210 800 190 930 128 1000 150V330H0Z" fill="url(#fall)" />
    <path d="M0 300C80 296 120 262 200 252S310 262 372 232 440 176 510 166 590 176 630 138 690 62 730 62 800 128 850 164 950 214 1000 220V330H0Z" fill="url(#fall)" />
    <path className="route" pathLength={1} d="M0 300C80 296 120 262 200 252S310 262 372 232 440 176 510 166 590 176 630 138 690 62 730 62" />
    <g className="flag"><path d="M730 62V12" /><path d="M731 13L768 25 731 38Z" /></g>
  </svg>
);

/** The dark hall, lit only where the pointer holds the flame. */
export function Dark({ src, alt }: { src: string; alt: string }) {
  const box = useRef<HTMLDivElement>(null);
  const move = (x: number, y: number) => {
    const el = box.current!, r = el.getBoundingClientRect();
    el.style.setProperty('--x', `${((x - r.left) / r.width) * 100}%`);
    el.style.setProperty('--y', `${((y - r.top) / r.height) * 100}%`);
  };
  return (
    <div className="dark" ref={box} onPointerMove={(e) => move(e.clientX, e.clientY)}>
      <Pic src={src} alt={alt} w={1536} h={864} eager />
      <Pic src={src} alt="" w={1536} h={864} className="flame" eager />
    </div>
  );
}
