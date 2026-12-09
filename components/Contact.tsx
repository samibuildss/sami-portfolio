import { contactLinks } from "@/lib/contact";
import { isVerifiedSocialLink, socialLinks } from "@/lib/social";
import ScrollReveal from "./ScrollReveal";

export default function Contact() {
  return (
    <section
      id="kontakt"
      className="section-padding scroll-mt-header px-4 sm:px-6 lg:px-8"
    >
      <div className="mx-auto max-w-3xl">
        <ScrollReveal>
          <p className="section-label">Kontakt</p>
          <h2 className="section-heading mt-3 text-white">Hör av dig</h2>
          <p className="section-description readable-copy mt-4">
            Har du ett projekt på gång, eller vill du bolla en idé? Skicka ett
            mejl och berätta vad du bygger – jag svarar när jag har tid.
          </p>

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
              <a href={contactLinks.mailto} className="btn-secondary sm:!w-auto">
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
            Adressen:{" "}
            <a
              href={contactLinks.mailto}
              className="font-medium text-zinc-400 underline-offset-2 hover:text-zinc-300 hover:underline"
            >
              {contactLinks.email}
            </a>
          </p>

          <p className="mt-2 text-sm text-zinc-500">
            Sidan använder inget formulär. Mejlet skickas från din egen
            mejlklient.
          </p>
        </ScrollReveal>
      </div>
    </section>
  );
}
