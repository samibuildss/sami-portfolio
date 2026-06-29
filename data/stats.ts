export type StatItem = {
  value?: number;
  suffix?: string;
  label: string;
  description?: string;
};

export const stats: StatItem[] = [
  {
    value: 10,
    suffix: "+",
    label: "Projekt byggda",
    description: "Webbappar, verktyg och hemsidor",
  },
  {
    label: "AI-specialisering",
    description: "Smarta lösningar som sparar tid",
  },
  {
    label: "Webbappar & automatisering",
    description: "Från idé till färdig produkt",
  },
  {
    label: "Mobilanpassade lösningar",
    description: "Fungerar på alla enheter",
  },
];
