import About from "@/components/About";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import GarvisShowcase from "@/components/GarvisShowcase";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Projects from "@/components/Projects";

export default function Home() {
  return (
    <>
      <a href="#innehall" className="skip-link">
        Hoppa till innehållet
      </a>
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
