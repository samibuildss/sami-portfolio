import ScrollReveal from "./ScrollReveal";

const contribute = [
  "Mindre utvecklingsuppgifter med AI som stöd",
  "Testning på Windows och Android",
  "Tydlig dokumentation av fel och förbättringsförslag",
  "Egna idéer och erfarenheter från GARVIS och mina mindre verktyg",
];

const interests = [
  "AI-assistenter och hur agenter byggs och samordnas",
  "Integrationer och automatisering",
  "Felsökning, testning och kodförståelse",
  "Vägen från prototyp till en användbar produkt",
];

export default function About() {
  return (
    <section id="om-mig" className="about-section scroll-mt-header">
      <div className="about-inner">
        <ScrollReveal>
          <div className="section-meta section-meta--light">
            <p className="eyebrow eyebrow--dark">
              <span className="eyebrow__num">03</span>
              Om mig
            </p>
            <span className="section-meta__note">
              Sami Houtsonen · Egna projekt
            </span>
          </div>
        </ScrollReveal>

        <div className="about-grid">
          <div className="about-heading-col">
            <ScrollReveal className="reveal--left">
              <h2 className="about-heading">
                Jag lär mig genom att <span className="about-mark">bygga</span>,
                testa och förbättra.
              </h2>
              <p className="about-lead">
                I ett samarbete kan jag bidra med:
              </p>
              <p className="about-closing">
                Ett bra första steg kan vara något litet och konkret som vi kan
                testa, utvärdera och sedan bestämma nästa steg utifrån.
              </p>
              <a href="#kontakt" className="about-link">
                Hör av dig om ett samarbete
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
            </ScrollReveal>
          </div>

          <div className="about-lists">
            <ScrollReveal className="reveal--right" delay={60}>
              <div className="about-list-block">
                <h3 className="about-list-title">
                  <span>01</span>
                  Så kan jag bidra
                </h3>
                <ul className="about-list">
                  {contribute.map((item, index) => (
                    <li key={item}>
                      <span className="about-list__num" aria-hidden="true">
                        0{index + 1}
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </ScrollReveal>

            <ScrollReveal className="reveal--right" delay={100}>
              <div className="about-list-block">
                <h3 className="about-list-title">
                  <span>02</span>
                  Särskilt intresserad av
                </h3>
                <ul className="interest-list">
                  {interests.map((item, index) => (
                    <li key={item}>
                      <span className="interest-list__num" aria-hidden="true">
                        0{index + 1}
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </div>
    </section>
  );
}
