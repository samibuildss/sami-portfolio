import ScrollReveal from "./ScrollReveal";

const values = [
  {
    title: "Jag lyssnar först",
    description:
      "Innan jag föreslår något vill jag förstå ert problem, era kunder och vad ni vill uppnå.",
  },
  {
    title: "Enkelt slutar smart",
    description:
      "Bästa lösningen är den folk faktiskt använder – tydlig, snabb och utan onödig krångel.",
  },
  {
    title: "Resultat ni kan visa",
    description:
      "Ni ska kunna känna stolthet när ni visar hemsidan, verktyget eller lösningen för kunder och kollegor.",
  },
];

export default function About() {
  return (
    <section id="om-mig" className="section-padding px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <ScrollReveal>
          <p className="section-label">Vem jag är</p>
          <h2 className="section-heading heading-gradient mt-3">
            Problemlösare inom AI, webb och automatisering
          </h2>
        </ScrollReveal>

        <ScrollReveal delay={80}>
          <div className="about-intro glass-card mt-8 p-6 sm:p-8 lg:p-10">
            <p className="text-lg font-semibold text-white sm:text-xl">
              Hej, jag heter Sami Houtsonen.
            </p>
            <p className="project-body mt-4 text-base leading-relaxed sm:text-lg">
              Jag utvecklar AI-lösningar, moderna hemsidor och automatiseringar
              som hjälper företag att spara tid, få fler kunder och arbeta
              smartare.
            </p>
            <p className="project-body mt-4 text-base leading-relaxed sm:text-lg">
              Jag bygger lösningar som faktiskt används – inte bara ser bra ut.
            </p>
          </div>
        </ScrollReveal>

        <div className="mt-10 grid gap-4 sm:grid-cols-3 sm:gap-5">
          {values.map((item, index) => (
            <ScrollReveal key={item.title} delay={120 + index * 60}>
              <article className="glass-card group h-full p-5 card-hover sm:p-6">
                <div className="mb-4 h-1 w-10 rounded-full bg-indigo-500/70 transition-all duration-300 group-hover:w-14 group-hover:bg-indigo-400" />
                <h3 className="text-base font-bold text-white sm:text-lg">
                  {item.title}
                </h3>
                <p className="project-body mt-2 text-sm leading-relaxed">
                  {item.description}
                </p>
              </article>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
