export type TimelineStep = {
  step: string;
  title: string;
  description: string;
};

export const collaborationSteps: TimelineStep[] = [
  {
    step: "01",
    title: "Vi pratar om ert problem",
    description:
      "Ett kort samtal där jag förstår vad som inte fungerar idag och vad ni vill uppnå.",
  },
  {
    step: "02",
    title: "Jag planerar lösningen",
    description:
      "Ni får en tydlig plan – vad som ska byggas, hur det ska fungera och ungefärlig tidslinje.",
  },
  {
    step: "03",
    title: "Jag bygger en första version",
    description:
      "Jag tar fram något ni kan se och känna på – inte bara prata om.",
  },
  {
    step: "04",
    title: "Ni testar och ger feedback",
    description:
      "Tillsammans justerar vi tills lösningen känns rätt för er och era kunder.",
  },
  {
    step: "05",
    title: "Leverans och fortsatt support",
    description:
      "Ni får en färdig lösning att använda – och jag finns kvar om ni vill bygga vidare.",
  },
];
