import ScrollReveal from "./ScrollReveal";

export default function Collaboration() {
  return (
    <section className="section-padding px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl">
        <ScrollReveal>
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 text-center sm:p-8">
            <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Bygger du också med AI?
            </h2>
            <p className="section-description mx-auto mt-4 max-w-lg text-left sm:text-center">
              Jag vill gärna utbyta erfarenheter och testa mindre samarbeten med
              andra som bygger. Har du något på gång? Hör av dig nedan.
            </p>
            <div className="mt-6">
              <a href="#kontakt" className="btn-secondary sm:!w-auto">
                Gå till kontakt
              </a>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}