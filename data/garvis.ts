export const garvis = {
  id: "garvis",
  name: "GARVIS",
  status: "Under utveckling" as const,
  subtitle: "En digital arbetspartner för tiden när jag är upptagen.",
  summary:
    "GARVIS är mitt nuvarande fokus: en AI-assistent som ska ta emot uppdrag, hålla ordning och återkomma med resultat medan jag jobbar eller studerar. Jag utforskar också flöden för mejl, kvitton och dokument.",
  motivation:
    "Idén kommer från ett eget behov: jag vill kunna driva mina projekt framåt även när tiden inte räcker till.",
  builtSoFar: [
    "Uppdragskö och worker för att hantera uppgifter.",
    "Godkännandeflöden, rapporter och mobilnotiser.",
    "Utveckling och simulerade tester av mejl- och kvittoflöden.",
  ],
  direction: [
    "GARVIS som huvudagent.",
    "Möjlighet att lägga till högst tre extra agenter för olika uppgifter.",
    "Samordning, uppföljning och kontroll över arbetet.",
    "Kommunikation med text och på sikt röst.",
  ],
  screenshot: {
    src: "/projects/garvis/overview.png",
    cardSrc: "/projects/garvis/overview-card.png",
    alt: "JARVIS – översikt med uppdrag som väntar på beslut, kö och schemalagd start (demodata)",
    caption:
      "Skärmbild från JARVIS-gränssnittet. Utvecklas vidare som GARVIS.",
    width: 1280,
    height: 900,
  },
};