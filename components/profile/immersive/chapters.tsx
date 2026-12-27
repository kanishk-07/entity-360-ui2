import Link from "next/link";
import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  ChevronRight,
  Contact,
  History,
  Maximize2,
  Minus,
  Plus,
  UserRound,
} from "lucide-react";
import type { Profile, Section } from "@/lib/profile";
import { RiskChart, summaryGroups } from "../overview";
import { FieldsList } from "../records";
import { ExpandedNetwork } from "./portrait";
import { CityGallery } from "./gallery";
import { Equity } from "./equity";

type Props = { profile: Profile; show: (section: Section | "Overview") => void };
const icons = [Contact, Building2, History];

function Risk({ profile, show }: Props) {
  const { risk } = profile;
  return (
    <section className="risk risk-band" data-level={risk.label}>
      <div>
        <h2>Risk overview</h2>
        <div className="score">
          <strong>{risk.scores.at(-1)}</strong> / 100 <span>{risk.label}</span>
        </div>
        <button className="text-action" onClick={() => show("Regulatory")}>
          View regulatory details <ArrowRight size={16} />
        </button>
      </div>
      <div>
        <RiskChart scores={risk.scores} />
        <div className="month-labels">
          <span>Jan 2026</span>
          <span>Dec 2026</span>
        </div>
      </div>
      <FieldsList fields={risk.counts} />
    </section>
  );
}

function Summary({ profile, show }: Props) {
  return (
    <>
      <div className="profile-glance">
        {summaryGroups(profile).map(({ title, fields, section }, i) => {
          const Icon = icons[i];
          return (
            <section key={title}>
              <h2>
                <button onClick={() => show(section)}>
                  <Icon />
                  {title}
                  <ArrowUpRight />
                </button>
              </h2>
              <FieldsList fields={fields} />
            </section>
          );
        })}
      </div>
      <Risk profile={profile} show={show} />
    </>
  );
}

function Timeline({ profile }: { profile: Profile }) {
  const [current, setCurrent] = useState(0);
  const [ascending, setAscending] = useState(false);
  const events = profile.sections.Timeline.map((event, id) => ({ ...event, id }));
  return (
    <section className="journey">
      <div className="section-heading">
        <h2>Timeline</h2>
        <button className="text-action" onClick={() => setAscending(!ascending)}>
          <History size={18} />
          {ascending ? "Oldest first" : "Newest first"}
        </button>
      </div>
      <ol>
        {(ascending ? events.reverse() : events).map(({ title, fields, id }) => {
          const expanded = current === id;
          const { Date: date, ...detail } = fields;
          return (
            <motion.li key={id} layout="position">
              <button
                onClick={() => setCurrent(expanded ? -1 : id)}
                aria-expanded={expanded}
                aria-controls={"event-" + id}
              >
                <span>{date}</span>
                <strong>{title}</strong>
                {expanded ? <Minus /> : <Plus />}
              </button>
              <div id={"event-" + id} hidden={!expanded}>
                {expanded && (
                  <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}>
                    <FieldsList fields={detail} />
                  </motion.div>
                )}
              </div>
            </motion.li>
          );
        })}
      </ol>
    </section>
  );
}

function Explore({ profile, section }: { profile: Profile; section: Exclude<Section, "Timeline"> }) {
  const [selected, select] = useState(0);
  const [network, setNetwork] = useState(false);
  const groups = profile.sections[section];
  const current = groups[selected];
  const link = section === "Relationships" ? profile.sections.Relationships[selected] : null;
  const holding = profile.sections.Holdings[0];
  return (
    <section className="record-explorer">
      <div className="section-heading">
        <h2>{section}</h2>
        {section === "Relationships" && (
          <button className="text-action" onClick={() => setNetwork(true)}>
            <Maximize2 size={16} />
            Open network
          </button>
        )}
      </div>
      <div className="explorer-columns">
        <div className="record-index">
          <div className="record-picker" role="group" aria-label={section + " records"}>
            {groups.map(({ title }, i) => {
              const peer = section === "Relationships" ? profile.sections.Relationships[i] : undefined;
              return (
                <button
                  key={title}
                  aria-pressed={selected === i}
                  aria-controls="inspector"
                  onClick={(event) => {
                    select(i);
                    event.currentTarget.scrollIntoView({ block: "nearest", inline: "nearest" });
                  }}
                >
                  {peer && (peer.kind === "company" ? <Building2 /> : <UserRound />)}
                  {title}
                  <ChevronRight />
                </button>
              );
            })}
          </div>
          {section === "Holdings" && <Equity company={holding.title} value={holding.fields.Ownership} />}
        </div>
        <motion.div
          key={current.title}
          id="inspector"
          aria-live="polite"
          initial={{ opacity: 0.3, x: 12 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <h3>{current.title}</h3>
          {section === "Regulatory" && selected < 2 && (
            <div className="risk" data-level={profile.risk.label}>
              <RiskChart scores={profile.risk.scores} />
              <div className="month-labels">
                <span>Jan 2026</span>
                <span>Dec 2026</span>
              </div>
            </div>
          )}
          <FieldsList fields={current.fields} />
          {link?.kind === "person" && (
            <Link className="text-action" href={"/profile/" + link.id}>
              Open profile <ArrowRight size={17} />
            </Link>
          )}
        </motion.div>
      </div>
      {network && <ExpandedNetwork profile={profile} close={() => setNetwork(false)} />}
    </section>
  );
}

export function Chapters({ profile, tab, show }: Props & { tab: Section | "Overview" }) {
  const reduced = useReducedMotion();
  const next: Record<Section | "Overview", Section | "Overview"> = {
    Overview: "Identity",
    Identity: "Relationships",
    Relationships: "Holdings",
    Holdings: "Regulatory",
    Regulatory: "Timeline",
    Timeline: "Sources",
    Sources: "Overview",
  };
  return (
    <>
      {tab === "Overview" ? (
        <Summary profile={profile} show={show} />
      ) : tab === "Timeline" ? (
        <Timeline profile={profile} />
      ) : (
        <Explore profile={profile} section={tab} />
      )}
      {(tab === "Overview" || tab === "Relationships" || tab === "Identity") && (
        <motion.div
          initial={{ y: 24 }}
          whileInView={{ y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.55 }}
        >
          <CityGallery profile={profile} />
        </motion.div>
      )}
      <div className="chapter-end">
        <button
          className="text-action"
          onClick={() => window.scrollTo({ top: 0, behavior: reduced ? "instant" : "smooth" })}
        >
          Back to profile
        </button>
        <button className="text-action" onClick={() => show(next[tab])}>
          {next[tab]} <ArrowRight size={16} />
        </button>
      </div>
    </>
  );
}
