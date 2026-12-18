import { contactLinks } from "@/lib/contact";
import { isVerifiedSocialLink, socialLinks } from "@/lib/social";

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-white/5 px-6 py-8 lg:px-8">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-5 sm:flex-row sm:justify-between">
        <p className="text-center text-sm text-zinc-500 sm:text-left">
          Egna projekt inom AI, agenter och automatisering.
        </p>

        <FooterLinks />
      </div>

      <div className="mx-auto mt-6 flex max-w-6xl flex-col items-center gap-2 border-t border-white/5 pt-6 text-center sm:flex-row sm:justify-between sm:text-left">
        <p className="text-xs text-zinc-600">© {year}</p>
        <p className="text-xs text-zinc-600">
          Byggd med Next.js, TypeScript och React
        </p>
      </div>
    </footer>
  );
}

function FooterLinks() {
  return (
    <ul className="flex flex-wrap items-center justify-center gap-4 text-sm">
      <li>
        <a
          href={contactLinks.general}
          target="_blank"
          rel="noopener noreferrer"
          className="text-zinc-400 underline-offset-2 hover:text-zinc-300 hover:underline"
        >
          Mejla mig
        </a>
      </li>
      {isVerifiedSocialLink(socialLinks.github) && (
        <li>
          <a
            href={socialLinks.github}
            target="_blank"
            rel="noopener noreferrer"
            className="text-zinc-400 underline-offset-2 hover:text-zinc-300 hover:underline"
          >
            GitHub
          </a>
        </li>
      )}
      {isVerifiedSocialLink(socialLinks.linkedin) && (
        <li>
          <a
            href={socialLinks.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="text-zinc-400 underline-offset-2 hover:text-zinc-300 hover:underline"
          >
            LinkedIn
          </a>
        </li>
      )}
    </ul>
  );
}