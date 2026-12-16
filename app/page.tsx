import { IntroProvider } from '@/components/Intro';
import { Navbar } from '@/components/Navbar';
import { Hero } from '@/components/Hero';
import { About } from '@/components/About';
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
        <Hero />
        <About />
        <Experience />
        <Projects />
        <div className="py-10 md:py-16">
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
