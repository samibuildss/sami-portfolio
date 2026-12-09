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
    "En uppdragskö och en worker som tar hand om uppgifterna – grunden finns i prototypen.",
    "Godkännandeflöden, rapporter och mobilnotiser – provat i prototypen.",
    "Kvittouppdrag har jag provat lokalt på min egen dator.",
    "Mejlsändning har jag bara simulerat. Inget mejl har skickats på riktigt.",
  ],
  direction: [
    "GARVIS som huvudagent – inte byggt än.",
    "Möjlighet att lägga till högst tre extra agenter för olika uppgifter – planerat.",
    "Samordning, uppföljning och kontroll över arbetet – planerat.",
    "Kommunikation med text och på sikt röst – planerat.",
  ],
  conceptImage: {
    src: "/projects/garvis/concept.jpg",
    alt: "GARVIS – konceptbild för digital arbetspartner under utveckling",
    title: "Konceptbild",
    caption: "Konceptbild – inte färdigt produktgränssnitt.",
    width: 1024,
    height: 576,
  },
  readMore: {
    intro:
      "GARVIS ska bli en arbetspartner jag kan lämna uppdrag till när jag är upptagen med jobb, studier eller annat – och få tillbaka struktur, status och resultat istället för att allt bara ligger som lösa tankar.",
    whatItShouldDo: {
      title: "Vad jag vill att den ska kunna göra",
      items: [
        "Ta emot uppdrag i en kö och hålla reda på vad som väntar, pågår och är klart.",
        "Sammanställa rapporter och påminna när något behöver ditt godkännande innan nästa steg.",
        "Hjälpa till med vardagsflöden kring filer, mejl och kvitton – steg för steg, med tydlig historik.",
        "Kunna samarbeta med några fokuserade hjälpagenter för olika typer av uppgifter, med GARVIS som samordnare.",
        "På sikt kunna prata både via text och röst, beroende på situation.",
      ],
    },
    howIImagineUsingIt: {
      title: "Så tänker jag använda den",
      items: [
        "Skicka ett kort uppdrag på kvällen och läsa en sammanfattning när jag har tid.",
        "Godkänna eller avvisa förslag från mobilen utan att behöva sitta vid datorn hela tiden.",
        "Låta upprepande saker köas och genomföras i bakgrunden medan jag fokuserar på det som kräver mig.",
      ],
    },
    disclaimer:
      "Det här beskriver riktning och ambition – inte en färdig produkt. Mycket är prototyper och tester idag.",
  },
};