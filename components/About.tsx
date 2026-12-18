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
    <section id="om-mig" className="section-padding scroll-mt-header px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl">
        <ScrollReveal>
          <p className="section-label">Om mig</p>
          <h2 className="section-heading mt-3 text-white">
            Vad jag kan bidra med
          </h2>
          <p className="section-description readable-copy mt-5">
            Jag lär mig genom att bygga, testa och förbättra. I ett samarbete
            kan jag bidra med:
          </p>
        </ScrollReveal>

        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          <ScrollReveal delay={60}>
            <article className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-5 sm:p-6">
              <h3 className="text-base font-semibold text-white">
                Vad jag kan bidra med
              </h3>
              <ul className="mt-4 space-y-2">
                {contribute.map((item) => (
                  <li
                    key={item}
                    className="flex gap-2 text-sm leading-relaxed text-zinc-300"
                  >
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-400" />
                    {item}
                  </li>
                ))}
              </ul>
            </article>
          </ScrollReveal>

          <ScrollReveal delay={100}>
            <article className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-5 sm:p-6">
              <h3 className="text-base font-semibold text-white">
                Särskilt intresserad av
              </h3>
              <ul className="mt-4 space-y-2">
                {interests.map((item) => (
                  <li
                    key={item}
                    className="flex gap-2 text-sm leading-relaxed text-zinc-300"
                  >
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-violet-400" />
                    {item}
                  </li>
                ))}
              </ul>
            </article>
          </ScrollReveal>
        </div>

        <ScrollReveal delay={140}>
          <p className="readable-copy mt-8 text-base leading-relaxed text-zinc-300">
            Ett bra första steg kan vara något litet och konkret som vi kan
            testa, utvärdera och sedan bestämma nästa steg utifrån.
          </p>
        </ScrollReveal>
      </div>
    </section>
  );
}
