import { useId, useState } from "react";
import { ArrowRight } from "lucide-react";
import type { Profile, Section } from "@/lib/profile";
import { Network } from "./network";
import { FieldsList } from "./records";

export function RiskChart({ scores }: { scores: number[] }) {
  const gradient = useId();
  const [hover, setHover] = useState<number>();
  const last = scores.length - 1;
  const month = hover ?? last;
  const describe = (i: number) =>
    new Date(2026, i, 1).toLocaleDateString("en-IN", {
      year: "numeric",
      month: "short",
    }) +
    " · " +
    scores[i] +
    " / 100";
  const low = Math.min(...scores);
  const span = Math.max(10, Math.max(...scores) - low);
  const points = scores
    .map((value, i) => {
      const x = (330 * i) / Math.max(1, scores.length - 1);
      const y = 74 - ((value - low) * 61) / span;
      return x + "," + y;
    })
    .join(" ");
  return (
    <div
      className="risk-chart"
      role="slider"
      tabIndex={0}
      aria-label="Monthly risk score"
      aria-valuemin={1}
      aria-valuemax={scores.length}
      aria-valuenow={month + 1}
      aria-valuetext={describe(month)}
      onPointerMove={(event) => {
        const box = event.currentTarget.getBoundingClientRect();
        setHover(
          Math.max(0, Math.min(last, Math.round(((event.clientX - box.left) / box.width) * last))),
        );
      }}
      onPointerLeave={() => setHover(undefined)}
      onFocus={() => setHover(last)}
      onBlur={() => setHover(undefined)}
      onKeyDown={(e) => {
        const steps: Record<string, number> = {
          ArrowLeft: month - 1,
          ArrowDown: month - 1,
          ArrowRight: month + 1,
          ArrowUp: month + 1,
          Home: 0,
          End: last,
        };
        if (Object.hasOwn(steps, e.key)) {
          e.preventDefault();
          setHover(Math.max(0, Math.min(last, steps[e.key])));
        }
      }}
    >
      {hover !== undefined && <span className="chart-value">{describe(month)}</span>}
      <svg viewBox="0 0 330 84" preserveAspectRatio="none" aria-hidden>
        <defs>
          <linearGradient id={gradient} x1="0" y1="0" x2="0" y2="1">
            <stop stopColor="currentColor" stopOpacity=".11" />
            <stop offset="1" stopColor="currentColor" stopOpacity="0" />
          </linearGradient>
        </defs>
        <polygon points={"0,84 " + points + " 330,84"} fill={`url(#${gradient})`} />
        <polyline
          points={points}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
          pathLength="1"
        />
        {hover !== undefined && (
          <circle
            cx={(330 * month) / last}
            cy={74 - ((scores[month] - low) * 61) / span}
            r="4"
            fill="currentColor"
          />
        )}
      </svg>
    </div>
  );
}

export function summaryGroups({ sections }: Profile) {
  const companies = sections.Relationships.filter((node) => node.kind === "company");
  const roleOrder = ["Director", "Shareholder", "Promoter", "Authorised signatory"];
  const personal = sections.Identity[0].fields;
  return [
    {
      title: "Personal details",
      section: "Identity",
      fields: {
        "Date of birth": personal["Date of birth"],
        Nationality: personal.Nationality,
        Gender: personal.Gender,
      },
    },
    {
      title: "Corporate roles",
      section: "Relationships",
      fields: Object.fromEntries(
        companies
          .sort(
            (a, b) =>
              roleOrder.indexOf(a.fields.Relationship) - roleOrder.indexOf(b.fields.Relationship),
          )
          .slice(0, 3)
          .map((company) => [company.title, company.fields.Relationship]),
      ),
    },
    {
      title: "Recent activity",
      section: "Timeline",
      fields: Object.fromEntries(
        sections.Timeline.slice(0, 3).map((event) => [event.title, event.fields.Date]),
      ),
    },
  ] as const;
}

export function Overview({ profile, show }: { profile: Profile; show: (section: Section) => void }) {
  const { risk } = profile;
  const groups = summaryGroups(profile);
  return (
    <>
      <div className="visuals">
        <Network profile={profile} />
        <section className="risk panel" data-level={risk.label}>
          <h2>Risk overview</h2>
          <div className="score">
            <strong>{risk.scores.at(-1)}</strong> / 100 <span>{risk.label}</span>
          </div>
          <RiskChart scores={risk.scores} />
          <FieldsList fields={risk.counts} />
          <button className="text-action" onClick={() => show("Regulatory")}>
            View regulatory details <ArrowRight size={16} />
          </button>
        </section>
      </div>
      <div className="summaries">
        {groups.map(({ title, section, fields }) => (
          <section key={title} className="panel record">
            <h2>{title}</h2>
            <FieldsList fields={fields} />
            <button className="text-action" onClick={() => show(section)}>
              View {section.toLowerCase()} <ArrowRight size={16} />
            </button>
          </section>
        ))}
      </div>
    </>
  );
}
