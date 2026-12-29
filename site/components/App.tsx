'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { business, card as cardWords, clientLane, floating, hello, person, ui } from '@/content';
import { titleOf } from '@/lib/seo';
import { asset } from '@/lib/asset';
import { homeLayout, homeWords, laneLayout } from '@/lib/pool/layout';
import type { Pool } from '@/lib/pool/pool';
import { Card } from './Card';
import { ROOMS } from './rooms';

const IDS = floating.map((f) => f.id);
/** Business owners see client work in the water, and nothing else. */
const forOwners = (room: string | null) => !!room?.startsWith('business');
const laneOf = (room: string) => (forOwners(room) ? IDS.filter((id) => clientLane.includes(id)) : IDS);
const BASE = `${asset('')}/`;

// A preview that is not served from its own address keeps the page in the hash instead.
const HASHED = BASE.startsWith('.');
const pathOf = (room: string | null) => (HASHED ? `#${room ?? ''}` : !room ? BASE : room === 'contact' ? `${BASE}#contact` : room === 'about' || forOwners(room) ? `${BASE}${room!.replace('-', '/')}/` : `${BASE}work/${room}/`);
const roomAt = ({ pathname, hash }: Location) => {
  const slug = /work\/([\w-]+)/.exec(pathname)?.[1];
  if (slug && ROOMS[slug]) return slug;
  const page = /\/(about|business(?:\/ar)?)\/?$/.exec(pathname)?.[1];
  if (page) return page.replace('/', '-');
  if (ROOMS[hash.slice(1)]) return hash.slice(1);
  return hash === '#club' ? 'about' : null;
};

export function App({ initial = null }: { initial?: string | null }) {
  const [room, setRoom] = useState<string | null>(initial);
  const [leaving, setLeaving] = useState(false);
  const [hover, setHover] = useState<string | null>(null);
  const [card, setCard] = useState(false);
  const [night, setNight] = useState(true);
  const [failed, setFailed] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const labels = useRef<Record<string, HTMLAnchorElement | null>>({});
  const scroller = useRef<HTMLElement>(null);
  const pool = useRef<Pool | null>(null);
  const now = useRef(room);
  const timer = useRef(0);

  const show = useCallback((next: string | null) => {
    if (next === now.current) return;
    const had = now.current;
    now.current = next;
    clearTimeout(timer.current);
    const swap = () => { setLeaving(false); setRoom(next); };
    if (had) { setLeaving(true); timer.current = window.setTimeout(swap, 170); } else swap();
    window.dispatchEvent(new Event('pool:arrange'));
  }, []);

  const open = useCallback((id: string | null) => {
    if (id === 'contact') { setCard(true); return; }
    setCard(false);
    if (id === now.current) { scroller.current?.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    try { history.pushState(null, '', pathOf(id)); } catch { /* sandboxed preview */ }
    show(id);
  }, [show]);

  // The address decides which page is open, so links, Back and refresh all work.
  useEffect(() => {
    const read = () => {
      setCard(location.hash === '#contact');
      show(roomAt(location));
    };
    read();
    setNight(document.documentElement.dataset.theme !== 'day');
    window.addEventListener('popstate', read);
    return () => window.removeEventListener('popstate', read);
  }, [show]);

  useEffect(() => {
    let dead = false, stop = () => {};
    const el = canvas.current!;
    (async () => {
      const [{ Pool }] = await Promise.all([import('@/lib/pool/pool'), document.fonts.load('700 40px "Alexandria Variable"').catch(() => [])]);
      if (dead) return;
      const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
      let p: Pool;
      try {
        p = new Pool({
          canvas: el, asset, calm,
          night: document.documentElement.dataset.theme !== 'day',
          onPick: (id) => open(id),
          onHover: setHover,
          place: (id, x, y, size, shown) => {
            const b = labels.current[id];
            if (!b) return;
            b.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
            b.style.setProperty('--size', `${size.toFixed(1)}px`);
            b.style.opacity = String(shown);
          },
        });
      } catch {
        setFailed(true);
        return;
      }
      pool.current = p;
      const font = '"Alexandria Variable", sans-serif';
      const lay = (how: 'drop' | 'swim' | 'jump') => {
        const w = innerWidth, h = innerHeight;
        const home = homeLayout(w, h, IDS);
        if (how !== 'swim') p.resize(w, h);
        p.arrange(now.current ? laneLayout(w, h, laneOf(now.current), forOwners(now.current) ? 'business' : now.current) : home, how);
        if (how !== 'swim') p.write(homeWords(w, h, home.pool, hello.title, w > h * 1.02 ? hello.lines : hello.tall, font), home.depth, font);
      };
      const swim = () => lay('swim'), jump = () => lay('jump');
      lay('drop');
      await p.ready();
      if (dead) { p.dispose(); return; }
      p.start();
      el.dataset.on = '';
      window.addEventListener('pool:arrange', swim);
      window.addEventListener('resize', jump);
      if (location.hostname === 'localhost') Object.assign(window, { pool: p });
      stop = () => { window.removeEventListener('pool:arrange', swim); window.removeEventListener('resize', jump); p.dispose(); };
    })();
    return () => { dead = true; stop(); };
  }, [open]);

  useEffect(() => {
    document.documentElement.dataset.theme = night ? 'night' : 'day';
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', night ? '#16131e' : '#f3f0ea');
    pool.current?.setNight(night);
  }, [night]);

  useEffect(() => {
    document.title = titleOf(room);
  }, [room]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && !document.querySelector('dialog[open]') && now.current) open(null); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const flip = () => {
    setNight(!night);
    try { localStorage.setItem('theme', night ? 'day' : 'night'); } catch { /* private browsing */ }
  };
  const Room = room ? ROOMS[room] : null;

  return (
    <div className="app" data-open={room ? '' : undefined} data-flat={failed ? '' : undefined}>
      <canvas ref={canvas} aria-hidden="true" />

      <header>
        <a className="name" href={pathOf(null)} onClick={(e) => { e.preventDefault(); open(null); }}>
          <svg viewBox="0 0 85 85" aria-hidden="true"><path d="M32 0v32H0v53h85V64H21V53h64V32H53V21h32V0Z" /></svg>
          <span>{person.name}</span>
        </a>
        {room && <a className="back" href={pathOf(null)} onClick={(e) => { e.preventDefault(); open(null); }}><i aria-hidden="true">←</i> {room === 'business-ar' ? business.ar.back : ui.back}</a>}
        {!room && <a className="door" href={pathOf('business')} onClick={(e) => { e.preventDefault(); open('business'); }}>{floating[1].label}</a>}
        <button className="theme" role="switch" aria-checked={night} aria-label="Night mode" onClick={flip}>
          <span aria-hidden="true">
            <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4.5" /><path d="M12 2.5v2.6M12 18.9v2.6M2.5 12h2.6M18.9 12h2.6M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8" /></svg>
            <svg viewBox="0 0 24 24"><path d="M20 14.2A8.3 8.3 0 0 1 9.8 4 8.3 8.3 0 1 0 20 14.2Z" /></svg>
          </span>
        </button>
      </header>

      <nav className="labels" aria-label="Pages">
        {floating.filter(({ id }) => !room || laneOf(room).includes(id)).map(({ id, label }) => (
          <a
            key={id} href={pathOf(id)} ref={(el) => { labels.current[id] = el; }}
            data-hover={hover === id ? '' : undefined} aria-current={(forOwners(room) ? 'business' : room) === id ? 'page' : undefined}
            onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); open(id); }} onFocus={() => pool.current?.point(id)} onBlur={() => pool.current?.point(null)}
            onPointerEnter={() => pool.current?.point(id)} onPointerLeave={() => pool.current?.point(null)}
          >
            <span>{label}</span>
          </a>
        ))}
      </nav>

      {!room && (
        <div className="sr">
          <h1>{person.name}. {hello.lines.join(' ')}</h1>
          <p>{cardWords.role} in {cardWords.place}. {cardWords.back} {business.en.offer.name}: {business.en.lead}</p>
        </div>
      )}
      {Room && (
        <main className="room" ref={scroller} key={room} data-leaving={leaving ? '' : undefined} tabIndex={-1}>
          <Room go={open} />
        </main>
      )}

      {card && <Card from={labels.current.contact} onClose={() => setCard(false)} />}
    </div>
  );
}
