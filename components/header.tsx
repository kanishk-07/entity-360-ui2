"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Bookmark, ChevronDown, History, Moon, Search, Sun } from "lucide-react";
import { useWorkspace } from "@/lib/workspace";
import { logger } from "@/lib/logger";

const links = [
  { title: "Search", path: "/", Icon: Search },
  { title: "History", path: "/history", Icon: History },
  { title: "Saved", path: "/saved", Icon: Bookmark },
];

function switchTheme() {
  const root = document.documentElement;
  const theme = root.dataset.theme === "day" ? "night" : "day";
  root.dataset.theme = theme;
  try {
    localStorage.setItem("entity360-theme", theme);
  } catch {
    logger.warn("Theme preference could not be saved");
  }
}

function Account() {
  const [open, setOpen] = useState(false);
  const account = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    function outside(event: PointerEvent) {
      if (!account.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);

  return (
    <div
      className="account"
      ref={account}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          setOpen(false);
          button.current?.focus();
        }
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <button
        ref={button}
        className="account-toggle"
        aria-expanded={open}
        aria-label="AK Ananya Kapoor, analyst account"
        onClick={() => setOpen(!open)}
      >
        <span className="user-badge">AK</span>{" "}
        <span>Ananya Kapoor</span>
        <ChevronDown size={16} />
      </button>
      {open && (
        <div className="account-info popover">
          <strong>Ananya Kapoor</strong>
          <p>Surveillance analyst · SEBI</p>
          <p>This demo uses fictional profiles. Saved profiles and history stay in this browser.</p>
        </div>
      )}
    </div>
  );
}

export function Header() {
  const path = usePathname();
  useEffect(() => {
    useWorkspace.getState().initialize();
    const timer = setInterval(() => useWorkspace.setState({ now: Date.now() }), 60_000);
    return () => clearInterval(timer);
  }, []);
  return (
    <header className="site-header">
      <Link href="/" className="brand" aria-label="Entity360° home">
        <svg width="38" height="38" viewBox="0 0 40 40" stroke="var(--accent)" fill="none" aria-hidden>
          <circle cx="20" cy="20" r="14" strokeWidth="2.6" />
          <ellipse cx="20" cy="20" rx="21" ry="7.5" transform="rotate(-36 20 20)" strokeWidth="2.4" />
          <circle cx="20" cy="20" r="3.5" fill="var(--accent)" />
          <circle cx="31" cy="11" r="4.2" stroke="var(--header)" fill="var(--accent)" strokeWidth="2" />
        </svg>
        Entity<span>360°</span>
      </Link>
      <nav aria-label="Main">
        {links.map(({ title, path: href, Icon }) => (
          <Link key={href} href={href} aria-current={path === href ? "page" : undefined}>
            <Icon size={18} />
            {title}
          </Link>
        ))}
      </nav>
      <div className="utilities">
        <button className="icon-button theme" onClick={switchTheme}>
          <span className="night-only">
            <Sun size={21} />
            <span className="sr-only">Switch to day mode</span>
          </span>
          <span className="day-only">
            <Moon size={21} />
            <span className="sr-only">Switch to night mode</span>
          </span>
        </button>
        <div className="divider" />
        <Account key={path} />
      </div>
    </header>
  );
}
