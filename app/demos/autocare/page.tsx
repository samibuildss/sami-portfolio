import type { Metadata } from "next";
import DemoShell from "@/components/DemoShell";
import "../demo.css";

export const metadata: Metadata = {
  title: "Västervik Auto Care – webbdesign-demo | Sami Houtsonen",
  description:
    "Testa en webbdesign-demo för en bilverkstad: startsida, tjänsteflikar, före/efter och ett bokningsformulär i demoläge. Inga bokningar skickas.",
  alternates: {
    canonical: "/demos/autocare",
  },
  openGraph: {
    title: "Västervik Auto Care – webbdesign-demo",
    description:
      "En interaktiv demo av en bilverkstads webbplats. Navigera mellan tjänster och prova bokningsformuläret utan att något skickas.",
    url: "/demos/autocare",
    siteName: "samidev.se",
    locale: "sv_SE",
    type: "website",
  },
};

export default function AutocareDemoPage() {
  return (
    <DemoShell
      eyebrow="Västervik Auto Care"
      title="Västervik Auto Care – webbdesign-demo"
      lede="En demo av hur en bilverkstads webbplats kan presentera tjänster, resultat och ett bokningsflöde. Företaget är påhittat och allt innehåll är exempel."
      steps={[
        "Bläddra på startsidan och öppna Tjänster. Välj flik med musen eller tangentbordets piltangenter.",
        "Läs om en tjänst och tryck på Boka denna tjänst – tjänsten förväljs i formuläret längst ned.",
        "Fyll i namn, e-post, tjänst och meddelande och testa formuläret. Kontrollera att felmeddelanden visas och att beskedet säger att inget skickades.",
        "På smal skärm: öppna menyn och kontrollera att sidan inte scrollar bakom menyn. Stäng med Escape.",
      ]}
      storageNote="Formuläret skickar inget och sparar inget. Kontaktuppgifter och omdömen är påhittade."
      wide
    >
      <iframe
        className="demo-frame"
        src="/demos/autocare/site.html"
        title="Västervik Auto Care – interaktiv webbdesign-demo"
        loading="eager"
      />
    </DemoShell>
  );
}
