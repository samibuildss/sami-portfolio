import HeroSwitcher from "./HeroSwitcher";

function ArrowIcon() {
  return (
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
  );
}

export default function Hero() {
  return (
    <section id="top" className="hero">
      <div className="hero-grid-bg" aria-hidden="true" />

      <div className="hero-inner">
        <div className="hero-meta">
          <p className="hero-eyebrow">
            <span className="hero-eyebrow__index">00</span>
            Sami Houtsonen
          </p>
          <p className="hero-role">AI, agenter och automatisering</p>
        </div>

        <div className="hero-layout">
          <div>
            <h1 className="hero-title">
              <span className="hero-title__line">Från idé till</span>
              <span className="hero-title__line">något som</span>
              <span className="hero-title__line hero-title__accent">
                fungerar
                <span className="hero-title__dot">.</span>
              </span>
            </h1>

            <div className="hero-copy">
              <p className="hero-lede">
                Jag heter Sami Houtsonen och bygger egna projekt inom AI,
                agenter och automatisering. Huvudprojektet är GARVIS – en
                digital arbetspartner under utveckling.
              </p>
              <p className="hero-invite">
                Jag söker andra som bygger för att utbyta erfarenheter, testa
                idéer och utveckla projekt tillsammans, och tar gärna mindre,
                tydligt avgränsade uppdrag.
              </p>

              <div className="hero-actions">
                <a href="#kontakt" className="btn-primary">
                  Hör av dig om ett samarbete
                  <ArrowIcon />
                </a>
                <a href="#projekt" className="btn-secondary">
                  Se mina projekt
                </a>
              </div>
            </div>
          </div>

          <div className="hero-switcher">
            <HeroSwitcher />
          </div>
        </div>
      </div>
    </section>
  );
}
