import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Fields, Profile, Section } from "@/lib/profile";

export function FieldsList({ fields }: { fields: Fields }) {
  return (
    <dl className="fields">
      {Object.entries(fields).map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Records({ profile, section }: { profile: Profile; section: Section }) {
  const timeline = section === "Timeline";
  return (
    <div className={timeline ? "timeline" : "record-grid"}>
      {profile.sections[section].map(({ title, fields }, i) => {
        const peer = section === "Relationships" ? profile.sections.Relationships[i] : undefined;
        return (
          <section key={title} className="record panel">
            <h2>{title}</h2>
            <FieldsList fields={fields} />
            {peer?.kind === "person" && (
              <Link className="text-action" href={"/profile/" + peer.id}>
                Open profile <ArrowRight size={16} />
              </Link>
            )}
          </section>
        );
      })}
    </div>
  );
}
