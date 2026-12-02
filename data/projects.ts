export type ProjectStatus =
  | "Under utveckling"
  | "Demo"
  | "Webbdesign-demo"
  | "Pausat"
  | "Publicerad";

export type ProjectTier = "featured" | "archived";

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
      "Ett praktiskt verktyg för att samla bilder i en PDF. Det här är ett av projekten jag själv har haft mest användning av.",
    projectType: "Desktopverktyg",
    longDescription:
      "Jag byggde verktyget för att snabbt samla kvitton, skärmdumpar och andra bilder till en PDF utan att hoppa mellan flera program. Bilderna kan sorteras innan export.",
    features: [
      "Lägga till och sortera bilder",
      "Exportera till en samlad PDF",
      "Enkel arbetsyta för vardagsanvändning",
    ],
    tech: ["TypeScript", "Desktop"],
    status: "Publicerad",
    demoUrl: "#",
    externalLabel: "Läs om projektet",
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
        displayMode: "overview",
      },
      {
        src: "/projects/apps/pdf-export-preview.png",
        alt: "Bild till PDF – första sidan i exporterad PDF med demodata",
        title: "Exporterad PDF",
        width: 1191,
        height: 1684,
        displayMode: "scroll",
      },
      {
        src: "/projects/apps/pdf-about.png",
        alt: "Bild till PDF – om appen",
        title: "Om appen",
        width: 1280,
        height: 820,
        displayMode: "overview",
      },
    ],
  },
  {
    id: "smart-offertgenerator",
    name: "Smart Offertgenerator",
    description:
      "Demo av ett verktyg för offertunderlag med summering, moms och export till PDF.",
    projectType: "Webbdemo",
    longDescription:
      "Projektet visar hur jag tänker kring formulär, beräkning och PDF-export i ett mindre företagsverktyg. Det är en demo – inte en färdig produkt i drift.",
    features: [
      "Företags- och kunduppgifter",
      "Offertrader med pris",
      "Automatisk summering och moms",
      "Export till PDF",
    ],
    tech: ["React", "Next.js", "TypeScript"],
    status: "Demo",
    demoUrl: "#",
    tier: "featured",
    gradient: "from-indigo-600/40 via-violet-500/20 to-purple-600/30",
    coverImage: {
      src: "/projects/offertgenerator/overview-card.png",
      alt: "Smart Offertgenerator – offertgenerator och företagsöversikt",
      title: "Översikt",
      width: 1594,
      height: 583,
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
      "Webbdesign-demo som visar hur en modern hemsida för en bilverkstad kan se ut.",
    projectType: "Webbdesign-demo",
    longDescription:
      "Det här är ett demonstrationsprojekt – inte en hemsida byggd för en riktig verkstadskund. Jag ville experimentera med struktur, tjänstepresentation och kontaktflöden för ett lokalt företag.",
    features: [
      "Startsida med tydlig struktur",
      "Tjänstesidor",
      "Boknings- och kontaktformulär",
      "Mobilanpassad layout",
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
      "Demo för budget, månadsöversikt och sparmål i en enkel app.",
    projectType: "Webbdemo",
    longDescription:
      "En prototyp där jag testat översikt över inkomster, utgifter och sparmål. Projektet är till för att lära mig gränssnitt och struktur – inte som färdig ekonomitjänst.",
    features: [
      "Månadsöversikt",
      "Budget per kategori",
      "Sparmål",
    ],
    tech: ["React", "TypeScript"],
    status: "Demo",
    demoUrl: "#",
    tier: "featured",
    gradient: "from-blue-600/30 via-cyan-500/15 to-indigo-600/25",
    coverImage: {
      src: "/projects/apps/budget-card.png",
      alt: "Smart Budget Tracker – månadsöversikt och rubriker",
      title: "Översikt",
      width: 2157,
      height: 685,
    },
    gallery: [
      {
        src: "/projects/apps/budget-main.png",
        alt: "Smart Budget Tracker – översikt",
        title: "Översikt",
        width: 2157,
        height: 1106,
        displayMode: "overview",
      },
      {
        src: "/projects/apps/budget-full.png",
        alt: "Smart Budget Tracker – budget och sparmål",
        title: "Budget & sparmål",
        width: 1083,
        height: 1099,
        displayMode: "scroll",
      },
    ],
  },
  {
    id: "ai-football-pro",
    name: "AI Football Pro",
    description:
      "Ett tidigare projekt för matchöversikt och AI-stödd analys av fotboll.",
    projectType: "Tidigare projekt",
    longDescription:
      "Jag byggde en prototyp som samlade matchdata och analys på ett ställe. Projektet är pausat och jag driver det inte som aktiv tjänst.",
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