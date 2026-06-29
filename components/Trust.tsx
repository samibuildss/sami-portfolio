import { trustItems } from "@/data/trust";
import ScrollReveal from "./ScrollReveal";

export default function Trust() {
  return (
    <section id="fortroende" className="section-padding px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <ScrollReveal>
          <p className="section-label">Förtroende</p>
          <h2 className="section-heading heading-gradient mt-3">
            Varför företag väljer att jobba med mig
          </h2>
          <p className="section-description mt-5 max-w-2xl">
            Det handlar inte bara om teknik – utan om samarbete, tydlighet och
            resultat ni kan lita på.
          </p>
        </ScrollReveal>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
          {trustItems.map((item, index) => (
            <ScrollReveal key={item.title} delay={index * 60}>
              <article className="glass-card trust-card card-hover h-full p-5 sm:p-6">
                <div className="trust-check" aria-hidden="true">
                  <svg
                    className="h-4 w-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2.5}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                </div>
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
