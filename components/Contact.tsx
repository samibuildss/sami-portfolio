import { contactLinks } from "@/lib/contact";
import { isVerifiedSocialLink, socialLinks } from "@/lib/social";
import ScrollReveal from "./ScrollReveal";

const firstStepQuestions = [
  "Vad bygger du?",
  "Vad vill du testa eller lösa?",
  "Hur skulle ett första litet steg kunna se ut?",
];

export default function Contact() {
  return (
    <section id="kontakt" className="contact-section scroll-mt-header">
      <div className="contact-inner">
        <ScrollReveal>
          <div className="contact-top">
            <p className="eyebrow eyebrow--dark">
              <span className="eyebrow__num">04</span>
              Kontakt
            </p>
            <span className="contact-top__note">
              Sami Houtsonen · samidev.se
            </span>
          </div>

          <h2 className="contact-heading">
            <span className="contact-heading__row">Vad ska vi</span>
            <span className="contact-heading__row">
              <span>bygga?</span>
              <a
                href={contactLinks.sayHi}
                target="_blank"
                rel="noopener noreferrer"
                className="contact-arrow-link"
                aria-label="Mejla via Gmail om ett samarbete"
              >
                <svg
                  className="contact-arrow"
                  viewBox="0 0 100 100"
                  aria-hidden="true"
                >
                  <circle cx="50" cy="50" r="48" fill="currentColor" />
                  <path
                    d="M30 50h36M51 34l16 16-16 16"
                    fill="none"
                    strokeWidth={8}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </a>
            </span>
          </h2>
        </ScrollReveal>

        <div className="contact-grid">
          <ScrollReveal className="reveal--left">
            <div className="contact-copy">
              <p>
                Berätta vad du bygger, var du står och vad du vill testa
                tillsammans. Det kan vara erfarenhetsutbyte, ett gemensamt
                projekt eller ett mindre, tydligt avgränsat uppdrag.
              </p>
              <p>Du behöver inte ha en färdig plan. Några meningar räcker:</p>
            </div>
          </ScrollReveal>

          <ScrollReveal className="reveal--right" delay={70}>
            <div className="contact-actions">
              <ul className="contact-questions">
                {firstStepQuestions.map((item, index) => (
                  <li key={item}>
                    <span aria-hidden="true">0{index + 1}</span>
                    {item}
                  </li>
                ))}
              </ul>

              <ul className="contact-buttons">
                <li>
                  <a
                    href={contactLinks.sayHi}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary"
                  >
                    Mejla via Gmail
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
                </li>
                <li>
                  <a href={contactLinks.mailto} className="btn-secondary">
                    Öppna i din mejlapp
                  </a>
                </li>
                {isVerifiedSocialLink(socialLinks.github) && (
                  <li>
                    <a
                      href={socialLinks.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-secondary"
                    >
                      GitHub
                    </a>
                  </li>
                )}
                {isVerifiedSocialLink(socialLinks.linkedin) && (
                  <li>
                    <a
                      href={socialLinks.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-secondary"
                    >
                      LinkedIn
                    </a>
                  </li>
                )}
              </ul>

              <div className="contact-email">
                <p className="contact-email__label">E-post</p>
                <a
                  href={contactLinks.mailto}
                  className="contact-email__link"
                >
                  {contactLinks.email}
                </a>
              </div>

              <p className="contact-note">
                Mejla via Gmail öppnar ett nytt mejl i Gmail. Öppna i din
                mejlapp använder mejlprogrammet på din enhet. Sidan har inget
                formulär.
              </p>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
