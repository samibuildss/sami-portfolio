import ScrollReveal from "./ScrollReveal";

export default function Collaboration() {
  return (
    <section className="section-padding px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl">
        <ScrollReveal>
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
            <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Bygger du också med AI?
            </h2>
            <p className="section-description mt-4 max-w-lg">
              Jag vill utbyta erfarenheter och testa mindre samarbeten med andra
              som bygger. Hör av dig om du vill bolla idéer eller prova något
              tillsammans.
            </p>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
