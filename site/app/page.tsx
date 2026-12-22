import { Background } from '@/components/Background';
import { Brand } from '@/components/Brand';
import { BuildStage } from '@/components/BuildStage';
import { Club } from '@/components/Club';
import { Contact } from '@/components/Contact';
import { Game } from '@/components/Game';
import { HikingSeekers } from '@/components/HikingSeekers';
import { ScrollRoot } from '@/components/ScrollRoot';
import { Sites } from '@/components/Sites';
import { Skills } from '@/components/Skills';
import { SiteNav } from '@/components/SiteNav';
import { Triangle } from '@/components/Triangle';
import { brand, game, hiking, triangle } from '@/content';

export default function Home() {
  return (
    <ScrollRoot>
      <SiteNav />
      <main>
        <BuildStage />
        <Skills />
        <div id="work">
          {triangle.show && <Triangle />}
          {hiking.show && <HikingSeekers />}
        </div>
        <Sites />
        {brand.show && <Brand />}
        {game.show && <Game />}
        <Club />
        <Background />
      </main>
      <Contact />
    </ScrollRoot>
  );
}
