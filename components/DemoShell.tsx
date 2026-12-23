import type { ReactNode } from "react";
import PortfolioLink from "./PortfolioLink";

type DemoShellProps = {
  title: string;
  eyebrow: string;
  lede: string;
  steps: string[];
  storageNote?: string;
  wide?: boolean;
  children: ReactNode;
};

export default function DemoShell({
  title,
  eyebrow,
  lede,
  steps,
  storageNote,
  wide = false,
  children,
}: DemoShellProps) {
  return (
    <div className="demo-page">
      <header className="demo-header">
        <div className="demo-header__inner">
          <PortfolioLink className="demo-back-link">
            <svg
              className="h-4 w-4 shrink-0"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.9}
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M19 12H5M11 6l-6 6 6 6"
              />
            </svg>
            Tillbaka till portfolion
          </PortfolioLink>
          <PortfolioLink
            className="demo-logo"
            ariaLabel="Sami Houtsonen – till portfolion"
          >
            Sami Houtsonen<span aria-hidden="true">.</span>
          </PortfolioLink>
        </div>
      </header>

      <main id="innehall" className={`demo-main${wide ? " demo-main--wide" : ""}`}>
        <div className="demo-intro">
          <p className="demo-eyebrow">
            <span className="demo-eyebrow__tag">Demo</span>
            {eyebrow}
          </p>
          <h1 className="demo-title">
            {title}
            <span aria-hidden="true">.</span>
          </h1>
          <p className="demo-lede">{lede}</p>
          <div className="demo-guide">
            <h2 className="demo-guide__title">Så testar du demon</h2>
            <ol className="demo-guide__list">
              {steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </div>
          <p className="demo-demo-note" role="note">
            <strong>Demoläge.</strong> Detta är en demonstration av gränssnitt och
            flöde. Inga riktiga bokningar, köp eller meddelanden skickas.
            {storageNote ? ` ${storageNote}` : ""}
          </p>
        </div>

        <div className="demo-stage">{children}</div>
      </main>

      <footer className="demo-footer">
        <div className="demo-footer__inner">
          <p>Demo av Sami Houtsonen – inga riktiga uppgifter skickas.</p>
          <PortfolioLink>Till portfolion</PortfolioLink>
        </div>
      </footer>
    </div>
  );
}
