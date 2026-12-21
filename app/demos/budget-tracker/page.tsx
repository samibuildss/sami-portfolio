import type { Metadata } from "next";
import BudgetTrackerDemo from "@/components/BudgetTrackerDemo";
import DemoShell from "@/components/DemoShell";
import "../demo.css";
import "./budget-demo.css";

export const metadata: Metadata = {
  title: "Smart Budget Tracker – webbdemo | Sami Houtsonen",
  description:
    "Testa en webbdemo av budgetappen Smart Budget Tracker: lägg till utgifter, sätt månadsbudget och sparmål och se översikten uppdateras. Uppgifterna sparas bara i din webbläsare och kan rensas.",
  alternates: {
    canonical: "/demos/budget-tracker",
  },
  openGraph: {
    title: "Smart Budget Tracker – webbdemo",
    description:
      "Lägg till utgifter, sätt budget och sparmål i en lokal webbdemo. Inga uppgifter skickas och allt kan rensas.",
    url: "/demos/budget-tracker",
    siteName: "samidev.se",
    locale: "sv_SE",
    type: "website",
  },
};

export default function BudgetTrackerDemoPage() {
  return (
    <DemoShell
      eyebrow="Smart Budget Tracker"
      title="Budgetdemo i webbläsaren"
      lede="En webbdemo av budgetappen med månadsöversikt, budget, utgifter per kategori och sparmål. Den bygger på funktionerna i skrivbordsappen och visar hur översikten räknas ut."
      steps={[
        "Tryck på Ladda exempeldata om du vill börja med syntetiska siffror, eller fyll i lön och månadsbudget själv och spara.",
        "Lägg till en utgift med namn, datum, belopp och kategori. Testa ogiltiga värden för att se felmeddelandena.",
        "Filtrera listan, ta bort en utgift och ändra sparmålet. Se hur översikten och staplarna uppdateras.",
        "Öppna Rensning längst ned för att ta bort sparad data. Ladda om sidan för att se att det du sparade finns kvar.",
      ]}
      storageNote="Utgifter, budget och sparmål sparas bara lokalt i din webbläsare (localStorage). Inget skickas till servern och allt kan rensas."
      wide
    >
      <BudgetTrackerDemo />
    </DemoShell>
  );
}
