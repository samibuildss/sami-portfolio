import { garvis } from "@/data/garvis";
import { contactLinks } from "@/lib/contact";
import GarvisFlow from "./GarvisFlow";
import GarvisReadMoreButton from "./GarvisReadMoreButton";
import GarvisVisual from "./GarvisVisual";
import ScrollReveal from "./ScrollReveal";
import StatusBadge from "./StatusBadge";

export default function GarvisShowcase() {
  return (
    <div id="garvis" className="scroll-mt-header">
      <ScrollReveal>
        <article className="garvis-showcase overflow-hidden rounded-2xl border border-indigo-500/25">
          <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/8 px-5 py-4 sm:px-7 sm:py-5">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-indigo-300">
              Huvudprojekt
            </p>
            <StatusBadge status={garvis.status} emphasized />
          </header>

          <div className="grid lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
            <GarvisVisual />

            <div className="readable-copy p-6 sm:p-8">
              <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl lg:sr-only">
                {garvis.name}
              </h2>
              <p className="mt-2 text-sm font-medium text-indigo-200/90 sm:text-base">
                {garvis.subtitle}
              </p>

              <dl className="mt-5 space-y-4">
                <div>
                  <dt className="field-label">Problem</dt>
                  <dd className="project-body mt-1 text-sm leading-relaxed sm:text-[0.95rem]">
                    {garvis.problem}
                  </dd>
                </div>
                <div>
                  <dt className="field-label">Lösning</dt>
                  <dd className="project-body mt-1 text-sm leading-relaxed sm:text-[0.95rem]">
                    {garvis.solution}
                  </dd>
                </div>
              </dl>

              <p className="mt-4 text-sm text-zinc-400">{garvis.motivation}</p>
              <GarvisReadMoreButton />
            </div>
          </div>

          <div className="grid gap-0 border-t border-white/8 md:grid-cols-2">
            <div className="border-b border-white/8 p-5 sm:p-7 md:border-r md:border-b-0">
              <h3 className="text-sm font-semibold text-white">
                Fungerande prototyp
              </h3>
              <p className="mt-1 text-xs text-zinc-500">
                Lokalt testad prototyp under utveckling. Ännu inte lanserad
                som en publik tjänst.
              </p>
              <ul className="mt-3 space-y-2">
                {garvis.builtSoFar.map((item) => (
                  <li
                    key={item}
                    className="flex gap-2 text-sm leading-relaxed text-zinc-300"
                  >
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-400" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="p-5 sm:p-7">
              <h3 className="text-sm font-semibold text-white">
                Planerat – inte byggt än
              </h3>
              <p className="mt-1 text-xs text-zinc-500">
                Riktning och utforskning. Inget av detta finns i dag.
              </p>
              <ul className="mt-3 space-y-2">
                {garvis.direction.map((item) => (
                  <li
                    key={item}
                    className="flex gap-2 text-sm leading-relaxed text-zinc-400"
                  >
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-violet-400/80" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <GarvisFlow />

          <div className="readable-copy border-t border-white/8 px-5 py-4 sm:px-7">
            <p className="text-sm leading-relaxed text-zinc-300">
              {garvis.closing}
            </p>
            <div className="mt-4">
              <a
                href={contactLinks.garvis}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary !min-h-[46px] !py-2.5 text-sm sm:!w-auto"
              >
                Prata GARVIS och samarbete
              </a>
            </div>
          </div>
        </article>
      </ScrollReveal>
    </div>
  );
}
