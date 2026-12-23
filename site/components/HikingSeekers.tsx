'use client';

import { useCallback, useRef } from 'react';
import { hiking } from '@/content';
import { asset } from '@/lib/asset';
import { clamp, lerp, range, smooth } from '@/lib/math';
import { useStage, type StageInfo } from '@/lib/scroll';

/*
 * Scrolling walks a trail to a summit. The camera follows the walker along the ridge and
 * up it, and each stop on the way is one step of a booking.
 */
const TRAIL =
  'M160 1500 C420 1490 560 1440 760 1400 S1090 1350 1240 1250 S1560 1180 1740 1080 S2060 1010 2240 880 S2540 800 2700 640 S2960 520 3120 430';
const HILL = `${TRAIL} C3260 480 3400 620 3640 720 S4300 860 5200 900 V3200 H-900 V1530 C-500 1560 -100 1510 160 1500Z`;
/** A distant ridge: a few slow waves with smaller ones on top, drawn as one smooth line. */
function ridge(base: number, height: number, seed: number) {
  const points: [number, number][] = [];
  for (let x = -900; x <= 5200; x += 50) {
    const t = x / 1000 + seed;
    const wave = Math.sin(t * 2.1) * 0.5 + Math.sin(t * 4.7 + seed) * 0.26 + Math.sin(t * 11.3) * 0.09 + Math.sin(t * 23.9 + 1) * 0.04;
    points.push([x, Math.round(base - wave * height)]);
  }
  const line = points.slice(1).map(([x, y], i) => {
    const [px, py] = points[i];
    return `Q${px} ${py} ${(px + x) / 2} ${(py + y) / 2}`;
  });
  return `M-900 3200 L${points[0].join(' ')} ${line.join(' ')} L5200 3200Z`;
}
/** Far to near. Each one fades into the mist below it, so the edges stay soft. */
const RIDGES = [
  { depth: 0.18, path: ridge(960, 190, 0.6), top: '#c9d8cb', from: 760, to: 1230 },
  { depth: 0.32, path: ridge(1110, 210, 2.3), top: '#aac3b1', from: 880, to: 1400 },
  { depth: 0.5, path: ridge(1230, 200, 4.4), top: '#86a894', from: 1010, to: 1560 },
  { depth: 0.72, path: ridge(1400, 170, 7.1), top: '#5f8872', from: 1210, to: 1800 },
];
const STEPS = hiking.steps.length;
const FIRST = 0.13; // the title holds until here
const LAST = 0.86; // the summit is reached here

export function HikingSeekers() {
  const ref = useRef<HTMLElement>(null);

  const render = useCallback((stage: HTMLElement, p: number, { vw, vh, small }: StageInfo) => {
    const $ = <T extends Element>(s: string) => stage.querySelector<T>(s)!;
    const k = range(p, 0.03, LAST);

    const trail = $<SVGPathElement>('.trail');
    const length = trail.getTotalLength();
    const at = trail.getPointAtLength(length * k);
    trail.style.strokeDasharray = `${length}`;
    trail.style.strokeDashoffset = String(length * (1 - k));
    $<SVGGElement>('.walker').setAttribute('transform', `translate(${at.x} ${at.y})`);

    // Keep the walker near one spot on screen and move the mountain instead.
    const unit = (vh / 1000) * (small ? 0.62 : 0.9);
    const x = vw * lerp(small ? 0.2 : 0.12, small ? 0.5 : 0.3, k) - at.x * unit;
    const y = vh * (small ? 0.9 : lerp(0.86, vh < 760 ? 0.92 : 0.78, k)) - at.y * unit;
    stage.querySelectorAll<SVGGElement>('[data-far]').forEach((g) => {
      const d = Number(g.dataset.far);
      g.setAttribute('transform', `translate(${x * d} ${lerp(vh * 0.86 - 1500 * unit, y, d)}) scale(${unit})`);
    });

    $('.climb').textContent = `+${Math.round((smooth(k) * hiking.climb) / 10) * 10} m`;

    // Position in the list of steps, with a rest on each one.
    const raw = range(p, FIRST - 0.06, LAST) * (STEPS - 1);
    const at0 = Math.min(STEPS - 2, Math.floor(raw));
    const pos = at0 + smooth(range(raw - at0, 0, 0.42));
    stage.querySelectorAll<HTMLElement>('.caption').forEach((el, i) => {
      const o = clamp(1 - Math.abs(pos - i) * 2.2);
      el.style.opacity = String(o);
      el.style.transform = `translate3d(0, ${(i - pos) * 60}px, 0)`;
      el.style.visibility = o < 0.01 ? 'hidden' : 'visible';
    });
    stage.querySelectorAll<HTMLElement>('.shot').forEach((el, i) => {
      const off = i - pos;
      el.style.transform = `translate3d(0, ${off * 105}svh, 0) rotate(${off * 7}deg)`;
      el.style.visibility = Math.abs(off) >= 1 ? 'hidden' : 'visible';
    });
  }, []);
  useStage(ref, render);

  return (
    <section data-panel className="stage hiking" id="hiking" ref={ref} style={{ height: '360svh' }} aria-label={hiking.title}>
      <div className="pin">
        <svg className="land" aria-hidden="true">
          <defs>
            {RIDGES.map((r, i) => (
              <linearGradient key={r.depth} id={`ridge${i}`} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1={r.from} y2={r.to}>
                <stop stopColor={r.top} />
                <stop offset="1" stopColor="#e4ecdf" />
              </linearGradient>
            ))}
            <linearGradient id="hill" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="430" y2="2200">
              <stop stopColor="#41705a" />
              <stop offset="1" stopColor="#1d3a2e" />
            </linearGradient>
          </defs>
          {RIDGES.map((r, i) => (
            <g data-far={r.depth} key={r.depth}><path d={r.path} fill={`url(#ridge${i})`} /></g>
          ))}
          <g data-far="1">
            <path d={HILL} fill="url(#hill)" />
            <path d={TRAIL} fill="none" stroke="#9fc0a9" strokeWidth="5" strokeDasharray="4 16" strokeLinecap="round" />
            <path className="trail" d={TRAIL} fill="none" stroke="#fff" strokeWidth="8" strokeLinecap="round" />
            <g className="flag" transform="translate(3120 430)"><path d="M0 0V-120" stroke="#17150f" strokeWidth="6" /><path d="M0-120 78-96 0-70Z" fill="#2740e8" /><text x="24" y="-142" textAnchor="middle" fill="#1b2a16">{hiking.hike}</text></g>
            <g className="walker"><circle r="26" fill="#fff" opacity=".35" /><circle r="13" fill="#fff" stroke="#17150f" strokeWidth="5" /><text className="climb" x="-10" y="82">+0 m</text></g>
          </g>
        </svg>

        <div className="captions">
          {hiking.steps.map((step, i) => {
            const Title = i === 0 ? 'h2' : 'h3';
            return (
              <div className="caption" key={step.title}>
                {i === 0 && <p className="label">{hiking.label}</p>}
                <Title>{step.title}</Title>
                <p>{step.body}</p>
                {step.note && <p className="note">{step.note}{'credit' in step && <> <b>{step.credit}</b>.</>}</p>}
                {i === STEPS - 1 && <p className="note">Built with {hiking.stack}.</p>}
                {i === STEPS - 1 && <a className="link visit" href={hiking.url} target="_blank" rel="noreferrer">{hiking.urlLabel}</a>}
              </div>
            );
          })}
        </div>

        <div className="shots">
          <img className="shot wide" src={asset('/img/hs-home.webp')} alt="Hiking Seekers home page in English" width={1900} height={1200} />
          <img className="shot phone" src={asset('/img/hs-trip.webp')} alt="Akouker summit trip page: 12 km, 900 m climb, 6 to 7 hours" width={420} height={923} />
          <img className="shot card" src={asset('/img/hs-form.webp')} alt="Booking request form" width={1104} height={1544} />
          <img className="shot wide" src={asset('/img/hs-admin.webp')} alt="Admin screen listing tomorrow’s hikers, with a WhatsApp message in Arabic" width={1771} height={982} />
          <img className="shot phone" src={asset('/img/hs-ar.webp')} alt="Hiking Seekers home page in Arabic on a phone" width={420} height={923} />
        </div>

      </div>
    </section>
  );
}
