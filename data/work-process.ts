export type WorkStep = {
  step: string;
  title: string;
  description: string;
};

export const workSteps: WorkStep[] = [
  {
    step: "01",
    title: "Vi pratar igenom problemet",
    description:
      "Vad fungerar inte idag? Vad ska bli bättre? Jag ställer rätt frågor innan vi bestämmer något.",
  },
  {
    step: "02",
    title: "Jag föreslår en lösning",
    description:
      "Tydlig plan för vad som ska byggas, hur det ska kännas och vad ni kan förvänta er.",
  },
  {
    step: "03",
    title: "Jag bygger och justerar",
    description:
      "Ni får se resultat under vägen och kan ge feedback så vi landar rätt.",
  },
  {
    step: "04",
    title: "Ni får något att använda",
    description:
      "En färdig lösning ni kan visa upp, använda direkt och bygga vidare på när ni växer.",
  },
];
