import ScrollReveal from "./ScrollReveal";

const contribute = [
  "Testning på Windows och Android.",
  "Att dokumentera fel och förbättringsförslag.",
  "Mindre utvecklingsuppgifter med hjälp av AI.",
  "Egna idéer och erfarenheter från mina projekt.",
];

const growthAreas = [
  "Hur AI-assistenter och agenter byggs och samordnas.",
  "Integrationer och automatisering.",
  "Felsökning, testning och kodförståelse.",
  "Vägen från prototyp till en användbar produkt.",
];

export default function About() {
  return (
    <section id="om-mig" className="section-padding scroll-mt-header px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl">
        <ScrollReveal>
          <p className="section-label">Om mig</p>
          <h2 className="section-heading mt-3 text-white">Vem jag är</h2>
          <div className="mt-6 space-y-4 text-base leading-relaxed text-zinc-300">
            <p>
              Jag jobbar på sjukhus och studerar. På fritiden bygger jag egna
              projekt – främst kring AI-assistenter, agenter och automatisering.
            </p>
            <p>
              Jag söker kontakt med andra som bygger och är öppen för mindre
              samarbeten där vi kan lära av varandra.
            </p>
            <p>
              Jag tar gärna initiativ och lär mig genom att bygga, testa och
              förbättra. Nu vill jag bidra i fler gemensamma projekt och
              utvecklas tillsammans med andra.
            </p>
          </div>
        </ScrollReveal>

        <div className="mt-10 grid gap-5 sm:grid-cols-2">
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
                Vad jag vill utvecklas inom
              </h3>
              <ul className="mt-4 space-y-2">
                {growthAreas.map((item) => (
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
      </div>
    </section>
  );
}