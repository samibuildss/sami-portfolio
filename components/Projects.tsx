import {
  compactProjects,
  featuredProjects,
  primaryProject,
} from "@/data/projects";
import {
  CaseStudyCard,
  CompactProjectCard,
} from "./ProjectCard";
import ScrollReveal from "./ScrollReveal";

export default function Projects() {
  return (
    <section id="projekt" className="section-padding px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <ScrollReveal>
          <p className="section-label">Case studies</p>
          <h2 className="section-heading mt-3">Utvalda projekt</h2>
          <p className="section-description mt-5 max-w-2xl">
            Tre projekt som visar hur jag arbetar med funktion, design och
            användarupplevelse.
          </p>
        </ScrollReveal>

        <div className="mt-10 space-y-6 sm:space-y-8">
          <ScrollReveal>
            <CaseStudyCard project={primaryProject} size="primary" />
          </ScrollReveal>

          <div className="grid items-stretch gap-5 md:grid-cols-2">
            {featuredProjects.map((project) => (
              <ScrollReveal key={project.id} className="h-full">
                <CaseStudyCard project={project} size="featured" />
              </ScrollReveal>
            ))}
          </div>

          <div className="pt-4">
            <ScrollReveal>
              <h3 className="mb-5 text-sm font-semibold tracking-wider text-zinc-500 uppercase">
                Fler appar
              </h3>
            </ScrollReveal>
            <div className="grid items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {compactProjects.map((project) => (
                <ScrollReveal key={project.id} className="h-full">
                  <CompactProjectCard project={project} />
                </ScrollReveal>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
