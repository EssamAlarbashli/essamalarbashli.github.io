import { Background } from '@/components/Background';
import { BuildStage } from '@/components/BuildStage';
import { Club } from '@/components/Club';
import { Contact } from '@/components/Contact';
import { ScrollRoot } from '@/components/ScrollRoot';
import { Skills } from '@/components/Skills';
import { SiteNav } from '@/components/SiteNav';
import { Work } from '@/components/Work';

export default function Home() {
  return (
    <ScrollRoot>
      <SiteNav home />
      <main>
        <BuildStage />
        <Skills />
        <Work />
        <Club />
        <Background />
      </main>
      <Contact />
    </ScrollRoot>
  );
}
