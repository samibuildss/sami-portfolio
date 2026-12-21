"use client";

import { useEffect, useState } from "react";
import LogoLink from "./LogoLink";

const navLinks = [
  { href: "#garvis", label: "GARVIS", index: "01" },
  { href: "#projekt", label: "Projekt", index: "02" },
  { href: "#om-mig", label: "Om mig", index: "03" },
  { href: "#kontakt", label: "Kontakt", index: "04" },
];

const sectionIds = navLinks.map((link) => link.href.slice(1));

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Track which section is currently in view so the mobile menu can show it.
  // Opening the menu does not scroll the page and does not change the section.
  useEffect(() => {
    const updateActiveSection = () => {
      const header = document.querySelector<HTMLElement>(".site-header");
      const headerHeight = header?.getBoundingClientRect().height ?? 68;
      const probe = window.scrollY + headerHeight + 28;
      const atBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 2;

      let next: string | null = null;
      for (const id of sectionIds) {
        const element = document.getElementById(id);
        if (!element) continue;
        const top = element.getBoundingClientRect().top + window.scrollY;
        if (top <= probe) next = id;
      }
      if (atBottom) {
        const last = [...sectionIds]
          .reverse()
          .find((id) => document.getElementById(id));
        if (last) next = last;
      }

      setActiveSection((current) => (current === next ? current : next));
    };

    updateActiveSection();
    window.addEventListener("scroll", updateActiveSection, { passive: true });
    window.addEventListener("resize", updateActiveSection);
    return () => {
      window.removeEventListener("scroll", updateActiveSection);
      window.removeEventListener("resize", updateActiveSection);
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;

    // html has overflow-x: hidden in CSS, so body overflow alone does not lock
    // the viewport in Chromium. Lock the root element while the menu is open.
    const previousHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = "";
      document.documentElement.style.overflow = previousHtmlOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  return (
    <header
      className={`site-header${scrolled ? " is-scrolled" : ""}${
        menuOpen ? " is-menu-open" : ""
      }`}
    >
      <div className="header-inner">
        <LogoLink
          className="header-logo"
          onNavigate={() => setMenuOpen(false)}
        />

        <nav className="header-nav" aria-label="Huvudnavigation">
          {navLinks.map((link) => (
            <a key={link.href} href={link.href} className="nav-link">
              <span className="nav-link__num" aria-hidden="true">
                {link.index}
              </span>
              {link.label}
            </a>
          ))}
          <a href="#kontakt" className="btn-primary header-cta">
            Kontakta mig
          </a>
        </nav>

        <button
          type="button"
          aria-label={menuOpen ? "Stäng meny" : "Öppna meny"}
          aria-expanded={menuOpen}
          aria-controls="mobile-nav"
          className="menu-toggle"
          onClick={() => setMenuOpen((open) => !open)}
        >
          <svg
            className="h-5 w-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.6}
            aria-hidden="true"
          >
            {menuOpen ? (
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 18L18 6M6 6l12 12"
              />
            ) : (
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4 7h16M4 12h16M4 17h16"
              />
            )}
          </svg>
        </button>
      </div>

      {menuOpen && (
        <nav id="mobile-nav" className="mobile-nav" aria-label="Mobilnavigation">
          <div className="mobile-nav__list">
            {navLinks.map((link) => {
              const sectionId = link.href.slice(1);
              const isActive = activeSection === sectionId;

              return (
                <a
                  key={link.href}
                  href={link.href}
                  className={`mobile-nav__link${
                    isActive ? " is-active" : ""
                  }`}
                  aria-current={isActive ? "location" : undefined}
                  onClick={() => {
                    setActiveSection(sectionId);
                    setMenuOpen(false);
                  }}
                >
                  <span aria-hidden="true">{link.index}</span>
                  {link.label}
                </a>
              );
            })}
          </div>
          <a
            href="#kontakt"
            className="btn-primary"
            onClick={() => setMenuOpen(false)}
          >
            Kontakta mig
          </a>
        </nav>
      )}
    </header>
  );
}
