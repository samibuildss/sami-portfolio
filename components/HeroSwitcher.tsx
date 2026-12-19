"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from "react";
import { garvis } from "@/data/garvis";
import { featuredProjects, type Project } from "@/data/projects";
import { projectHref } from "@/lib/project-dialog";
import StatusBadge from "./StatusBadge";

type SwitcherItem = {
  id: string;
  tab: string;
  actionLabel: string;
  title: string;
  description: string;
  status: Project["status"];
  projectType: string;
  image: {
    src: string;
    alt: string;
    width: number;
    height: number;
  };
  fit: "cover" | "contain";
};

function requireProject(id: string) {
  const project = featuredProjects.find((item) => item.id === id);
  if (!project) throw new Error(`Missing featured project: ${id}`);
  return project;
}

const pdfProject = requireProject("image-to-pdf-converter");
const offertProject = requireProject("smart-offertgenerator");

const garvisShot = garvis.pdfFlow.steps[1].image;
const pdfShot = pdfProject.coverImage ?? pdfProject.gallery![0];
const offertShot = offertProject.coverImage ?? offertProject.gallery![0];

const items: SwitcherItem[] = [
  {
    id: garvis.id,
    tab: "GARVIS",
    actionLabel: "Läs om GARVIS",
    title: garvis.name,
    description: garvis.solution,
    status: garvis.status,
    projectType: "Huvudprojekt",
    image: {
      src: garvisShot.src,
      alt: garvisShot.alt,
      width: garvisShot.width,
      height: garvisShot.height,
    },
    fit: "contain",
  },
  {
    id: pdfProject.id,
    tab: "Bild till PDF",
    actionLabel: "Läs om Bild till PDF",
    title: pdfProject.name,
    description: pdfProject.solution,
    status: pdfProject.status,
    projectType: pdfProject.projectType ?? "Verktyg",
    image: {
      src: pdfShot.src,
      alt: pdfShot.alt,
      width: pdfShot.width,
      height: pdfShot.height,
    },
    fit: "cover",
  },
  {
    id: offertProject.id,
    tab: "Offertgeneratorn",
    actionLabel: "Läs om Offertgeneratorn",
    title: offertProject.name,
    description: offertProject.solution,
    status: offertProject.status,
    projectType: offertProject.projectType ?? "Webbdemo",
    image: {
      src: offertShot.src,
      alt: offertShot.alt,
      width: offertShot.width,
      height: offertShot.height,
    },
    fit: "cover",
  },
];

export default function HeroSwitcher() {
  const [activeId, setActiveId] = useState(items[0].id);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const tiltRef = useRef<HTMLDivElement>(null);
  const activeIndex = Math.max(
    0,
    items.findIndex((item) => item.id === activeId),
  );
  const active = items[activeIndex];

  // A shared /?projekt=... link should highlight the matching switcher item.
  useEffect(() => {
    const sync = () => {
      const param = new URLSearchParams(window.location.search).get("projekt");
      if (param && items.some((item) => item.id === param)) {
        setActiveId(param);
      }
    };
    sync();
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);

  // Subtle pointer tilt for the preview on mouse and pen devices. Touch
  // devices and reduced-motion users get the stable, un-tilted preview.
  useEffect(() => {
    const element = tiltRef.current;
    if (!element) return;

    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!finePointer.matches || reducedMotion.matches) return;

    const clampTilt = (value: number) => Math.max(-1, Math.min(1, value));
    let rafId = 0;
    let running = false;
    let currentX = 0;
    let currentY = 0;
    let targetX = 0;
    let targetY = 0;

    const applyTilt = () => {
      element.style.transform = `perspective(900px) rotateX(${(-currentY * 3.4).toFixed(3)}deg) rotateY(${(currentX * 4.6).toFixed(3)}deg)`;
    };

    const tick = () => {
      currentX += (targetX - currentX) * 0.14;
      currentY += (targetY - currentY) * 0.14;
      const settled =
        Math.abs(targetX - currentX) < 0.001 &&
        Math.abs(targetY - currentY) < 0.001;

      if (settled) {
        currentX = targetX;
        currentY = targetY;
      }

      if (settled && targetX === 0 && targetY === 0) {
        element.style.transform = "";
      } else {
        applyTilt();
      }

      if (settled) {
        running = false;
        return;
      }
      rafId = requestAnimationFrame(tick);
    };

    const kick = () => {
      if (running) return;
      running = true;
      rafId = requestAnimationFrame(tick);
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const rect = element.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      targetX = clampTilt(
        ((event.clientX - rect.left) / rect.width) * 2 - 1,
      );
      targetY = clampTilt(
        ((event.clientY - rect.top) / rect.height) * 2 - 1,
      );
      kick();
    };

    const resetTilt = () => {
      targetX = 0;
      targetY = 0;
      kick();
    };

    element.addEventListener("pointermove", onPointerMove);
    element.addEventListener("pointerleave", resetTilt);
    window.addEventListener("blur", resetTilt);

    return () => {
      cancelAnimationFrame(rafId);
      element.removeEventListener("pointermove", onPointerMove);
      element.removeEventListener("pointerleave", resetTilt);
      window.removeEventListener("blur", resetTilt);
      element.style.transform = "";
    };
  }, []);

  const handleTabKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    if (
      event.key !== "ArrowRight" &&
      event.key !== "ArrowLeft" &&
      event.key !== "Home" &&
      event.key !== "End"
    ) {
      return;
    }
    event.preventDefault();
    let next = index;
    if (event.key === "ArrowRight") next = (index + 1) % items.length;
    if (event.key === "ArrowLeft") next = (index - 1 + items.length) % items.length;
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = items.length - 1;
    setActiveId(items[next].id);
    tabRefs.current[next]?.focus();
  };

  const handleOpen = (event: MouseEvent<HTMLAnchorElement>) => {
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
    // The project card's dialog handles the shared ?projekt= state, so only
    // one dialog instance exists even for direct links.
    window.dispatchEvent(
      new CustomEvent("project-dialog:request-open", { detail: active.id }),
    );
  };

  return (
    <div className="switcher-tilt" ref={tiltRef}>
      <div className="switcher-card">
        <div className="switcher-top">
          <p className="switcher-label">Välj projekt</p>
          <p className="switcher-count">
            {active.projectType} · 0{activeIndex + 1} / 0{items.length}
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Välj projekt att förhandsvisa"
          className="switcher-tabs"
        >
          {items.map((item, index) => (
            <button
              key={item.id}
              ref={(node) => {
                tabRefs.current[index] = node;
              }}
              type="button"
              role="tab"
              id={`switcher-tab-${item.id}`}
              aria-selected={active.id === item.id}
              aria-controls="switcher-panel"
              tabIndex={active.id === item.id ? 0 : -1}
              className="switcher-tab"
              onClick={() => setActiveId(item.id)}
              onKeyDown={(event) => handleTabKeyDown(event, index)}
            >
              <span className="switcher-tab__num" aria-hidden="true">
                0{index + 1}
              </span>
              {item.tab}
            </button>
          ))}
        </div>

        <div
          id="switcher-panel"
          role="tabpanel"
          aria-labelledby={`switcher-tab-${active.id}`}
          className="switcher-panel"
        >
          {items.map((item, index) => {
            const isActive = item.id === active.id;

            return (
              <div
                key={item.id}
                className={`switcher-slide${isActive ? " is-active" : ""}`}
                aria-hidden={!isActive}
                inert={!isActive}
              >
                <div className="switcher-frame">
                  <Image
                    src={item.image.src}
                    alt={item.image.alt}
                    fill
                    priority={index === 0}
                    loading={index === 0 ? undefined : "eager"}
                    sizes="(max-width: 1024px) 92vw, 480px"
                    quality={90}
                    className={`switcher-media switcher-media--${item.fit}`}
                  />
                </div>

                <div
                  className={`switcher-body${
                    isActive ? " switcher-body--enter" : ""
                  }`}
                >
                  <div className="switcher-title-row">
                    <h2 className="switcher-title">{item.title}</h2>
                    <StatusBadge status={item.status} onLight />
                  </div>
                  <p className="switcher-desc">{item.description}</p>
                  <a
                    href={projectHref(item.id)}
                    onClick={handleOpen}
                    aria-haspopup="dialog"
                    tabIndex={isActive ? 0 : -1}
                    className="switcher-link"
                  >
                    {item.actionLabel}
                    <svg
                      className="h-4 w-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={1.9}
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M5 12h14M13 6l6 6-6 6"
                      />
                    </svg>
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
