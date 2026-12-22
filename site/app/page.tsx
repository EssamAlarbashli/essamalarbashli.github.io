import { Background } from '@/components/Background';
import { BuildStage } from '@/components/BuildStage';
import { Club } from '@/components/Club';
import { Contact } from '@/components/Contact';
import { HikingSeekers } from '@/components/HikingSeekers';
import { Intro } from '@/components/Intro';
import { ScrollRoot } from '@/components/ScrollRoot';
import { SiteNav } from '@/components/SiteNav';
import { Triangle } from '@/components/Triangle';
import { hiking, triangle } from '@/content';

export default function Home() {
  return (
    <ScrollRoot>
      <SiteNav />
      <main>
        <BuildStage />
        <Intro />
        <div id="work">
          {triangle.show && <Triangle />}
          {hiking.show && <HikingSeekers />}
        </div>
        <Club />
        <Background />
      </main>
      <Contact />
    </ScrollRoot>
  );
}
