export type Service = {
  title: string;
  description: string;
  icon: "website" | "forms" | "tools" | "custom";
};

export const services: Service[] = [
  {
    title: "Företagshemsidor",
    description:
      "Moderna och mobilanpassade hemsidor som presenterar företaget tydligt och professionellt.",
    icon: "website",
  },
  {
    title: "Bokning och formulär",
    description:
      "Kontaktformulär, bokningsförfrågningar och enkla flöden som gör det lättare för kunder att höra av sig.",
    icon: "forms",
  },
  {
    title: "Digitala verktyg",
    description:
      "Praktiska webbaserade verktyg för exempelvis offerter, PDF-export, budget och administration.",
    icon: "tools",
  },
  {
    title: "Anpassning och vidareutveckling",
    description:
      "Förbättring av befintliga lösningar, nya funktioner och anpassning efter verksamhetens behov.",
    icon: "custom",
  },
];
