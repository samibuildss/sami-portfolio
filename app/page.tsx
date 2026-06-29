import About from "@/components/About";
import BackgroundEffects from "@/components/BackgroundEffects";
import CollaborationTimeline from "@/components/CollaborationTimeline";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Projects from "@/components/Projects";
import Services from "@/components/Services";
import Skills from "@/components/Skills";
import Stats from "@/components/Stats";
import Trust from "@/components/Trust";
import WorkProcess from "@/components/WorkProcess";

export default function Home() {
  return (
    <>
      <BackgroundEffects />
      <Header />
      <main>
        <Hero />
        <About />
        <Services />
        <Stats />
        <Projects />
        <CollaborationTimeline />
        <Skills />
        <WorkProcess />
        <Trust />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
