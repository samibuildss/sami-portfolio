import { skillCategories } from "@/data/skills";
import ScrollReveal from "./ScrollReveal";

export default function Skills() {
  return (
    <section id="kompetenser" className="section-padding px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <ScrollReveal>
          <p className="section-label">Problem jag löser</p>
          <h2 className="section-heading heading-gradient mt-3">
            Känner ni igen er i något av det här?
          </h2>
          <p className="section-description mt-5 max-w-2xl">
            De flesta företag jag hjälper vill inte prata teknik – de vill att
            något ska fungera bättre. Här är vanliga utmaningar jag tar mig an.
          </p>
        </ScrollReveal>

        <div className="mt-10 grid gap-5 md:grid-cols-3 md:gap-6">
          {skillCategories.map((category) => (
            <ScrollReveal key={category.title}>
              <article className="glass-card h-full rounded-2xl p-5 card-hover sm:p-6">
                <h3 className="text-lg font-bold text-white">{category.title}</h3>
                <ul className="mt-4 space-y-2">
                  {category.items.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2 text-sm leading-relaxed text-zinc-300"
                    >
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-400" />
                      {item}
                    </li>
                  ))}
                </ul>
              </article>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
