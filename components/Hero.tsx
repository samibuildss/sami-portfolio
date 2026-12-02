export default function Hero() {
  return (
    <section className="relative overflow-hidden px-6 pb-11 pt-28 lg:px-8 lg:pb-14 lg:pt-32">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(99,102,241,0.12),transparent)]" />

      <div className="relative mx-auto max-w-3xl">
        <h1 className="hero-title max-w-[20ch] text-white">
          Jag bygger med AI och vill ta idéer hela vägen.
        </h1>

        <p className="hero-subtitle readable-copy mt-5 text-zinc-300">
          Jag heter Sami, är 22 år och bygger AI-assistenter, webbappar och
          digitala verktyg med hjälp av Cursor. Vid sidan av jobb och studier
          utvecklar jag egna projekt och söker andra som vill bolla idéer, dela
          kunskap och bygga något tillsammans.
        </p>

        <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <a href="#garvis" className="btn-primary">
            Se mina projekt
          </a>
          <a href="#kontakt" className="btn-secondary">
            Säg hej
          </a>
        </div>
      </div>
    </section>
  );
}