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
const FAR =
  'M-900 1180 L-500 1000 L-220 1090 L60 860 L240 960 L520 700 L700 830 L860 760 L1160 940 L1420 720 L1640 840 L1960 560 L2160 700 L2380 620 L2700 860 L2980 640 L3260 780 L3600 560 L3900 720 L4300 600 L5200 900 V3200 H-900Z';
const MID =
  'M-900 1330 L-600 1230 L-300 1300 L80 1120 L380 1240 L760 1010 L1020 1130 L1400 960 L1700 1080 L2040 850 L2320 980 L2700 760 L3000 900 L3340 720 L3700 880 L4200 760 L5200 1000 V3200 H-900Z';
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
    const y = vh * (small ? 0.9 : lerp(0.86, 0.78, k)) - at.y * unit;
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
    <section className="stage hiking" id="hiking" ref={ref} style={{ height: '680svh' }} aria-label={hiking.title}>
      <div className="pin">
        <svg className="land" aria-hidden="true">
          <g data-far="0.3"><path d={FAR} fill="#cbd8b0" /></g>
          <g data-far="0.6"><path d={MID} fill="#a5bb83" /></g>
          <g data-far="1">
            <path d={HILL} fill="#2f4a26" />
            <path d={TRAIL} fill="none" stroke="#8fa873" strokeWidth="5" strokeDasharray="4 16" strokeLinecap="round" />
            <path className="trail" d={TRAIL} fill="none" stroke="#ffb81f" strokeWidth="8" strokeLinecap="round" />
            <g className="flag" transform="translate(3120 430)"><path d="M0 0V-120" stroke="#17150f" strokeWidth="6" /><path d="M0-120 78-96 0-70Z" fill="#ffb81f" /><text x="24" y="-142" textAnchor="middle" fill="#1b2a16">{hiking.hike}</text></g>
            <g className="walker"><circle r="26" fill="#ffb81f" opacity=".35" /><circle r="13" fill="#fff" stroke="#17150f" strokeWidth="5" /><text className="climb" x="-10" y="82">+0 m</text></g>
          </g>
        </svg>

        <div className="captions">
          {hiking.steps.map((step, i) => {
            const Title = i === 0 ? 'h2' : 'h3';
            return (
              <div className="caption" key={step.title}>
                <Title>{step.title}</Title>
                <p>{step.body}</p>
                {step.note && <p className="note">{step.note}</p>}
                {i === STEPS - 1 && <p className="note">Built with {hiking.stack}.</p>}
                {i === STEPS - 1 && <a className="link" href={hiking.url} target="_blank" rel="noreferrer">{hiking.urlLabel}</a>}
              </div>
            );
          })}
        </div>

        <div className="shots">
          <img className="shot wide" src={asset('/img/hs-home.webp')} alt="Hiking Seekers home page in English" width={1630} height={813} />
          <img className="shot phone" src={asset('/img/hs-trip.webp')} alt="Akouker summit trip page: 12 km, 900 m climb, 6 to 7 hours" width={420} height={923} />
          <img className="shot card" src={asset('/img/hs-form.webp')} alt="Booking request form" width={1104} height={1544} />
          <img className="shot wide" src={asset('/img/hs-admin.webp')} alt="Admin screen listing tomorrow’s hikers, with a WhatsApp message in Arabic" width={1771} height={982} />
          <img className="shot phone" src={asset('/img/hs-ar.webp')} alt="Hiking Seekers home page in Arabic on a phone" width={420} height={923} />
        </div>

      </div>
    </section>
  );
}
