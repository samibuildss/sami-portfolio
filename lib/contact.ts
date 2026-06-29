const email = "deluxepenab@gmail.com";

export const contactLinks = {
  email,
  meeting: `mailto:${email}?subject=${encodeURIComponent("Boka möte – Sami Houtsonen")}&body=${encodeURIComponent("Hej!\n\nJag vill gärna boka ett kort möte.\n\n/Mvh")}`,
  quote: `mailto:${email}?subject=${encodeURIComponent("Offertförfrågan – Sami Houtsonen")}&body=${encodeURIComponent("Hej!\n\nJag är intresserad av en offert.\n\nProjekt/beskrivning:\n\n/Mvh")}`,
  general: `mailto:${email}`,
};
