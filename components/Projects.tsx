import { archivedProjects, featuredProjects } from "@/data/projects";
import GarvisShowcase from "./GarvisShowcase";
import { ProjectCard } from "./ProjectCard";
import ScrollReveal from "./ScrollReveal";

export default function Projects() {
  return (
    <section
      id="projekt"
      className="section-padding scroll-mt-header px-4 sm:px-6 lg:px-8"
    >
      <div className="mx-auto max-w-6xl">
        <ScrollReveal>
          <p className="section-label">Projekt</p>
          <h2 className="section-heading mt-3 text-white">Det jag bygger</h2>
          <p className="section-description mt-4 max-w-2xl">
            GARVIS är huvudprojektet och fortfarande under utveckling. Under det
            ligger mindre verktyg och demos – varje kort visar vad det gör och
            vad som fungerar idag.
          </p>
        </ScrollReveal>

        <div className="mt-8 space-y-10">
          <GarvisShowcase />

          <div>
            <ScrollReveal>
              <h3 className="text-base font-semibold text-white">
                Fler projekt
              </h3>
              <p className="mt-1 text-sm text-zinc-500">
                Egna verktyg och demos. Klicka på ett kort för att se bilder och
                detaljer.
              </p>
            </ScrollReveal>
            <div className="mt-5 grid items-stretch gap-5 sm:grid-cols-2">
              {featuredProjects.map((project, index) => (
                <ScrollReveal key={project.id} delay={index * 40}>
                  <ProjectCard
                    project={project}
                    emphasized={project.id === "image-to-pdf-converter"}
                  />
                </ScrollReveal>
              ))}
            </div>
          </div>

          {archivedProjects.length > 0 && (
            <div>
              <ScrollReveal>
                <h3 className="text-sm font-semibold tracking-wide text-zinc-500 uppercase">
                  Tidigare projekt
                </h3>
              </ScrollReveal>
              <div className="mt-5 grid items-stretch gap-5 sm:grid-cols-2 lg:max-w-2xl">
                {archivedProjects.map((project) => (
                  <ScrollReveal key={project.id}>
                    <ProjectCard project={project} />
                  </ScrollReveal>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
