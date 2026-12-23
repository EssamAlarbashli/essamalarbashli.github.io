'use client';

import { useCallback, useRef } from 'react';
import { triangle } from '@/content';
import { asset } from '@/lib/asset';
import { easeOut, lerp, range, smooth, windowed } from '@/lib/math';
import { useStage, type StageInfo } from '@/lib/scroll';

/*
 *   0.00–0.12  whose project it is, with the site beside the words
 *   0.12–0.42  the site moves to the middle and scrolls from its opening to the services section
 *   0.46–0.66  a seam crosses the screen and the English page becomes the Arabic one
 *   0.72–1.00  the admin portal comes forward
 */
const STRIPES = ['#f0803a', '#ef6a2c', '#e6452f', '#d92c7a', '#a12fa8', '#5b3bc4', '#2f62d6', '#1fa3dc'];
const CAPTIONS: [number, number, number, number][] = [
  [0.18, 0.23, 0.42, 0.45],
  [0.46, 0.5, 0.68, 0.71],
  [0.74, 0.79, 2, 3],
];

export function Triangle() {
  const ref = useRef<HTMLElement>(null);

  const render = useCallback((stage: HTMLElement, p: number, { vw, vh, small }: StageInfo) => {
    const $ = (s: string) => stage.querySelector<HTMLElement>(s)!;

    stage.querySelectorAll<HTMLElement>('.stripes i').forEach((el, i) => {
      const grow = easeOut(range(p, i * 0.012, 0.16 + i * 0.02));
      el.style.transform = `translate3d(0, ${lerp(105, -p * (10 + i * 4), grow)}%, 0)`;
    });

    const leave = smooth(range(p, 0.1, 0.19));
    $('.opening').style.opacity = String(1 - leave);
    $('.opening').style.transform = `translate3d(0, ${-leave * 24}svh, 0)`;
    $('.opening').style.visibility = leave > 0.99 ? 'hidden' : 'visible';

    const enter = smooth(range(p, 0.1, 0.24));
    const back = smooth(range(p, 0.7, 0.82));
    const site = $('.site');
    // Beside the words it takes just over half the width, centered on the screen's height.
    const beside = small ? 1 : Math.min(1.1, (vw * 0.54) / site.offsetWidth);
    const x = small ? 0 : vw * 0.96 - (site.offsetWidth * beside) / 2 - vw / 2;
    const y = small ? vh * (vh < 700 ? 0.47 : 0.42) : vh * 0.53 - site.offsetTop - site.offsetHeight / 2;
    site.style.transform = `translate3d(${lerp(x, 0, enter)}px, ${lerp(y, 0, enter) - back * vh * 0.07}px, 0) scale(${lerp(beside, 1, enter) - back * 0.12})`;
    site.style.opacity = String(1 - back * 0.7);

    // The page inside the frame scrolls from its opening section to its services.
    const film = $('.film');
    const last = film.lastElementChild as HTMLElement;
    film.style.transform = `translate3d(0, ${-smooth(range(p, 0.28, 0.4)) * last.offsetTop}px, 0)`;

    const seam = smooth(range(p, 0.48, 0.64));
    $('.arabic').style.clipPath = `inset(0 0 0 ${(1 - seam) * 100}%)`;
    const knob = $('.seam');
    knob.style.left = `${(1 - seam) * 100}%`;
    knob.style.opacity = String(windowed(p, 0.45, 0.48, 0.64, 0.67));

    const admin = $('.admin');
    const rise = easeOut(range(p, 0.71, 0.85));
    admin.style.transform = `translate3d(${small ? 0 : lerp(6, 0, rise)}vw, ${lerp(115, 0, rise)}svh, 0)`;

    stage.querySelectorAll<HTMLElement>('.caption').forEach((el, i) => {
      const o = windowed(p, ...CAPTIONS[i]);
      el.style.opacity = String(o);
      el.style.transform = `translate3d(0, ${(1 - o) * 24}px, 0)`;
      el.style.visibility = o < 0.01 ? 'hidden' : 'visible';
    });
  }, []);
  useStage(ref, render);

  return (
    <section data-panel className="stage triangle" id="triangle" ref={ref} style={{ height: '320svh' }} aria-label={triangle.title}>
      <div className="pin">
        <div className="stripes" aria-hidden="true">{STRIPES.map((c) => <i key={c} style={{ background: c }} />)}</div>

        <div className="opening">
          <p className="label">{triangle.label}</p>
          <h2>{triangle.title}</h2>
          <p>{triangle.summary}</p>
          <a className="link visit" href={triangle.url} target="_blank" rel="noreferrer">{triangle.urlLabel}</a>
        </div>

        <div className="screens">
          <div className="site frame">
            <div className="film">
              <img src={asset('/img/tri-home.webp')} alt="Triangle Events home page in English" width={1900} height={1200} />
              <div className="pair">
                <img src={asset('/img/tri-en.webp')} alt="The services section in English, with the heading on the left" width={1900} height={1200} />
                <img className="arabic" src={asset('/img/tri-ar.webp')} alt="The same section in Arabic, mirrored, with the heading on the right" width={1900} height={1200} />
                <div className="seam" aria-hidden="true"><span>EN</span><span lang="ar">ع</span></div>
              </div>
            </div>
          </div>
          <div className="admin frame">
            <img src={asset('/img/tri-admin.webp')} alt="Enquiries screen of the admin portal, with sample data" width={2158} height={1421} loading="lazy" />
          </div>
        </div>

        <div className="captions">
          {triangle.steps.map((step, i) => (
            <div className="caption" key={step.title}>
              <h3>{step.title}</h3>
              <div>
                <p>{step.body}</p>
                {i === 2 && <p className="note">{triangle.note} Built with {triangle.stack}.</p>}
                {i === 2 && <a className="link visit" href={triangle.url} target="_blank" rel="noreferrer">{triangle.urlLabel}</a>}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
