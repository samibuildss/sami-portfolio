import ScrollReveal from "./ScrollReveal";

const email = "deluxepenab@gmail.com";

export default function Contact() {
  return (
    <section id="kontakt" className="section-padding px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl">
        <ScrollReveal>
          <div className="contact-card rounded-2xl p-8 text-center sm:p-10 lg:p-12">
            <p className="section-label">Kontakt</p>
            <h2 className="section-heading mx-auto mt-3 max-w-xl">
              Har du en idé som borde bli verklighet?
            </h2>
            <p className="section-description mx-auto mt-5 max-w-lg">
              Jag är öppen för mindre webbprojekt, digitala verktyg och nya
              samarbeten.
            </p>

            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">
              <a href={`mailto:${email}`} className="btn-primary">
                Skicka e-post
              </a>
              <a href="#projekt" className="btn-secondary">
                Se mina projekt
              </a>
            </div>

            <a
              href={`mailto:${email}`}
              className="mt-5 inline-block text-xs text-zinc-600 transition-colors hover:text-zinc-500 sm:text-sm"
            >
              {email}
            </a>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
