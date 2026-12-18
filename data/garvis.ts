export const garvis = {
  id: "garvis",
  name: "GARVIS",
  status: "Under utveckling" as const,
  subtitle: "En digital arbetspartner för tiden när jag är upptagen.",
  summary:
    "GARVIS är mitt huvudprojekt: en digital arbetspartner som ska kunna ta emot uppdrag, arbeta vidare när användaren är upptagen och rapportera tillbaka. Prototypen har uppdragskö, godkännandeflöden, rapporter och mobilnotiser.",
  motivation:
    "Idén kommer från ett eget behov: jag vill kunna driva mina projekt framåt även när tiden inte räcker till.",
  builtSoFar: [
    "En uppdragskö som håller ordning på vad som väntar, pågår och är klart.",
    "Godkännandeflöden, rapporter och mobilnotiser – provat i prototypen.",
    "Ett lokalt provat flöde där ett uppdrag sorterar PDF-filer efter månad och skapar ett mejlutkast om resultatet.",
    "Filer flyttas först efter godkännande, och en genomförd flytt kan återställas.",
    "Mejlsändning är bara simulerad. Inget mejl har skickats på riktigt.",
  ],
  direction: [
    "GARVIS som huvudagent – inte byggt än.",
    "Möjlighet att lägga till högst tre extra agenter för olika uppgifter – planerat.",
    "Samordning, uppföljning och kontroll över arbetet – planerat.",
    "Kommunikation med text och på sikt röst – planerat.",
  ],
  closing:
    "Jag är intresserad av kontakt med andra som bygger AI-assistenter och agenter, särskilt kring samordning, godkännandeflöden och uppföljning.",
  pdfFlow: {
    title: "Ett lokalt provat flöde: PDF och mejlutkast",
    intro:
      "I ett lokalt provat uppdrag skriver du ett uppdrag, granskar planen och godkänner. Sedan flyttas PDF-filerna till månadsmappar och ett mejlutkast skapas om resultatet. Inget mejl skickas.",
    steps: [
      {
        label: "Uppdrag",
        caption:
          "Du skriver ett uppdrag i vanliga ord. JARVIS tolkar det och föreslår vilken uppgift som passar.",
        image: {
          src: "/projects/garvis/flow-uppdrag.png",
          alt: "JARVIS: ett skrivet uppdrag tolkas till förslaget att sortera PDF-filer och skriva ett mejlutkast",
          title: "Uppdrag",
          width: 390,
          height: 644,
        },
      },
      {
        label: "Granskning och godkännande",
        caption:
          "Planen visar filer, datum och månadsmapp. Inget flyttas förrän du godkänner.",
        image: {
          src: "/projects/garvis/flow-granskning.png",
          alt: "JARVIS: förhandsvisning av PDF-planen med tre valda filer och månadsmappen Dokument",
          title: "Granskning och godkännande",
          width: 390,
          height: 222,
        },
      },
      {
        label: "Resultat",
        caption:
          "Filerna flyttas till månadsmappar och rapporten visar vad som hände. Överhoppade filer redovisas.",
        image: {
          src: "/projects/garvis/flow-resultat.png",
          alt: "JARVIS: besked om att utkastet är klart utan att något skickats och att tre filer är flyttade",
          title: "Resultat",
          width: 390,
          height: 426,
        },
      },
      {
        label: "Mejlutkast",
        caption:
          "Ett utkast skrivs med siffror från det beräknade resultatet. Det ligger kvar för granskning och skickas inte.",
        image: {
          src: "/projects/garvis/flow-utkast.png",
          alt: "JARVIS: formulär för mejlutkast med ämnet PDF-sorteringen är klar och texten som säger att inget mejl skickas",
          title: "Mejlutkast",
          width: 390,
          height: 572,
        },
      },
    ],
  },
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
