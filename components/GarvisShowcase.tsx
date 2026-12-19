import { garvis } from "@/data/garvis";
import { contactLinks } from "@/lib/contact";
import GarvisFlow from "./GarvisFlow";
import GarvisReadMoreButton from "./GarvisReadMoreButton";
import GarvisVisual from "./GarvisVisual";
import ScrollReveal from "./ScrollReveal";
import StatusBadge from "./StatusBadge";

export default function GarvisShowcase() {
  return (
    <section id="garvis" className="garvis-section scroll-mt-header">
      <div className="garvis-inner">
        <ScrollReveal>
          <div className="section-meta">
            <p className="eyebrow">
              <span className="eyebrow__num">01</span>
              Huvudnummer
            </p>
            <StatusBadge status={garvis.status} emphasized />
          </div>

          <div className="garvis-title-row">
            <h2 className="garvis-title">
              {garvis.name}
              <span className="garvis-title__dot">.</span>
            </h2>
          </div>
        </ScrollReveal>

        <ScrollReveal delay={60} className="reveal--scale">
          <div className="garvis-hero-grid">
            <div className="garvis-visual-wrap">
              <GarvisVisual />
            </div>

            <aside className="garvis-aside" aria-label="Om GARVIS">
              <p className="garvis-subtitle">{garvis.subtitle}</p>

              <div className="garvis-aside__block">
                <p className="mini-label">Problem</p>
                <p>{garvis.problem}</p>
              </div>

              <div className="garvis-aside__block">
                <p className="mini-label">Lösning</p>
                <p>{garvis.solution}</p>
              </div>

              <p className="garvis-motivation">{garvis.motivation}</p>

              <GarvisReadMoreButton />
            </aside>
          </div>
        </ScrollReveal>

        <ScrollReveal delay={80} className="reveal--up">
          <GarvisFlow />
        </ScrollReveal>

        <ScrollReveal className="reveal--left">
          <div className="garvis-status-grid">
            <section className="garvis-panel garvis-panel--now">
              <p className="garvis-panel__kicker">Prototyp · lokalt testad</p>
              <h3 className="garvis-panel__title">Fungerande prototyp</h3>
              <p className="garvis-panel__sub">
                Lokalt testad prototyp under utveckling. Ännu inte lanserad som
                en publik tjänst.
              </p>
              <ul className="garvis-list">
                {garvis.builtSoFar.map((item) => (
                  <li key={item}>
                    <span className="garvis-list__mark" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </section>

            <section className="garvis-panel garvis-panel--next">
              <p className="garvis-panel__kicker">Planerat</p>
              <h3 className="garvis-panel__title">
                Planerat – inte byggt än
              </h3>
              <p className="garvis-panel__sub">
                Riktning och utforskning. Inget av detta finns i dag.
              </p>
              <ul className="garvis-list">
                {garvis.direction.map((item) => (
                  <li key={item}>
                    <span className="garvis-list__mark" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </ScrollReveal>

        <ScrollReveal className="reveal--fade" delay={60}>
          <div className="garvis-limits">
            <p className="garvis-limits__label">Begränsningar</p>
            <ul>
              <li>
                Mejlsändning är bara simulerad. Inget mejl har skickats på
                riktigt.
              </li>
              <li>
                Skärmbilder från ett lokalt provat flöde med syntetiska
                testfiler. Prototypens arbetsnamn är JARVIS, så det namnet syns
                i gränssnittet.
              </li>
              <li>
                Konceptbilden visar riktningen, inte ett färdigt
                produktgränssnitt.
              </li>
            </ul>
          </div>
        </ScrollReveal>

        <ScrollReveal className="reveal--up" delay={80}>
          <div className="garvis-closing">
            <p>{garvis.closing}</p>
            <a
              href={contactLinks.garvis}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary"
            >
              Prata GARVIS och samarbete
              <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.9}
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M5 12h14M13 6l6 6-6 6"
                />
              </svg>
            </a>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
