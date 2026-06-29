export type Service = {
  title: string;
  description: string;
  icon: "website" | "forms" | "tools" | "custom";
};

export const services: Service[] = [
  {
    title: "AI som sparar tid",
    description:
      "Smarta funktioner som hjälper er svara snabbare, sammanfatta information och ta bort repetitivt arbete – utan att det känns komplicerat.",
    icon: "custom",
  },
  {
    title: "Hemsidor som säljer",
    description:
      "Professionella sidor som visar vem ni är, vad ni erbjuder och gör det enkelt för kunder att höra av sig eller boka.",
    icon: "website",
  },
  {
    title: "Automatisering & verktyg",
    description:
      "Offerter, formulär, PDF-export och andra flöden som idag tar tid – byggda så att ni slipper dubbelarbete.",
    icon: "tools",
  },
  {
    title: "Förbättra det ni har",
    description:
      "Har ni redan en hemsida eller ett system som känns halvfärdigt? Jag kan förbättra, förenkla och bygga vidare.",
    icon: "forms",
  },
];
