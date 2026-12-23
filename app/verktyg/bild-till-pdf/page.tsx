import type { Metadata } from "next";
import PortfolioLink from "@/components/PortfolioLink";
import ImageToPdfTool from "@/components/ImageToPdfTool";
import "./tool.css";

export const metadata: Metadata = {
  title: "Bild till PDF – gör en PDF av dina bilder | Sami Houtsonen",
  description:
    "Välj bilder (JPG, PNG, WebP eller BMP), ordna dem, förhandsgranska PDF:en och ladda ned den när du vill. Bilderna bearbetas bara i din webbläsare och skickas inte till någon server.",
  alternates: {
    canonical: "/verktyg/bild-till-pdf",
  },
  openGraph: {
    title: "Bild till PDF – gör en PDF av dina bilder",
    description:
      "Välj bilder, ordna dem, förhandsgranska PDF:en och ladda ned den. Bilderna stannar i din webbläsare.",
    url: "/verktyg/bild-till-pdf",
    siteName: "samidev.se",
    locale: "sv_SE",
    type: "website",
  },
};

export default function BildTillPdfPage() {
  return (
    <div className="tool-page">
      <header className="tool-header">
        <div className="tool-header__inner">
          <PortfolioLink className="tool-back-link">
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
            className="tool-logo"
            ariaLabel="Sami Houtsonen – till portfolion"
          >
            Sami Houtsonen<span aria-hidden="true">.</span>
          </PortfolioLink>
        </div>
      </header>

      <main id="innehall" className="tool-main">
        <div className="tool-intro">
          <p className="eyebrow">
            <span className="eyebrow__num">Verktyg</span>
            Bild till PDF
          </p>
          <h1 className="tool-title">
            Bild till PDF<span aria-hidden="true">.</span>
          </h1>
          <p className="tool-lede">
            Välj bilder (JPG, PNG, WebP eller BMP), ordna dem i rätt ordning,
            förhandsgranska PDF:en och ladda ned den när du vill.
          </p>
          <p className="tool-privacy">
            <svg
              className="h-4 w-4 shrink-0"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.8}
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 3l7 3v5c0 4.4-2.9 8.2-7 9.5C7.9 19.2 5 15.4 5 11V6l7-3z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9.2 11.8l2 2 3.6-3.8"
              />
            </svg>
            <span>
              Bilderna bearbetas bara i din webbläsare. Inget skickas till
              servern och inget sparas.
            </span>
          </p>
        </div>

        <ImageToPdfTool />
      </main>

      <footer className="tool-footer">
        <div className="tool-footer__inner">
          <p>Bild till PDF är ett eget verktyg av Sami Houtsonen.</p>
          <PortfolioLink>Till portfolion</PortfolioLink>
        </div>
      </footer>
    </div>
  );
}
