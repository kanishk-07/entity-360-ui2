"use client";

import Link from "next/link";
import { ArrowRight, ArrowUpRight, Clock3, MapPin, Trash2 } from "lucide-react";
import { useState } from "react";
import { findPerson } from "@/lib/directory";
import { timeSince, useWorkspace } from "@/lib/workspace";
import { Avatar, SaveProfile } from "@/components/person";

function ClearHistory() {
  const [confirm, setConfirm] = useState(false);
  const clear = useWorkspace((s) => s.clearHistory);
  return confirm ? (
    <div className="button-group">
      <button className="text-action" onClick={() => setConfirm(false)}>
        Cancel
      </button>
      <button className="button secondary" onClick={clear}>
        Confirm clear
      </button>
    </div>
  ) : (
    <button className="text-action" onClick={() => setConfirm(true)}>
      <Trash2 size={16} />
      Clear history
    </button>
  );
}

export function Profiles({ view }: { view: "recent" | "saved" | "history" }) {
  const { history, saved, now } = useWorkspace();
  const recent = view === "recent";
  const ids = view === "saved" ? saved : history.map((v) => v.id);
  const visible = recent ? ids.slice(0, 4) : ids;

  return (
    <section className={recent ? "recent" : "library"}>
      <div className="section-heading">
        {recent ? <h2>Recent profiles</h2> : <h1>{view === "saved" ? "Saved profiles" : "History"}</h1>}
        {recent && !!ids.length && (
          <Link className="text-action" href="/history">
            View all
            <ArrowRight size={17} />
          </Link>
        )}
        {view === "history" && !!ids.length && <ClearHistory />}
      </div>
      {visible.length ? (
        <div className="profile-grid">
          {visible.map((id) => {
            const person = findPerson(id);
            if (!person) return null;
            const visit = history.find((v) => v.id === id);
            return (
              <article className="profile-card panel" key={id}>
                <Avatar person={person} />
                <SaveProfile person={person} />
                <h3>
                  <Link href={"/profile/" + id}>{person.name}</Link>
                </h3>
                <div className="location">
                  <MapPin size={15} />
                  {person.city}, {person.state}
                </div>
                <div className="card-meta">
                  {visit ? (
                    <span>
                      <Clock3 size={15} />
                      {timeSince(visit.at, now)}
                    </span>
                  ) : (
                    id
                  )}
                  <ArrowUpRight size={18} />
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="panel empty">
          {view === "saved"
            ? "Bookmark a person to see their profile here."
            : "Profiles you open will appear here."}
          {!recent && (
            <Link href="/" className="text-action">
              Search people <ArrowRight size={16} />
            </Link>
          )}
        </div>
      )}
    </section>
  );
}
