"use client";

import Link from "next/link";
import type { MouseEvent } from "react";

type LogoLinkProps = {
  className?: string;
  onNavigate?: () => void;
};

/**
 * The logo in the header and the footer. A click scrolls back to the top
 * section on the same page and removes a leftover hash, while modified clicks
 * keep the browser's normal link behaviour.
 */
export default function LogoLink({ className, onNavigate }: LogoLinkProps) {
  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }

    event.preventDefault();
    onNavigate?.();

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });

    if (window.location.hash) {
      const url = new URL(window.location.href);
      url.hash = "";
      window.history.replaceState(
        window.history.state,
        "",
        `${url.pathname}${url.search}`,
      );
    }
  };

  return (
    <Link
      href="/"
      className={className}
      aria-label="Till toppen av sidan"
      onClick={handleClick}
    >
      Sami Houtsonen<span aria-hidden="true">.</span>
    </Link>
  );
}
