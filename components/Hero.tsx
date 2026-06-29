export default function Hero() {
  return (
    <section className="relative overflow-hidden px-6 pb-16 pt-28 lg:px-8 lg:pb-20 lg:pt-32">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,rgba(99,102,241,0.16),transparent)]" />
        <div className="absolute -left-40 top-24 h-80 w-80 rounded-full bg-indigo-500/10 blur-3xl" />
        <div className="absolute -right-32 top-32 h-96 w-96 rounded-full bg-violet-500/10 blur-3xl" />
        <div className="absolute bottom-0 left-1/2 h-px w-3/4 -translate-x-1/2 bg-gradient-to-r from-transparent via-white/10 to-transparent" />
      </div>

      <div className="relative mx-auto max-w-6xl">
        <p className="animate-fade-in hero-label">Sami Houtsonen</p>

        <h1 className="animate-fade-in-up hero-title heading-gradient mt-5 max-w-[16ch]">
          Jag löser digitala problem{" "}
          <span className="block">för företag som vill växa smartare.</span>
        </h1>

        <p
          className="animate-fade-in-up hero-subtitle mt-6 max-w-xl"
          style={{ animationDelay: "0.1s" }}
        >
          Hemsidor som ger förtroende, AI som sparar tid och digitala verktyg
          som gör vardagen enklare. Jag tar er idé – och gör den till något ni
          faktiskt kan använda.
        </p>

        <p
          className="animate-fade-in-up mt-5 text-sm font-medium tracking-wide text-zinc-500"
          style={{ animationDelay: "0.15s" }}
        >
          AI-lösningar · Hemsidor · Automatisering
        </p>

        <div
          className="animate-fade-in-up mt-9 flex max-w-md flex-col gap-3 sm:max-w-none sm:flex-row sm:flex-wrap sm:gap-4"
          style={{ animationDelay: "0.2s" }}
        >
          <a href="#kontakt" className="btn-primary">
            Boka ett möte
          </a>
          <a href="#projekt" className="btn-secondary">
            Se vad jag byggt
          </a>
        </div>
      </div>
    </section>
  );
}
