"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { contactLinks } from "@/lib/contact";

const navLinks = [
  { href: "#projekt", label: "Projekt" },
  { href: "#om-mig", label: "Om mig" },
  { href: "#kontakt", label: "Kontakt" },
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
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        scrolled
          ? "border-b border-white/8 bg-[#08080c]/85 backdrop-blur-xl"
          : "border-b border-transparent bg-[#08080c]/60 backdrop-blur-md"
      }`}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="text-sm font-semibold tracking-tight text-white transition-opacity hover:opacity-85"
          aria-label="Till startsidan"
        >
          Sami Houtsonen
        </Link>

        <nav
          className="hidden items-center gap-7 md:flex"
          aria-label="Huvudnavigation"
        >
          {navLinks.map((link) => (
            <a key={link.href} href={link.href} className="nav-link">
              {link.label}
            </a>
          ))}
          <a
            href={contactLinks.sayHi}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary !min-h-10 !px-4 !py-2 text-sm"
          >
            Mejla mig
          </a>
        </nav>

        <button
          type="button"
          aria-label={menuOpen ? "Stäng meny" : "Öppna meny"}
          aria-expanded={menuOpen}
          aria-controls="mobile-nav"
          className="flex h-11 w-11 items-center justify-center rounded-lg border border-white/10 text-zinc-300 transition-colors hover:border-white/20 hover:text-white md:hidden"
          onClick={() => setMenuOpen((open) => !open)}
        >
          <svg
            className="h-5 w-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.5}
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
                d="M4 6h16M4 12h16M4 18h16"
              />
            )}
          </svg>
        </button>
      </div>

      {menuOpen && (
        <nav
          id="mobile-nav"
          className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-white/8 bg-[#08080c]/95 px-5 py-4 backdrop-blur-xl sm:px-6 md:hidden"
          aria-label="Mobilnavigation"
        >
          <div className="flex flex-col gap-1">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="nav-link flex min-h-11 items-center"
                onClick={() => setMenuOpen(false)}
              >
                {link.label}
              </a>
            ))}
            <a
              href={contactLinks.sayHi}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary mt-3 w-full"
              onClick={() => setMenuOpen(false)}
            >
              Mejla mig
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
