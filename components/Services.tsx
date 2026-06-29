import { services } from "@/data/services";
import ScrollReveal from "./ScrollReveal";
import ServiceIcon from "./ServiceIcon";

export default function Services() {
  return (
    <section id="tjanster" className="section-padding px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <ScrollReveal>
          <p className="section-label">Vad jag hjälper med</p>
          <h2 className="section-heading heading-gradient mt-3">
            Digitala lösningar som gör skillnad i er vardag
          </h2>
          <p className="section-description mt-5 max-w-2xl">
            Oavsett om ni behöver synas bättre online, spara tid med AI eller
            automatisera tråkiga uppgifter – jag fokuserar på lösningen, inte
            tekniken.
          </p>
        </ScrollReveal>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4 lg:gap-5">
          {services.map((service) => (
            <ScrollReveal key={service.title} className="h-full">
              <article className="glass-card group flex h-full flex-col rounded-2xl p-5 card-hover sm:p-6">
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl border border-indigo-500/25 bg-gradient-to-br from-indigo-500/20 to-violet-500/10 shadow-[0_0_20px_rgba(99,102,241,0.12)] transition-all duration-300 group-hover:border-indigo-400/35 group-hover:shadow-[0_0_24px_rgba(99,102,241,0.2)]">
                  <ServiceIcon icon={service.icon} large />
                </div>
                <h3 className="text-base font-bold tracking-tight text-white sm:text-lg">
                  {service.title}
                </h3>
                <p className="project-body mt-3 flex-1 text-sm sm:text-base">
                  {service.description}
                </p>
              </article>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
