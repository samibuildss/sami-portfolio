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
    <section
      id="kontakt"
      className="section-padding scroll-mt-header px-4 sm:px-6 lg:px-8"
    >
      <div className="mx-auto max-w-3xl">
        <ScrollReveal>
          <div className="contact-card rounded-2xl p-6 sm:p-8">
            <p className="section-label">Kontakt</p>
            <h2 className="section-heading mt-3 text-white">
              Bygger du också med AI?
            </h2>

            <div className="readable-copy mt-5 space-y-4 text-base leading-relaxed text-zinc-300">
              <p>
                Berätta vad du bygger, var du står och vad du vill testa
                tillsammans. Det kan vara erfarenhetsutbyte, ett gemensamt
                projekt eller ett mindre, tydligt avgränsat uppdrag.
              </p>
              <p>Du behöver inte ha en färdig plan. Några meningar räcker:</p>
            </div>

            <ul className="mt-4 max-w-2xl space-y-2 text-base leading-relaxed text-zinc-300">
              {firstStepQuestions.map((item) => (
                <li key={item} className="flex gap-2">
                  <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-400" />
                  {item}
                </li>
              ))}
            </ul>

            <ul className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <li>
                <a
                  href={contactLinks.sayHi}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary sm:!w-auto"
                >
                  Mejla via Gmail
                </a>
              </li>
              <li>
                <a
                  href={contactLinks.mailto}
                  className="btn-secondary sm:!w-auto"
                >
                  Öppna i din mejlapp
                </a>
              </li>
              {isVerifiedSocialLink(socialLinks.github) && (
                <li>
                  <a
                    href={socialLinks.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-secondary sm:!w-auto"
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
                    className="btn-secondary sm:!w-auto"
                  >
                    LinkedIn
                  </a>
                </li>
              )}
            </ul>

            <p className="mt-6 text-sm text-zinc-500">
              E-post:{" "}
              <a
                href={contactLinks.mailto}
                className="font-medium text-zinc-400 underline-offset-2 hover:text-zinc-300 hover:underline"
              >
                {contactLinks.email}
              </a>
            </p>

            <p className="mt-2 text-sm leading-relaxed text-zinc-500">
              Mejla via Gmail öppnar ett nytt mejl i Gmail. Öppna i din mejlapp
              använder mejlprogrammet på din enhet. Sidan har inget formulär.
            </p>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
