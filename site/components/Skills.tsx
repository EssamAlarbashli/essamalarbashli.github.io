'use client';

import { useEffect, useRef } from 'react';
import { intro, skills } from '@/content';
import { asset } from '@/lib/asset';
import { range } from '@/lib/math';
import { onFrame } from '@/lib/scroll';

/** Who he is in one sentence, which fills in word by word on its way up, then what he works with. */
export function Skills() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const line = ref.current!.querySelector<HTMLElement>('.line')!;
    const words = [...line.querySelectorAll<HTMLElement>('span')];
    const photo = ref.current!.querySelector<HTMLElement>('.me img')!;
    let last = NaN;
    return onFrame(() => {
      const vh = window.innerHeight;
      const { top, height } = line.getBoundingClientRect();
      if (top === last || top > vh * 1.2 || top + height < -vh) return;
      last = top;
      const at = range(top + height / 2, vh * 0.9, vh * 0.48) * (words.length + 4);
      words.forEach((word, i) => { word.style.opacity = String(0.18 + 0.82 * range(at, i, i + 4)); });
      photo.style.transform = `translate3d(0, ${(range(top, vh, -height) - 0.5) * -7}%, 0) scale(1.1)`;
    });
  }, []);

  return (
    <section className="skills" id="about" ref={ref}>
      <div className="who panel-screen" data-panel>
        <p className="line">{intro.text.split(' ').map((word, i) => <span key={i}>{word} </span>)}</p>
        <div className="me"><img src={asset(intro.image)} alt={intro.alt} width={1500} height={1000} loading="lazy" /></div>
      </div>
      <div className="panel-screen" data-panel>
      <h2>{skills.title}</h2>
      <dl>
        {skills.groups.map((group) => (
          <div key={group.title}>
            <dt>{group.title}</dt>
            <dd><ul>{group.items.map((item) => <li key={item}>{item}</li>)}</ul></dd>
          </div>
        ))}
      </dl>
      </div>
    </section>
  );
}
