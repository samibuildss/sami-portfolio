export type SkillCategory = {
  title: string;
  items: string[];
};

export const skillCategories: SkillCategory[] = [
  {
    title: "Produkter",
    items: [
      "Webbappar",
      "Digitala verktyg",
      "Företagshemsidor",
      "Responsiva gränssnitt",
    ],
  },
  {
    title: "Funktioner",
    items: [
      "API-integrationer",
      "Formulär",
      "PDF-export",
      "Lokal datalagring",
      "Röstfunktioner",
    ],
  },
  {
    title: "Arbetssätt",
    items: [
      "Problemlösning",
      "Produktutveckling",
      "Testning",
      "Iteration",
      "Användarfokus",
    ],
  },
];
