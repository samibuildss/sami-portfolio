import ScrollReveal from "./ScrollReveal";

const values = [
  {
    title: "Bygger på riktigt",
    description:
      "Jag lär mig genom att skapa fungerande produkter, inte bara övningar.",
  },
  {
    title: "Tänker i lösningar",
    description:
      "Jag fokuserar på vad användaren behöver och hur produkten ska fungera i praktiken.",
  },
  {
    title: "Förbättrar hela tiden",
    description:
      "Varje projekt utvecklas steg för steg genom testning, feedback och nya versioner.",
  },
];

export default function About() {
  return (
    <section id="om-mig" className="section-padding px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <ScrollReveal>
          <p className="section-label">Om mig</p>
          <h2 className="section-heading mt-3">Från idé till fungerande produkt</h2>
          <p className="section-description mt-5 max-w-2xl">
            Jag arbetar praktiskt och bygger lösningar genom riktiga projekt.
            Mitt fokus är att ta en idé, strukturera den och utveckla något som
            är tydligt, användbart och redo att visas upp.
          </p>
        </ScrollReveal>

        <div className="mt-10 grid gap-4 sm:grid-cols-3 sm:gap-5">
          {values.map((item) => (
            <ScrollReveal key={item.title}>
              <article className="group h-full rounded-2xl border border-white/[0.08] bg-white/[0.03] p-5 card-hover sm:p-6">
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
