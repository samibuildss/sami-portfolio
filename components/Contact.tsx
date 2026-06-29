import { contactLinks } from "@/lib/contact";
import ScrollReveal from "./ScrollReveal";

export default function Contact() {
  return (
    <section id="kontakt" className="section-padding px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl">
        <ScrollReveal>
          <div className="contact-card rounded-2xl p-8 text-center sm:p-10 lg:p-12">
            <p className="section-label">Nästa steg</p>
            <h2 className="section-heading heading-gradient mx-auto mt-3 max-w-xl">
              Låt oss prata om ert problem
            </h2>
            <p className="section-description mx-auto mt-5 max-w-lg">
              Oavsett om ni vet exakt vad ni vill ha – eller bara känner att
              något måste bli bättre – så räcker ett kort samtal för att komma
              igång. Ingen förpliktelse.
            </p>

            <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center sm:gap-4">
              <a href={contactLinks.meeting} className="btn-primary">
                Boka ett möte
              </a>
              <a href={contactLinks.quote} className="btn-secondary">
                Be om offert
              </a>
            </div>

            <p className="mt-6 text-sm text-zinc-500">
              Eller maila direkt:{" "}
              <a
                href={contactLinks.general}
                className="font-medium text-zinc-400 transition-colors hover:text-zinc-300"
              >
                {contactLinks.email}
              </a>
            </p>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
