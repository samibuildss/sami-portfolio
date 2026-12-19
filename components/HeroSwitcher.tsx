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
    actionLabel: "Öppna GARVIS",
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
    actionLabel: "Öppna Bild till PDF",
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
    actionLabel: "Öppna Offertgeneratorn",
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
        >
          <div className="switcher-frame">
            <Image
              key={active.id}
              src={active.image.src}
              alt={active.image.alt}
              fill
              priority
              sizes="(max-width: 1024px) 92vw, 480px"
              quality={90}
              className={`switcher-media switcher-media--${active.fit}`}
            />
          </div>

          <div className="switcher-body">
            <div className="switcher-title-row">
              <h2 className="switcher-title">{active.title}</h2>
              <StatusBadge status={active.status} onLight />
            </div>
            <p className="switcher-desc">{active.description}</p>
            <a
              href={projectHref(active.id)}
              onClick={handleOpen}
              aria-haspopup="dialog"
              className="switcher-link"
            >
              {active.actionLabel}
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
    </div>
  );
}
