import { skillCategories } from "@/data/skills";
import ScrollReveal from "./ScrollReveal";

export default function Skills() {
  return (
    <section id="kompetenser" className="section-padding px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <ScrollReveal>
          <p className="section-label">Kompetens</p>
          <h2 className="section-heading mt-3">Vad jag arbetar med</h2>
          <p className="section-description mt-5 max-w-2xl">
            Jag kombinerar teknik, struktur och design för att få idéer att
            fungera i verkligheten.
          </p>
        </ScrollReveal>

        <div className="mt-10 grid gap-5 md:grid-cols-3 md:gap-6">
          {skillCategories.map((category) => (
            <ScrollReveal key={category.title}>
              <article className="h-full rounded-2xl border border-white/[0.08] bg-white/[0.03] p-5 card-hover sm:p-6">
                <h3 className="text-lg font-bold text-white">{category.title}</h3>
                <div className="mt-4 flex flex-wrap gap-2">
                  {category.items.map((item) => (
                    <span
                      key={item}
                      className="rounded-md border border-white/10 bg-white/[0.04] px-3 py-1.5 text-sm text-zinc-300"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </article>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
