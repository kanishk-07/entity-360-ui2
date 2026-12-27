"use client";

import Image from "next/image";
import { useState } from "react";
import { Bookmark, Check } from "lucide-react";
import { initials, type PersonSummary } from "@/lib/directory";
import { useWorkspace } from "@/lib/workspace";

export function Avatar({ person }: { person: PersonSummary }) {
  const [failed, setFailed] = useState(false);
  return (
    <span className={"avatar " + person.tone} aria-hidden="true">
      {person.photoUrl && !failed ? (
        <Image src={person.photoUrl} width={80} height={80} alt="" onError={() => setFailed(true)} />
      ) : (
        initials(person.name)
      )}
    </span>
  );
}

export function SaveProfile({ person, full = false }: { person: PersonSummary; full?: boolean }) {
  const saved = useWorkspace((s) => s.saved.includes(person.id));
  const toggle = useWorkspace((s) => s.toggleSaved);
  const label = saved ? "Remove " + person.name + " from saved profiles" : "Save " + person.name;
  return (
    <button
      className={full ? "button secondary" : "icon-button bookmark"}
      onClick={() => toggle(person.id)}
      title={label}
      aria-label={full ? (saved ? "Saved. " + label : "Save profile for " + person.name) : label}
      aria-pressed={saved}
    >
      {full && saved ? (
        <Check />
      ) : (
        <Bookmark size={full ? 18 : 20} fill={saved ? "currentColor" : "none"} />
      )}
      {full && (saved ? "Saved" : "Save profile")}
    </button>
  );
}
