export type ProjectStatus =
  | "Aktiv utveckling"
  | "Färdig prototyp"
  | "Färdig demo"
  | "Demo"
  | "Publicerad";

export type ProjectTier = "primary" | "featured" | "compact";

export type ProjectAccent = "emerald" | "indigo" | "orange";

export type ProjectScreenshot = {
  src: string;
  alt: string;
  title: string;
  width: number;
  height: number;
  displayMode?: "overview" | "scroll";
};

export type Project = {
  id: string;
  name: string;
  description: string;
  projectType?: string;
  problem?: string;
  solution?: string;
  result?: string;
  accent?: ProjectAccent;
  isFlagship?: boolean;
  highlights?: string[];
  longDescription?: string;
  features?: string[];
  tech: string[];
  tags: string[];
  status: ProjectStatus;
  demoUrl: string;
  githubUrl?: string;
  infoUrl: string;
  tier: ProjectTier;
  gradient: string;
  coverImage?: ProjectScreenshot;
  gallery?: ProjectScreenshot[];
};

export const projects: Project[] = [
  {
    id: "ai-football-pro",
    name: "AI Football Pro",
    description:
      "En plattform som samlar matcher, ligor och smarta analyser – så att användare slipper hoppa mellan olika sidor.",
    projectType: "AI-plattform",
    problem:
      "Fotbollsfans och analytiker måste leta information på flera ställen – det tar tid och blir rörigt.",
    solution:
      "En samlad tjänst med tydlig struktur, live-data och AI-drivna insikter som gör det enklare att följa och förstå matcher.",
    result:
      "En komplett plattform där allt finns på ett ställe – med live-data, AI-analys och mobilanpassad upplevelse.",
    isFlagship: true,
    highlights: ["Live-data", "AI", "Mobil"],
    accent: "emerald",
    features: [
      "Matchöversikt och ligor",
      "AI-driven matchanalys",
      "Live-data i realtid",
      "Mobilanpassat gränssnitt",
    ],
    tech: ["React", "Next.js", "TypeScript", "AI", "API"],
    tags: ["AI", "Webbplattform", "Live-data", "Analys"],
    status: "Aktiv utveckling",
    demoUrl: "#",
    infoUrl: "#",
    tier: "primary",
    gradient: "from-emerald-600/40 via-teal-500/20 to-indigo-600/40",
    coverImage: {
      src: "/projects/football/dashboard.png",
      alt: "AI Football Pro – dashboard med matcher och ligor",
      title: "Dashboard",
      width: 1601,
      height: 811,
    },
    gallery: [
      {
        src: "/projects/football/dashboard.png",
        alt: "AI Football Pro – dashboard med matcher och ligor",
        title: "Dashboard",
        width: 1601,
        height: 811,
      },
      {
        src: "/projects/football/aiproffs.png",
        alt: "AI Football Pro – analys och användargränssnitt",
        title: "Analys & gränssnitt",
        width: 1599,
        height: 811,
      },
      {
        src: "/projects/football/analysnny.png",
        alt: "AI Football Pro – matchanalys och statistik",
        title: "Analys",
        width: 1600,
        height: 812,
      },
    ],
  },
  {
    id: "smart-offertgenerator",
    name: "Smart Offertgenerator",
    description:
      "Ett verktyg som gör det enkelt att skapa professionella offerter, räkna ut pris och skicka färdiga PDF:er till kunder.",
    projectType: "Företagsverktyg",
    problem:
      "Småföretag lägger för mycket tid på offerter i Word eller Excel – och det ser ofta oprofessionellt ut.",
    solution:
      "Ett enkelt verktyg där man fyller i kund, tjänster och pris. Resten – summering, moms och PDF – sköts automatiskt.",
    result:
      "Offerter som tar minuter istället för timmar – med professionellt utseende och färdig PDF-export.",
    accent: "indigo",
    longDescription:
      "Smart Offertgenerator är byggd för företag som vill skicka tydliga offerter utan krångliga system. Fyll i företagsuppgifter, kundinformation och tjänster – verktyget räknar ut totalsumma och skapar en färdig PDF ni kan skicka direkt.",
    features: [
      "Företags- och kunduppgifter",
      "Offertrader med pris",
      "Automatisk summering och moms",
      "Export till PDF",
      "Sparade offerter",
    ],
    tech: ["React", "Next.js", "TypeScript", "PDF"],
    tags: ["Offerter", "PDF", "Administration", "Småföretag"],
    status: "Färdig prototyp",
    demoUrl: "#",
    infoUrl: "#",
    tier: "featured",
    gradient: "from-indigo-600/40 via-violet-500/20 to-purple-600/30",
    coverImage: {
      src: "/projects/offertgenerator/overview.png",
      alt: "Smart Offertgenerator – översikt med offertformulär",
      title: "Översikt",
      width: 1594,
      height: 810,
    },
    gallery: [
      {
        src: "/projects/offertgenerator/overview.png",
        alt: "Smart Offertgenerator – översikt med offertformulär",
        title: "Översikt",
        width: 1594,
        height: 810,
      },
      {
        src: "/projects/offertgenerator/offer-details.png",
        alt: "Smart Offertgenerator – offertdetaljer och offertrader",
        title: "Offertdetaljer",
        width: 1596,
        height: 813,
      },
      {
        src: "/projects/offertgenerator/summary-pdf.png",
        alt: "Smart Offertgenerator – summering och PDF-export",
        title: "Summering & PDF",
        width: 1596,
        height: 814,
      },
    ],
  },
  {
    id: "bilverkstad-hemsida",
    name: "Västervik Auto Care",
    description:
      "En modern hemsida för bilverkstad med tydliga tjänster, bokningsförfrågan och ett proffsigt första intryck.",
    projectType: "Företagshemsida",
    problem:
      "Verkstaden saknade en hemsida som speglade kvaliteten på arbetet – kunder visste inte vad de erbjöd eller hur man bokade.",
    solution:
      "En mobilanpassad sida med tydliga tjänster, enkel bokning och ett utseende som bygger förtroende direkt.",
    result:
      "En hemsida som ger ett professionellt första intryck och gör det enkelt för kunder att boka tid.",
    accent: "orange",
    longDescription:
      "Västervik Auto Care är en komplett hemsida för en modern bilverkstad. Sidan presenterar tjänster tydligt, gör det enkelt att skicka en bokningsförfrågan och ger ett professionellt första intryck – oavsett om kunden surfar på mobil eller dator.",
    features: [
      "Tydlig startsida med kontaktknappar",
      "Presentation av alla tjänster",
      "Boknings- och kontaktformulär",
      "Mobilanpassad design",
      "Recensioner och förtroende",
    ],
    tech: ["React", "Next.js", "TypeScript", "Responsiv design"],
    tags: ["Hemsida", "Bokning", "Mobilanpassad", "Lokal verksamhet"],
    status: "Färdig demo",
    demoUrl: "#",
    infoUrl: "#",
    tier: "featured",
    gradient: "from-orange-600/30 via-amber-500/15 to-zinc-600/30",
    coverImage: {
      src: "/projects/autocare/hero.png",
      alt: "Västervik Auto Care – startsida för bilverkstad",
      title: "Startsida",
      width: 1596,
      height: 786,
    },
    gallery: [
      {
        src: "/projects/autocare/hero.png",
        alt: "Västervik Auto Care – startsida för bilverkstad",
        title: "Startsida",
        width: 1596,
        height: 786,
      },
      {
        src: "/projects/autocare/services.png",
        alt: "Västervik Auto Care – presentation av verkstadens tjänster",
        title: "Tjänster",
        width: 1599,
        height: 812,
      },
      {
        src: "/projects/autocare/booking.png",
        alt: "Västervik Auto Care – boknings- och kontaktformulär",
        title: "Bokning",
        width: 1600,
        height: 813,
      },
    ],
  },
  {
    id: "smart-budget-tracker",
    name: "Smart Budget Tracker",
    description:
      "En app som hjälper privatpersoner hålla koll på inkomster, utgifter och sparmål – allt samlat på ett ställe.",
    projectType: "Budgetapp",
    problem:
      "Många har svårt att se var pengarna tar vägen och når sina sparmål utan tydlig översikt.",
    solution:
      "En enkel app med månadsöversikt, budget och sparmål som gör det lätt att fatta smartare beslut.",
    result:
      "Tydlig ekonomiöversikt som hjälper användare fatta bättre beslut och nå sina sparmål.",
    tech: ["React", "TypeScript", "Responsiv design"],
    tags: ["Privat ekonomi", "Budget", "Översikt", "Sparmål"],
    status: "Färdig prototyp",
    demoUrl: "#",
    infoUrl: "#",
    tier: "compact",
    gradient: "from-blue-600/30 via-cyan-500/15 to-indigo-600/25",
    coverImage: {
      src: "/projects/apps/budget-main.png",
      alt: "Smart Budget Tracker – fullständig översikt",
      title: "Fullständig översikt",
      width: 2157,
      height: 1106,
    },
    gallery: [
      {
        src: "/projects/apps/budget-main.png",
        alt: "Smart Budget Tracker – fullständig översikt",
        title: "Fullständig översikt",
        width: 2157,
        height: 1106,
        displayMode: "overview",
      },
      {
        src: "/projects/apps/budget-full.png",
        alt: "Smart Budget Tracker – budget och sparmål, inzoomad vy",
        title: "Budget & sparmål – inzoomad vy",
        width: 1083,
        height: 1099,
        displayMode: "scroll",
      },
    ],
  },
  {
    id: "cleanpilot",
    name: "CleanPilot",
    description:
      "Ett verktyg som hjälper dig hitta och städa bort onödiga filer på datorn – snabbt och utan att riskera viktiga dokument.",
    projectType: "Automatisering",
    problem:
      "Datorer blir långsamma och röriga när filer samlas på hög – men det är jobbigt att veta vad som kan tas bort.",
    solution:
      "Ett smart skanningsverktyg som hittar onödiga filer och guidar dig genom rensningen på ett säkert sätt.",
    result:
      "Snabbare dator och bättre ordning – utan risk att radera viktiga filer.",
    tech: ["Python", "AI", "Automation", "Desktop"],
    tags: ["Automatisering", "Filhantering", "Produktivitet"],
    status: "Demo",
    demoUrl: "#",
    infoUrl: "#",
    tier: "compact",
    gradient: "from-violet-600/30 via-fuchsia-500/15 to-indigo-600/25",
    coverImage: {
      src: "/projects/apps/cleanpilot-main.png",
      alt: "CleanPilot – filhantering",
      title: "Filhantering",
      width: 1279,
      height: 808,
    },
    gallery: [
      {
        src: "/projects/apps/cleanpilot-main.png",
        alt: "CleanPilot – filhantering",
        title: "Filhantering",
        width: 1279,
        height: 808,
      },
      {
        src: "/projects/apps/cleanpilot-full.png",
        alt: "CleanPilot – appöversikt",
        title: "Översikt",
        width: 3439,
        height: 1388,
      },
    ],
  },
  {
    id: "image-to-pdf-converter",
    name: "Bild till PDF",
    description:
      "Ett enkelt verktyg som samlar flera bilder till en PDF – perfekt för dokument, kvitton eller underlag.",
    projectType: "Verktyg",
    problem:
      "Att manuellt samla bilder till en PDF tar tid och kräver ofta flera olika program.",
    solution:
      "Dra in bilderna, sortera i rätt ordning och få en färdig PDF på några sekunder.",
    result:
      "PDF på sekunder – utan krångel eller extra program.",
    tech: ["TypeScript", "React", "Desktop"],
    tags: ["PDF", "Dokument", "Enkel hantering"],
    status: "Publicerad",
    demoUrl: "#",
    infoUrl: "#",
    tier: "compact",
    gradient: "from-rose-600/25 via-red-500/10 to-zinc-600/25",
    coverImage: {
      src: "/projects/apps/pdf-main.png",
      alt: "Bild till PDF – konvertering",
      title: "Konvertering",
      width: 3438,
      height: 1391,
    },
    gallery: [
      {
        src: "/projects/apps/pdf-main.png",
        alt: "Bild till PDF – konvertering",
        title: "Konvertering",
        width: 3438,
        height: 1391,
      },
      {
        src: "/projects/apps/pdf-about.png",
        alt: "Bild till PDF – om appen",
        title: "Om appen",
        width: 1273,
        height: 849,
      },
    ],
  },
];

export const primaryProject = projects.find((p) => p.tier === "primary")!;
export const featuredProjects = projects.filter((p) => p.tier === "featured");
export const compactProjects = projects.filter((p) => p.tier === "compact");
