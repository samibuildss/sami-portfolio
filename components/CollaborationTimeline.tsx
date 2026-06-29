import { collaborationSteps } from "@/data/collaboration-timeline";
import ScrollReveal from "./ScrollReveal";

export default function CollaborationTimeline() {
  return (
    <section id="samarbete" className="section-padding px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <ScrollReveal>
          <p className="section-label">Process</p>
          <h2 className="section-heading heading-gradient mt-3">
            Hur ett samarbete går till
          </h2>
          <p className="section-description mt-5 max-w-2xl">
            Fem tydliga steg – från första samtalet till färdig lösning ni kan
            använda direkt.
          </p>
        </ScrollReveal>

        <div className="timeline mt-12">
          {collaborationSteps.map((item, index) => (
            <ScrollReveal key={item.step} delay={index * 70}>
              <article className="timeline-item">
                <div className="timeline-marker">
                  <span className="timeline-step">{item.step}</span>
                </div>
                <div className="timeline-content glass-card card-hover p-5 sm:p-6">
                  <h3 className="text-base font-bold text-white sm:text-lg">
                    {item.title}
                  </h3>
                  <p className="project-body mt-2 text-sm leading-relaxed sm:text-base">
                    {item.description}
                  </p>
                </div>
              </article>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
