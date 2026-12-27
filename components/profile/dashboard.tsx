"use client";

import { useEffect, useRef, useState } from "react";
import { MotionConfig, motion, useReducedMotion } from "motion/react";
import {
  Box,
  ChartPie,
  Check,
  Contact,
  Copy,
  Download,
  Files,
  History,
  LayoutDashboard,
  MapPin,
  Network,
  Scale,
} from "lucide-react";
import type { Profile, Section } from "@/lib/profile";
import { logger } from "@/lib/logger";
import { useWorkspace } from "@/lib/workspace";
import { profileCsv } from "@/lib/report";
import { Avatar, SaveProfile } from "@/components/person";
import { Overview } from "./overview";
import { Records } from "./records";
import { Portrait } from "./immersive/portrait";
import { Chapters } from "./immersive/chapters";

const tabs = [
  ["Overview", LayoutDashboard],
  ["Identity", Contact],
  ["Relationships", Network],
  ["Holdings", ChartPie],
  ["Regulatory", Scale],
  ["Timeline", History],
  ["Sources", Files],
] as const;
type Tab = Section | "Overview";

type Navigate = (tab: Tab) => void;

function ViewSwitch({ immersive }: { immersive: boolean }) {
  const setView = useWorkspace((s) => s.setImmersive);
  return (
    <div className="view-switch" role="group" aria-label="Profile view">
      {[false, true].map((enabled) => (
        <button
          key={String(enabled)}
          aria-pressed={enabled === immersive}
          onClick={() => setView(enabled)}
        >
          {enabled === immersive && (
            <motion.span
              className="switch-track"
              layoutId="profile-view"
              transition={{ duration: 0.24 }}
            />
          )}
          {enabled ? <Box size={17} /> : <LayoutDashboard size={16} />}
          {enabled ? "Immersive 3D" : "Dashboard"}
        </button>
      ))}
    </div>
  );
}

function Highlights({ profile, show }: { profile: Profile; show: Navigate }) {
  const { sections, risk } = profile;
  return (
    <div className="highlights">
      <button onClick={() => show("Regulatory")} data-level={risk.label}>
        Risk score
        <strong>
          {risk.scores.at(-1)}
          <small>/100</small> <span>{risk.label}</span>
        </strong>
      </button>
      <button onClick={() => show("Relationships")}>
        Connections
        <strong>{sections.Relationships.length}</strong>
      </button>
      <button onClick={() => show("Holdings")}>
        Equity stake
        <strong>{sections.Holdings[0].fields.Ownership}</strong>
      </button>
    </div>
  );
}

function ProfileHeader({
  profile,
  immersive,
  show,
}: {
  profile: Profile;
  immersive: boolean;
  show: Navigate;
}) {
  const { person } = profile;
  const [status, setStatus] = useState("");
  useEffect(() => {
    if (!status) return;
    const id = window.setTimeout(() => setStatus(""), 2500);
    return () => window.clearTimeout(id);
  }, [status]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(person.id);
      setStatus("ID copied");
    } catch {
      logger.warn("Clipboard unavailable");
      setStatus("Select the ID to copy it manually.");
    }
  }

  function download() {
    try {
      const file = new Blob([profileCsv(profile)], { type: "text/csv;charset=utf-8" });
      const link = document.createElement("a");
      link.href = URL.createObjectURL(file);
      link.download = "Entity360-" + person.id + ".csv";
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(link.href), 1000);
      logger.info("Mock CSV report prepared");
      setStatus("CSV report prepared");
    } catch {
      logger.error("Report export failed");
      setStatus("Could not prepare the report. Please retry.");
    }
  }

  return (
    <div className={immersive ? "portrait-hero" : "classic-heading"}>
      <div className={immersive ? "container-width portrait-inner" : undefined}>
        <ViewSwitch immersive={immersive} />
        <motion.div
          className={immersive ? "portrait-copy" : "profile-header"}
          key={String(immersive)}
          initial={{ opacity: 0.5, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        >
          {(!immersive || person.photoUrl) && <Avatar person={person} />}
          <div>
            <h1>{person.name}</h1>
            <div className="identity-line">
              <span>{person.id}</span>
              <button className="copy" aria-label="Copy person ID" onClick={copy}>
                {status === "ID copied" ? <Check size={14} /> : <Copy size={14} />}
              </button>
              <div className="divider" />
              <span className="location">
                <MapPin size={15} />
                {person.city}, {person.state}
              </span>
            </div>
          </div>
          {immersive && <Highlights profile={profile} show={show} />}
          <div className="button-group">
            <SaveProfile person={person} full />
            <button className="button" onClick={download} title="Download a CSV report">
              <Download />
              Export report
            </button>
          </div>
        </motion.div>
        {immersive && <Portrait profile={profile} show={show} />}
      </div>
      <div role="status" className="feedback">
        {status}
      </div>
    </div>
  );
}

export function Dashboard({ profile }: { profile: Profile }) {
  const immersive = useWorkspace((s) => s.immersive);
  const reduced = useReducedMotion();
  const ready = useWorkspace((s) => s.ready);
  const [current, setCurrent] = useState<Tab>("Overview");
  const nav = useRef<HTMLDivElement>(null);
  const chapterStart = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (ready) useWorkspace.getState().visit(profile.person.id);
  }, [ready, profile.person.id]);

  function show(tab: Tab) {
    setCurrent(tab);
    const target = nav.current?.querySelector<HTMLButtonElement>("#tab-" + tab);
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: "nearest", inline: "nearest" });
    if (immersive) {
      chapterStart.current?.scrollIntoView({
        block: "start",
        behavior: reduced ? "instant" : "smooth",
      });
    }
  }

  return (
    <MotionConfig reducedMotion="user">
      <main className={immersive ? "immersive" : "container-width dashboard"}>
        <ProfileHeader profile={profile} immersive={immersive} show={show} />
        {immersive && <div ref={chapterStart} aria-hidden />}
        <div className={immersive ? "chapter-nav" : undefined}>
          <div className="tabs" ref={nav} role="tablist" aria-label="Profile sections">
            {tabs.map(([label, Icon], i) => (
              <button
                key={label}
                id={"tab-" + label}
                role="tab"
                aria-controls="profile-tab"
                aria-selected={label === current}
                tabIndex={current === label ? 0 : -1}
                onClick={() => show(label)}
                onKeyDown={(e) => {
                  const keys: Record<string, number> = {
                    ArrowLeft: i - 1,
                    ArrowRight: i + 1,
                    Home: 0,
                    End: tabs.length - 1,
                  };
                  if (!Object.hasOwn(keys, e.key)) return;
                  e.preventDefault();
                  show(tabs[(keys[e.key] + tabs.length) % tabs.length][0]);
                }}
              >
                <Icon size={17} />
                {label}
                {immersive && current === label && (
                  <motion.span
                    className="chapter-line"
                    layoutId="active-tab"
                    transition={{ duration: 0.25 }}
                  />
                )}
              </button>
            ))}
          </div>
        </div>
        <motion.div
          className={immersive ? "container-width chapters" : undefined}
          initial={immersive ? { opacity: 0.4, x: 12 } : false}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          role="tabpanel"
          aria-labelledby={"tab-" + current}
          tabIndex={0}
          key={current}
          id="profile-tab"
        >
          {immersive ? (
            <Chapters profile={profile} tab={current} show={show} />
          ) : current === "Overview" ? (
            <Overview profile={profile} show={show} />
          ) : (
            <Records profile={profile} section={current} />
          )}
        </motion.div>
      </main>
    </MotionConfig>
  );
}
