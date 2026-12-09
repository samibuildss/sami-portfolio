export type ProjectStatus =
  | "Under utveckling"
  | "Demo"
  | "Webbdesign-demo"
  | "Pausat"
  | "Eget verktyg";

export type ProjectTier = "featured" | "archived";

export type ProjectScreenshot = {
  src: string;
  alt: string;
  title: string;
  width: number;
  height: number;
};

export type Project = {
  id: string;
  name: string;
  description: string;
  projectType?: string;
  longDescription?: string;
  features?: string[];
  tech?: string[];
  status: ProjectStatus;
  demoUrl: string;
  githubUrl?: string;
  externalLabel?: string;
  tier: ProjectTier;
  gradient: string;
  coverImage?: ProjectScreenshot;
  gallery?: ProjectScreenshot[];
};

export const projects: Project[] = [
  {
    id: "image-to-pdf-converter",
    name: "Bild till PDF",
    description:
      "Kvitton och skärmdumpar hamnar huller om buller. Verktyget samlar dem i en sorterad PDF – det projekt jag själv använt mest.",
    projectType: "Skrivbordsverktyg",
    longDescription:
      "Jag byggde verktyget för att slippa hoppa mellan program när bilder skulle bli en PDF. Lägg till bilderna, sortera dem i den ordning du vill ha dem och exportera allt till en fil. Det är ett eget verktyg, inte en tjänst med kunder.",
    features: [
      "Lägga till bilder i valfri ordning",
      "Sortera bilderna före export",
      "Exportera alla bilder till en PDF",
    ],
    tech: ["TypeScript", "Skrivbordsapp"],
    status: "Eget verktyg",
    demoUrl: "#",
    tier: "featured",
    gradient: "from-rose-600/25 via-red-500/10 to-zinc-600/25",
    coverImage: {
      src: "/projects/apps/pdf-card.png",
      alt: "Bild till PDF – valda exempelbilder och exportinställningar",
      title: "Konvertering",
      width: 1000,
      height: 690,
    },
    gallery: [
      {
        src: "/projects/apps/pdf-main.png",
        alt: "Bild till PDF – appfönster med exempelbilder i listan",
        title: "Konvertering",
        width: 1280,
        height: 820,
      },
      {
        src: "/projects/apps/pdf-export-preview.png",
        alt: "Bild till PDF – första sidan i exporterad PDF med demodata",
        title: "Exporterad PDF",
        width: 1191,
        height: 1684,
      },
      {
        src: "/projects/apps/pdf-about.png",
        alt: "Bild till PDF – om appen",
        title: "Om appen",
        width: 1280,
        height: 820,
      },
    ],
  },
  {
    id: "smart-offertgenerator",
    name: "Smart Offertgenerator",
    description:
      "Ett offertverktyg där du fyller i kund och rader, får summa med moms och kan exportera till PDF.",
    projectType: "Webbdemo",
    longDescription:
      "Jag byggde demon för att testa formulär, beräkning och PDF-export i ett litet företagsverktyg. Den visar hur flödet kan se ut – den är inte satt i drift och har inga riktiga användare.",
    features: [
      "Företags- och kunduppgifter",
      "Offertrader med pris och antal",
      "Summering och moms som räknas ut",
      "Export till PDF",
    ],
    tech: ["React", "Next.js", "TypeScript"],
    status: "Demo",
    demoUrl: "#",
    tier: "featured",
    gradient: "from-indigo-600/40 via-violet-500/20 to-purple-600/30",
    coverImage: {
      src: "/projects/offertgenerator/overview.png",
      alt: "Smart Offertgenerator – offertgenerator och företagsöversikt",
      title: "Översikt",
      width: 1594,
      height: 810,
    },
    gallery: [
      {
        src: "/projects/offertgenerator/overview.png",
        alt: "Smart Offertgenerator – översikt",
        title: "Översikt",
        width: 1594,
        height: 810,
      },
      {
        src: "/projects/offertgenerator/offer-details.png",
        alt: "Smart Offertgenerator – offertdetaljer",
        title: "Offertdetaljer",
        width: 1596,
        height: 813,
      },
      {
        src: "/projects/offertgenerator/summary-pdf.png",
        alt: "Smart Offertgenerator – summering och PDF",
        title: "Summering och PDF",
        width: 1596,
        height: 814,
      },
    ],
  },
  {
    id: "bilverkstad-hemsida",
    name: "Västervik Auto Care",
    description:
      "Webbdesign-demo: hur en bilverkstads hemsida kan visa tjänster och ta emot bokningar.",
    projectType: "Webbdesign-demo",
    longDescription:
      "Ett demonstrationsprojekt – inte en hemsida byggd för en riktig verkstad. Jag ville testa struktur, hur man presenterar tjänster och hur ett bokningsflöde kan kännas för ett lokalt företag.",
    features: [
      "Startsida med tydlig struktur",
      "Sidor för tjänster",
      "Boknings- och kontaktformulär",
      "Layout som fungerar på mobil",
    ],
    tech: ["React", "Next.js", "TypeScript"],
    status: "Webbdesign-demo",
    demoUrl: "#",
    tier: "featured",
    gradient: "from-orange-600/30 via-amber-500/15 to-zinc-600/30",
    coverImage: {
      src: "/projects/autocare/hero.png",
      alt: "Västervik Auto Care – demo-startsida",
      title: "Startsida",
      width: 1596,
      height: 786,
    },
    gallery: [
      {
        src: "/projects/autocare/hero.png",
        alt: "Västervik Auto Care – demo-startsida",
        title: "Startsida",
        width: 1596,
        height: 786,
      },
      {
        src: "/projects/autocare/services.png",
        alt: "Västervik Auto Care – tjänster",
        title: "Tjänster",
        width: 1599,
        height: 812,
      },
      {
        src: "/projects/autocare/booking.png",
        alt: "Västervik Auto Care – bokning",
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
      "Demo av en budgetapp med månadsöversikt, budget per kategori och sparmål.",
    projectType: "Webbdemo",
    longDescription:
      "En prototyp där jag testade översikt över inkomster, utgifter och sparmål. Den är gjord för att lära mig gränssnitt och struktur – inte som en färdig ekonomitjänst.",
    features: ["Månadsöversikt", "Budget per kategori", "Sparmål"],
    tech: ["React", "TypeScript"],
    status: "Demo",
    demoUrl: "#",
    tier: "featured",
    gradient: "from-blue-600/30 via-cyan-500/15 to-indigo-600/25",
    coverImage: {
      src: "/projects/apps/budget-main.png",
      alt: "Smart Budget Tracker – månadsöversikt och rubriker",
      title: "Översikt",
      width: 2157,
      height: 1106,
    },
    gallery: [
      {
        src: "/projects/apps/budget-main.png",
        alt: "Smart Budget Tracker – översikt",
        title: "Översikt",
        width: 2157,
        height: 1106,
      },
      {
        src: "/projects/apps/budget-full.png",
        alt: "Smart Budget Tracker – budget och sparmål",
        title: "Budget och sparmål",
        width: 1083,
        height: 1099,
      },
    ],
  },
  {
    id: "ai-football-pro",
    name: "AI Football Pro",
    description:
      "Tidigare projekt med matchöversikt, ligor och ett försök att lägga AI-stöd i analysvyn.",
    projectType: "Tidigare projekt",
    longDescription:
      "Jag byggde en prototyp som samlade matchdata och analys på ett ställe. Projektet är pausat och jag driver det inte som en aktiv tjänst.",
    features: [
      "Matchöversikt och ligor",
      "Analysvyer",
      "Experiment med AI-stöd i gränssnittet",
    ],
    tech: ["React", "Next.js", "TypeScript"],
    status: "Pausat",
    demoUrl: "#",
    tier: "archived",
    gradient: "from-emerald-600/40 via-teal-500/20 to-indigo-600/40",
    coverImage: {
      src: "/projects/football/dashboard.png",
      alt: "AI Football Pro – dashboard",
      title: "Dashboard",
      width: 1601,
      height: 811,
    },
    gallery: [
      {
        src: "/projects/football/dashboard.png",
        alt: "AI Football Pro – dashboard",
        title: "Dashboard",
        width: 1601,
        height: 811,
      },
      {
        src: "/projects/football/aiproffs.png",
        alt: "AI Football Pro – analys",
        title: "Analys",
        width: 1599,
        height: 811,
      },
      {
        src: "/projects/football/analysnny.png",
        alt: "AI Football Pro – matchanalys",
        title: "Matchanalys",
        width: 1600,
        height: 812,
      },
    ],
  },
];

export const featuredProjects = projects.filter((p) => p.tier === "featured");
export const archivedProjects = projects.filter((p) => p.tier === "archived");
