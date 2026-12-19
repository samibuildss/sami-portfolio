import { contactLinks } from "@/lib/contact";
import { isVerifiedSocialLink, socialLinks } from "@/lib/social";

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-main">
          <div>
            <p className="footer-logo">
              Sami Houtsonen<span aria-hidden="true">.</span>
            </p>
            <p className="footer-tagline">
              Egna projekt inom AI, agenter och automatisering.
            </p>
          </div>

          <FooterLinks />
        </div>

        <div className="footer-bottom">
          <p>© {year}</p>
          <p>Byggd med Next.js, TypeScript och React</p>
        </div>
      </div>
    </footer>
  );
}

function FooterLinks() {
  return (
    <ul className="footer-links">
      <li>
        <a
          href={contactLinks.sayHi}
          target="_blank"
          rel="noopener noreferrer"
        >
          Mejla via Gmail
        </a>
      </li>
      {isVerifiedSocialLink(socialLinks.github) && (
        <li>
          <a
            href={socialLinks.github}
            target="_blank"
            rel="noopener noreferrer"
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
          >
            LinkedIn
          </a>
        </li>
      )}
    </ul>
  );
}
