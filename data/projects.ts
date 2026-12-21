export type ProjectStatus =
  | "Under utveckling"
  | "Demo"
  | "Webbdesign-demo"
  | "Pausat"
  | "Pausat · Tidigare projekt"
  | "Eget verktyg";

export type ProjectTier = "featured" | "archived";

export type ProjectScreenshot = {
  src: string;
  alt: string;
  title: string;
  width: number;
  height: number;
  /** Where the card crop should anchor so headings stay visible. */
  coverPosition?: string;
};

export type Project = {
  id: string;
  name: string;
  description: string;
  problem: string;
  solution: string;
  statusNote: string;
  projectType?: string;
  longDescription?: string;
  features?: string[];
  status: ProjectStatus;
  demoUrl: string;
  githubUrl?: string;
  externalLabel?: string;
  /** Browser tool that opens directly from the card and the project dialog. */
  toolUrl?: string;
  /** Interactive browser demo that opens from the card and the project dialog. */
  demoToolUrl?: string;
  /** Short demo disclaimer shown next to the demo button in the dialog. */
  demoNote?: string;
  /** Short usage steps shown in the project dialog for demos. */
  howToUse?: string[];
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
      "Kvitton och skärmdumpar hamnar lätt huller om buller. Bild till PDF samlar valda bilder i en sorterad PDF direkt i webbläsaren – med förhandsvisning och utan att bilderna laddas upp.",
    problem: "Kvitton och skärmdumpar hamnar lätt huller om buller.",
    solution:
      "Webbverktyget samlar valda bilder i en sorterad PDF som du kan förhandsgranska innan du laddar ned. Bilderna bearbetas bara i webbläsaren och lämnar aldrig enheten.",
    statusNote:
      "Eget verktyg som jag använder själv – inte en tjänst med kunder. Webbversionen bearbetar bilderna lokalt i webbläsaren.",
    projectType: "Webbverktyg",
    longDescription:
      "Jag byggde verktyget för att slippa hoppa mellan program när bilder skulle bli en PDF. I webbversionen väljer du bilder, ordnar dem i den ordning du vill ha dem, förhandsgranskar PDF:en och laddar ned den när du själv vill. Allt sker i din webbläsare: bilderna laddas inte upp och sparas inte på servern. Det är ett eget verktyg, inte en tjänst med kunder.",
    features: [
      "Välj flera bilder samtidigt (JPG, PNG, WebP eller BMP)",
      "Ordna sidordningen och ta bort bilder",
      "Förhandsgranska PDF:en innan du laddar ned",
      "Allt sker lokalt i webbläsaren – inga uppladdningar",
    ],
    status: "Eget verktyg",
    toolUrl: "/verktyg/bild-till-pdf",
    demoUrl: "#",
    tier: "featured",
    gradient: "from-rose-600/25 via-red-500/10 to-zinc-600/25",
    coverImage: {
      src: "/projects/apps/pdf-card-v2.png",
      alt: "Bild till PDF – skrivbordsversionen med valda exempelbilder och exportinställningar",
      title: "Konvertering",
      width: 1000,
      height: 690,
      coverPosition: "left top",
    },
    gallery: [
      {
        src: "/projects/apps/pdf-main-v2.png",
        alt: "Bild till PDF – skrivbordsversionen: appfönstret med tre syntetiska exempelbilder, PDF-alternativ och knappen Convert to PDF",
        title: "Konvertering",
        width: 1280,
        height: 1240,
      },
      {
        src: "/projects/apps/pdf-export-preview-v2.png",
        alt: "Bild till PDF – skrivbordsversionen: första sidan i exporterad PDF med syntetiskt kvitto",
        title: "Exporterad PDF",
        width: 1191,
        height: 1684,
      },
      {
        src: "/projects/apps/pdf-about-v2.png",
        alt: "Bild till PDF – skrivbordsversionen: om appen",
        title: "Om appen",
        width: 1280,
        height: 1240,
      },
    ],
  },
  {
    id: "smart-offertgenerator",
    name: "Smart Offertgenerator",
    description:
      "Smart Offertgenerator samlar företags- och kunduppgifter, offertrader och moms i en färdig PDF direkt i webbläsaren – med förhandsvisning och manuell nedladdning.",
    problem:
      "En offert ska samla kunduppgifter, rader och moms i ett tydligt dokument.",
    solution:
      "Webbverktyget räknar ut rader, moms och totalsumma och låter dig förhandsgranska och ladda ned offerten som PDF.",
    statusNote:
      "Demo – inte kopplad till ett riktigt företag och utan riktiga användare.",
    projectType: "Webbdemo",
    longDescription:
      "Ett offertverktyg där du fyller i företags- och kunduppgifter, offertrader och moms, förhandsgranskar PDF:en och laddar ned den när du vill. Allt sker i din webbläsare. Den är en demo, inte kopplad till ett riktigt företag.",
    features: [
      "Företags- och kunduppgifter",
      "Offertrader med moms",
      "Summering och moms som räknas ut",
      "Lokal PDF med förhandsvisning",
    ],
    status: "Demo",
    toolUrl: "/verktyg/offertgenerator",
    demoUrl: "#",
    tier: "featured",
    gradient: "from-indigo-600/40 via-violet-500/20 to-purple-600/30",
    coverImage: {
      src: "/projects/offertgenerator/overview-v2.png",
      alt: "Smart Offertgenerator – företagsöversikt med syntetiska företagsuppgifter",
      title: "Översikt",
      width: 1600,
      height: 860,
      coverPosition: "left top",
    },
    gallery: [
      {
        src: "/projects/offertgenerator/overview-v2.png",
        alt: "Smart Offertgenerator – översikt med företagsöversikt och ifyllda företagsuppgifter",
        title: "Översikt",
        width: 1600,
        height: 860,
      },
      {
        src: "/projects/offertgenerator/offer-details-v2.png",
        alt: "Smart Offertgenerator – offertdetaljer med offertnummer, giltighetstid och fyra offertrader",
        title: "Offertdetaljer",
        width: 1600,
        height: 860,
      },
      {
        src: "/projects/offertgenerator/summary-pdf-v2.png",
        alt: "Smart Offertgenerator – summering med summa, moms och totalbelopp",
        title: "Summering och PDF",
        width: 1600,
        height: 468,
      },
    ],
  },
  {
    id: "bilverkstad-hemsida",
    name: "Västervik Auto Care",
    description:
      "En interaktiv demo av hur en bilverkstads hemsida kan presentera tjänster, resultat och ett bokningsflöde. Du kan navigera mellan tjänster och prova formuläret – inget skickas och företaget är påhittat.",
    problem:
      "En bilverkstad behöver visa tjänster och ta emot bokningar på ett enkelt sätt.",
    solution:
      "En demo av startsida, tjänstesidor och bokningsformulär med mobilanpassning.",
    statusNote:
      "Webbdesign-demo – påhittat företag. Bokningsformuläret skickar inget och sparar inget.",
    projectType: "Webbdesign-demo",
    longDescription:
      "En interaktiv demo av hur en bilverkstads hemsida kan presentera tjänster, resultat och ett bokningsflöde. Du kan navigera mellan tjänster, läsa tjänstebeskrivningar och prova bokningsformuläret. Webbplatsen är en design- och flödesdemo för ett påhittat företag, inte byggd för en riktig verkstad.",
    features: [
      "Startsida med tydlig struktur",
      "Tjänsteflikar med tangentbordsstöd",
      "Bokningsformulär i demoläge med validering",
      "Mobilanpassning",
    ],
    demoToolUrl: "/demos/autocare",
    demoNote:
      "Demoläge – inga bokningar eller mejl skickas. Alla uppgifter och omdömen är påhittade.",
    howToUse: [
      "Öppna demon och bläddra mellan tjänsterna. Piltangenter fungerar i fliklisten.",
      "Tryck på Boka tid eller Boka denna tjänst och fyll i formuläret. Inget skickas; beskedet visar att det är en demo.",
    ],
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
      "En webbdemo av budgetappen med månadsöversikt, budget, utgifter per kategori och sparmål. Uppgifterna sparas bara lokalt i webbläsaren och kan rensas.",
    problem:
      "Det kan vara svårt att få överblick över månadens utgifter och sparmål.",
    solution:
      "En demo av budgetapp med månadsöversikt, budget, utgifter per kategori och sparmål.",
    statusNote:
      "Webbdemo – inte en färdig ekonomitjänst. Uppgifterna stannar i din webbläsare och kan rensas.",
    projectType: "Webbdemo",
    longDescription:
      "En webbdemo av budgetappen Smart Budget Tracker. Den bygger på skrivbordsappens funktioner: du fyller i inkomst, månadsbudget och sparmål, lägger till utgifter och ser översikten med spenderat belopp, kvarvarande budget, dagsbudget och utgifter per kategori. Allt sparas bara lokalt i din webbläsare och kan rensas. Det är en demo för att testa gränssnitt och flöde, inte en färdig ekonomitjänst.",
    features: [
      "Månadsöversikt med spenderat och kvar av inkomsten",
      "Månadsbudget med varning när den närmar sig eller överskrids",
      "Utgifter per kategori",
      "Sparmål med förlopp",
      "Lokal lagring med knapp för att rensa allt",
    ],
    demoToolUrl: "/demos/budget-tracker",
    demoNote:
      "Demoläge – inget skickas till servern. Utgifter, budget och sparmål sparas bara lokalt i webbläsaren och kan rensas.",
    howToUse: [
      "Öppna demon och tryck på Ladda exempeldata, eller fyll i inkomst och budget och spara.",
      "Lägg till en utgift, filtrera listan och ta bort en rad. Kontrollera att översikten uppdateras.",
      "Ladda om sidan för att se att det du sparat finns kvar. Rensa sedan all sparad data längst ned.",
    ],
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
      coverPosition: "left top",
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
      "Ett tidigare och nu pausat projekt med matchöversikt, ligor och ett försök att lägga AI-stöd i analysvyn.",
    problem: "Matchdata och analys låg på olika ställen.",
    solution:
      "En prototyp som samlade matchöversikt, ligor och analys på ett ställe.",
    statusNote: "Pausat tidigare projekt – drivs inte som en aktiv tjänst.",
    longDescription:
      "Ett tidigare och nu pausat projekt med matchöversikt, ligor och ett försök att lägga AI-stöd i analysvyn. Jag byggde en prototyp som samlade matchdata och analys på ett ställe. Projektet är pausat och jag driver det inte som en aktiv tjänst.",
    features: [
      "Matchöversikt och ligor",
      "Analysvyer",
      "Försök att lägga AI-stöd i analysvyn",
    ],
    status: "Pausat · Tidigare projekt",
    demoUrl: "#",
    tier: "archived",
    gradient: "from-emerald-600/40 via-teal-500/20 to-indigo-600/40",
    coverImage: {
      src: "/projects/football/dashboard.png",
      alt: "AI Football Pro – dashboard",
      title: "Dashboard",
      width: 1601,
      height: 811,
      coverPosition: "left top",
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
