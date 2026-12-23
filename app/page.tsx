import About from "@/components/About";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import GarvisShowcase from "@/components/GarvisShowcase";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import PortfolioScrollState from "@/components/PortfolioScrollState";
import Projects from "@/components/Projects";
import WorkshopBackground from "@/components/WorkshopBackground";

export default function Home() {
  return (
    <>
      <a href="#innehall" className="skip-link">
        Hoppa till innehållet
      </a>
      <PortfolioScrollState />
      <WorkshopBackground />
      <Header />
      <main id="innehall">
        <Hero />
        <GarvisShowcase />
        <Projects />
        <About />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
