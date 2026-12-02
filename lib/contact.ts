const email = "deluxepenab@gmail.com";

export const contactLinks = {
  email,
  general: `mailto:${email}`,
  sayHi: `mailto:${email}?subject=${encodeURIComponent("Hej från samidev.se")}&body=${encodeURIComponent("Hej Sami!\n\n")}`,
};