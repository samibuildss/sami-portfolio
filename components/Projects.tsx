import { archivedProjects, featuredProjects } from "@/data/projects";
import { ProjectCard } from "./ProjectCard";
import ScrollReveal from "./ScrollReveal";

export default function Projects() {
  const [firstProject, secondProject, thirdProject, fourthProject] =
    featuredProjects;

  return (
    <section id="projekt" className="projects-section scroll-mt-header">
      <div className="projects-inner">
        <ScrollReveal>
          <div className="section-meta">
            <p className="eyebrow">
              <span className="eyebrow__num">02</span>
              Fler projekt
            </p>
            <span className="section-meta__note">
              Egna verktyg och demos
            </span>
          </div>

          <div className="projects-heading-row">
            <h2 className="projects-heading">
              Det jag bygger
              <span className="projects-heading__dot">.</span>
            </h2>
            <p className="projects-intro">
              GARVIS är huvudprojektet och fortfarande under utveckling. Under
              det ligger mindre verktyg och demos. Varje kort visar problem,
              lösning och aktuell status.
            </p>
          </div>
        </ScrollReveal>

        <div className="projects-stack">
          {firstProject && (
            <ScrollReveal className="reveal--left">
              <ProjectCard
                project={firstProject}
                number="02"
                variant="feature"
              />
            </ScrollReveal>
          )}

          {secondProject && (
            <ScrollReveal className="reveal--right" delay={40}>
              <ProjectCard
                project={secondProject}
                number="03"
                variant="feature"
                reverse
                tone="cream"
              />
            </ScrollReveal>
          )}

          {(thirdProject || fourthProject) && (
            <div className="projects-duo">
              {thirdProject && (
                <ScrollReveal className="reveal--left h-full">
                  <ProjectCard
                    project={thirdProject}
                    number="04"
                    variant="showcase"
                  />
                </ScrollReveal>
              )}
              {fourthProject && (
                <ScrollReveal className="reveal--right h-full" delay={50}>
                  <ProjectCard
                    project={fourthProject}
                    number="05"
                    variant="compact"
                  />
                </ScrollReveal>
              )}
            </div>
          )}

          {archivedProjects.length > 0 && (
            <>
              <ScrollReveal className="reveal--fade">
                <div className="projects-archive-head">
                  <h3>Tidigare projekt</h3>
                </div>
              </ScrollReveal>
              {archivedProjects.map((project, index) => (
                <ScrollReveal
                  key={project.id}
                  className="reveal--up"
                  delay={index * 40}
                >
                  <ProjectCard
                    project={project}
                    number={String(index + 6).padStart(2, "0")}
                    variant="archive"
                  />
                </ScrollReveal>
              ))}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
