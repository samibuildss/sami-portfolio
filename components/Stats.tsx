import { stats } from "@/data/stats";
import AnimatedCounter from "./AnimatedCounter";
import ScrollReveal from "./ScrollReveal";

export default function Stats() {
  return (
    <section id="resultat" className="section-padding px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <ScrollReveal>
          <p className="section-label">Erfarenhet</p>
          <h2 className="section-heading heading-gradient mt-3">
            Resultat i siffror
          </h2>
        </ScrollReveal>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
          {stats.map((stat, index) => (
            <ScrollReveal key={stat.label} delay={index * 80}>
              <article className="glass-card stat-card card-hover h-full p-6 sm:p-7">
                {stat.value !== undefined ? (
                  <AnimatedCounter value={stat.value} suffix={stat.suffix} />
                ) : (
                  <span className="stat-icon" aria-hidden="true">
                    <svg
                      className="h-7 w-7 text-indigo-400"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={1.5}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                  </span>
                )}
                <h3 className="mt-4 text-base font-bold text-white sm:text-lg">
                  {stat.label}
                </h3>
                {stat.description && (
                  <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                    {stat.description}
                  </p>
                )}
              </article>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
