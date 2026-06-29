export type SkillCategory = {
  title: string;
  items: string[];
};

export const skillCategories: SkillCategory[] = [
  {
    title: "Synlighet & förtroende",
    items: [
      "Hemsida som känns proffsig",
      "Tydlig presentation av tjänster",
      "Enkel kontakt och bokning",
      "Mobilanpassat för era kunder",
    ],
  },
  {
    title: "Tid & effektivitet",
    items: [
      "Mindre manuellt adminarbete",
      "Snabbare offerter och dokument",
      "AI som stöd i vardagen",
      "Automatiserade rutiner",
    ],
  },
  {
    title: "Idéer till verklighet",
    items: [
      "Från skiss till färdig lösning",
      "Verktyg anpassade efter er verksamhet",
      "Stegvis utveckling med feedback",
      "Något ni kan växa med",
    ],
  },
];
