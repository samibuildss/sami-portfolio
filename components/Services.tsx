import { services } from "@/data/services";
import ScrollReveal from "./ScrollReveal";
import ServiceIcon from "./ServiceIcon";

function ServiceArrow() {
  return (
    <svg
      className="h-4 w-4 text-zinc-500 transition-all duration-300 group-hover:translate-x-0.5 group-hover:text-indigo-400"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={1.5}
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"
      />
    </svg>
  );
}

export default function Services() {
  return (
    <section id="tjanster" className="section-padding px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <ScrollReveal>
          <p className="section-label">Tjänster</p>
          <h2 className="section-heading mt-3">Det här kan jag hjälpa till med</h2>
          <p className="section-description mt-5 max-w-2xl">
            Jag bygger tydliga och användarvänliga digitala lösningar för
            mindre företag och egna produktidéer.
          </p>
        </ScrollReveal>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4 lg:gap-5">
          {services.map((service) => (
            <ScrollReveal key={service.title} className="h-full">
              <article className="group flex h-full flex-col rounded-2xl border border-white/[0.08] bg-white/[0.03] p-5 card-hover sm:p-6">
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl border border-indigo-500/25 bg-gradient-to-br from-indigo-500/20 to-violet-500/10 shadow-[0_0_20px_rgba(99,102,241,0.12)] transition-all duration-300 group-hover:border-indigo-400/35 group-hover:shadow-[0_0_24px_rgba(99,102,241,0.2)]">
                  <ServiceIcon icon={service.icon} large />
                </div>
                <h3 className="text-base font-bold tracking-tight text-white sm:text-lg">
                  {service.title}
                </h3>
                <p className="project-body mt-3 flex-1 text-sm sm:text-base">
                  {service.description}
                </p>
                <div className="mt-5 flex items-center gap-2">
                  <ServiceArrow />
                </div>
              </article>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
