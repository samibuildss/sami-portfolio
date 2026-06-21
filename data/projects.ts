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
  role?: string;
  accent?: ProjectAccent;
  longDescription?: string;
  features?: string[];
  tags: string[];
  status: ProjectStatus;
  demoUrl: string;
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
      "En fotbollsapp med livedata, matcher, ligor, analyser, chatt och röstfunktion.",
    projectType: "Fotbollsplattform",
    problem:
      "Fotbollsdata, analys och matchinformation finns ofta utspritt på flera ställen.",
    solution:
      "En samlad app med matcher, ligor, analyser, chatt och röstfunktion.",
    role: "Design, utveckling och produktstruktur",
    accent: "emerald",
    tags: ["Next.js", "TypeScript", "API", "AI", "Voice"],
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
        alt: "AI Football Pro – AI Fotbollsproffs chatt",
        title: "AI Fotbollsproffs",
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
      "Ett digitalt verktyg för företag som gör det enklare att skapa professionella offerter, hantera kunduppgifter, lägga till offertrader och exportera färdiga offerter till PDF.",
    projectType: "Företagsverktyg",
    problem:
      "Mindre företag behöver ofta ett enklare sätt att skapa tydliga offerter.",
    solution:
      "Ett verktyg för kunduppgifter, offertrader, totalsummor, moms och PDF-export.",
    role: "Design, utveckling och produktstruktur",
    accent: "indigo",
    longDescription:
      "Smart Offertgenerator är byggd för mindre företag som vill skapa tydliga och professionella offerter utan krångliga system. Användaren kan fylla i företagsuppgifter, kundinformation, offertnummer, betalningsvillkor, tjänster och priser. Verktyget räknar automatiskt ut moms och totalsumma och kan sedan skapa en färdig offert som PDF.",
    features: [
      "Företagsuppgifter",
      "Kundhantering",
      "Offertnummer och giltighetstid",
      "Dynamiska offertrader",
      "Automatisk summering",
      "Momsberäkning",
      "Export till PDF",
      "Sparade offerter",
    ],
    tags: [
      "Web app",
      "PDF-export",
      "Formulär",
      "Lokal datalagring",
      "Responsiv design",
    ],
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
      "En modern och mobilanpassad hemsida för en bilverkstad med tydliga tjänster, bokningsfunktion och professionell design.",
    projectType: "Företagshemsida",
    problem:
      "Många mindre företag saknar en modern och tydlig digital presentation.",
    solution:
      "En mobilanpassad hemsida med tjänster, bokningsförfrågan och tydliga CTA-knappar.",
    role: "Design, utveckling och produktstruktur",
    accent: "orange",
    longDescription:
      "Västervik Auto Care är ett komplett hemsidekoncept för en modern bilverkstad. Sidan är byggd för att ge ett professionellt första intryck, tydligt presentera företagets tjänster och göra det enkelt för kunder att skicka en bokningsförfrågan. Designen är mörk, stilren och anpassad för både mobil och dator.",
    features: [
      "Modern startsida med tydliga CTA-knappar",
      "Presentation av verkstadens tjänster",
      "Detaljerade tjänstesidor",
      "Boknings- och kontaktformulär",
      "Mobilanpassad design",
      "Tydlig navigation",
      "Recensionssektion",
      "Förtroendeskapande företagsinformation",
    ],
    tags: [
      "Next.js",
      "React",
      "TypeScript",
      "Responsiv design",
      "Kontaktformulär",
      "Modern UI",
    ],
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
      "En app för att hålla koll på inkomster, utgifter, budget, sparmål och månadsöversikt.",
    projectType: "Budgetapp",
    tags: ["React", "TypeScript", "Responsiv design"],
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
      "En desktopapp för att skanna, organisera och rensa filer på datorn på ett tydligt och säkert sätt.",
    projectType: "Filhanteringsapp",
    tags: ["AI", "Python", "Automation"],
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
    name: "Image to PDF Converter",
    description:
      "En desktopapp för att lägga till bilder, sortera dem och konvertera dem till en samlad PDF-fil.",
    projectType: "PDF-app",
    tags: ["TypeScript", "Webb", "API"],
    status: "Publicerad",
    demoUrl: "#",
    infoUrl: "#",
    tier: "compact",
    gradient: "from-rose-600/25 via-red-500/10 to-zinc-600/25",
    coverImage: {
      src: "/projects/apps/pdf-main.png",
      alt: "Image to PDF Converter – konvertering",
      title: "Konvertering",
      width: 3438,
      height: 1391,
    },
    gallery: [
      {
        src: "/projects/apps/pdf-main.png",
        alt: "Image to PDF Converter – konvertering",
        title: "Konvertering",
        width: 3438,
        height: 1391,
      },
      {
        src: "/projects/apps/pdf-about.png",
        alt: "Image to PDF Converter – om appen",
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
