"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, type MouseEvent, type ReactNode } from "react";
import {
  ensureInternalEntryMarked,
  hasInternalEntryMark,
} from "@/lib/internal-entry";

type PortfolioLinkProps = {
  className?: string;
  ariaLabel?: string;
  children?: ReactNode;
};

/**
 * Link back to the portfolio from a tool or demo.
 *
 * When the tool/demo was opened from the portfolio in the same tab, the click
 * goes back in the browser history so the previous view is restored (card
 * scroll position or the open project dialog). A direct visit instead replaces
 * the current entry with "/", which avoids a history loop.
 */
export default function PortfolioLink({
  className,
  ariaLabel,
  children,
}: PortfolioLinkProps) {
  const router = useRouter();

  useEffect(() => {
    ensureInternalEntryMarked();
  }, []);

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
    if (hasInternalEntryMark()) {
      window.history.back();
      return;
    }
    router.replace("/");
  };

  return (
    <Link
      href="/"
      className={className}
      aria-label={ariaLabel}
      onClick={handleClick}
    >
      {children}
    </Link>
  );
}
