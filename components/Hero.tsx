const currentWork = [
  {
    name: "GARVIS",
    detail: "Huvudprojekt, under utveckling",
    href: "#garvis",
  },
  {
    name: "Bild till PDF",
    detail: "Eget verktyg jag använder själv",
    href: "#projekt",
  },
  {
    name: "Samarbete",
    detail: "Seriösa samarbeten och mindre uppdrag",
    href: "#kontakt",
  },
];

export default function Hero() {
  return (
    <section className="relative overflow-hidden px-5 pt-24 pb-12 sm:px-6 sm:pt-28 lg:px-8 lg:pt-32 lg:pb-16">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(99,102,241,0.14),transparent)]" />

      <div className="relative mx-auto grid max-w-6xl gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-end lg:gap-14">
        <div>
          <p className="hero-label">Egna projekt · AI, agenter och automatisering</p>

          <h1 className="hero-title mt-4 max-w-[22ch] text-white">
            Jag bygger AI-projekt och söker seriösa samarbeten.
          </h1>

          <p className="hero-subtitle readable-copy mt-5 text-zinc-300">
            Jag heter Sami Houtsonen och bygger egna projekt inom AI, agenter
            och automatisering. Huvudprojektet är GARVIS – en digital
            arbetspartner under utveckling. Jag vill hitta andra som bygger för
            att utbyta erfarenheter, testa idéer och utveckla projekt
            tillsammans. Jag är också öppen för mindre, tydligt avgränsade
            uppdrag som passar projekten jag visar här.
          </p>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <a href="#kontakt" className="btn-primary">
              Hör av dig om ett samarbete
            </a>
            <a href="#projekt" className="btn-secondary">
              Se mina projekt
            </a>
          </div>
        </div>

        <aside className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 sm:p-5">
          <p className="text-[11px] font-semibold tracking-[0.14em] text-zinc-500 uppercase">
            Just nu
          </p>
          <ul className="mt-3 divide-y divide-white/5">
            {currentWork.map((item) => (
              <li key={item.name}>
                <a
                  href={item.href}
                  className="group flex items-baseline justify-between gap-4 rounded-lg px-1 py-2.5 transition-colors hover:bg-white/[0.03]"
                >
                  <span className="text-sm font-semibold text-white">
                    {item.name}
                  </span>
                  <span className="text-right text-xs leading-snug text-zinc-400 group-hover:text-zinc-300">
                    {item.detail}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </section>
  );
}
