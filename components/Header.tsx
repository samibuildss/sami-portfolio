"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { contactLinks } from "@/lib/contact";

const navLinks = [
  { href: "#garvis", label: "GARVIS", index: "01" },
  { href: "#projekt", label: "Projekt", index: "02" },
  { href: "#om-mig", label: "Om mig", index: "03" },
  { href: "#kontakt", label: "Kontakt", index: "04" },
];

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;

    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  return (
    <header className={`site-header${scrolled ? " is-scrolled" : ""}`}>
      <div className="header-inner">
        <Link href="/" className="header-logo" aria-label="Till startsidan">
          Sami Houtsonen<span aria-hidden="true">.</span>
        </Link>

        <nav className="header-nav" aria-label="Huvudnavigation">
          {navLinks.map((link) => (
            <a key={link.href} href={link.href} className="nav-link">
              <span className="nav-link__num" aria-hidden="true">
                {link.index}
              </span>
              {link.label}
            </a>
          ))}
          <a
            href={contactLinks.sayHi}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary header-cta"
          >
            Mejla mig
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
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="mobile-nav__link"
                onClick={() => setMenuOpen(false)}
              >
                <span aria-hidden="true">{link.index}</span>
                {link.label}
              </a>
            ))}
          </div>
          <a
            href={contactLinks.sayHi}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary"
            onClick={() => setMenuOpen(false)}
          >
            Mejla mig
          </a>
        </nav>
      )}
    </header>
  );
}
