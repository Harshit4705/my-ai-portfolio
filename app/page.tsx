import { IntroProvider } from '@/components/Intro';
import { Navbar } from '@/components/Navbar';
import { Story } from '@/components/Story';
import { Experience } from '@/components/Experience';
import { Projects } from '@/components/Projects';
import { Skills, SkillsTicker } from '@/components/Skills';
import { Recognition } from '@/components/Recognition';
import { Contact } from '@/components/Contact';
import { Footer } from '@/components/Footer';
import { ScrollProgress } from '@/components/ui/ScrollProgress';

// The AI assistant (components/Chatbot.tsx) is switched off for now.
// To bring it back, import it here and render <Chatbot /> inside <main>.

export default function Home() {
  return (
    <IntroProvider>
      <ScrollProgress />
      <Navbar />
      <main>
        <div id="top" />
        <Story />
        <Experience />
        <Projects />
        <div className="overflow-hidden py-16 md:py-24">
          <SkillsTicker />
        </div>
        <Skills />
        <Recognition />
        <Contact />
      </main>
      <Footer />
    </IntroProvider>
  );
}
