import { workSteps } from "@/data/work-process";
import ScrollReveal from "./ScrollReveal";

export default function WorkProcess() {
  return (
    <section id="arbetssatt" className="section-padding px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <ScrollReveal>
          <p className="section-label">Så jobbar vi</p>
          <h2 className="section-heading heading-gradient mt-3">Enkelt samarbete, tydligt resultat</h2>
          <p className="section-description mt-5 max-w-2xl">
            Ni behöver inte vara tech-kunniga. Jag guidar er genom hela resan –
            från första samtalet till färdig lösning.
          </p>
        </ScrollReveal>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {workSteps.map((item) => (
            <ScrollReveal key={item.step}>
              <article className="glass-card h-full rounded-2xl p-5 card-hover sm:p-6">
                <span className="text-xs font-bold tracking-widest text-indigo-400">
                  {item.step}
                </span>
                <h3 className="mt-3 text-base font-bold text-white sm:text-lg">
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
