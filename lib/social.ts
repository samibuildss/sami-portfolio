import { contactLinks } from "@/lib/contact";

export const socialLinks = {
  github: "https://github.com/",
  linkedin: "#",
  email: contactLinks.general,
  emailLabel: contactLinks.email,
};

export function isVerifiedSocialLink(href: string) {
  if (!href || href === "#") return false;
  const normalized = href.replace(/\/$/, "");
  if (normalized === "https://github.com") return false;
  return true;
}