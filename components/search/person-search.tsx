"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Search, X } from "lucide-react";
import { searchPeople } from "@/lib/directory";
import { Avatar } from "@/components/person";

export function PersonSearch() {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const matches = searchPeople(query);
  const selected = matches[active];

  useLayoutEffect(() => {
    if (!open) return;
    if (active < 0) list.current?.scrollTo(0, 0);
    else list.current?.children[active]?.scrollIntoView({ block: "nearest" });
  }, [open, active]);

  useEffect(() => {
    function focusSearch(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        input.current?.select();
        input.current?.focus();
      }
    }
    document.addEventListener("keydown", focusSearch);
    return () => document.removeEventListener("keydown", focusSearch);
  }, []);

  function select(id: string) {
    setOpen(false);
    setActive(-1);
    router.push("/profile/" + id);
  }

  function move(step: number) {
    setOpen(true);
    if (!matches.length) return;
    const next =
      active < 0 && step < 0 ? matches.length - 1 : (active + step + matches.length) % matches.length;
    setActive(next);
  }

  return (
    <form
      className="person-search"
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
        if (open && selected) return select(selected.id);
        if (matches.length === 1) return select(matches[0].id);
        input.current?.focus();
        setOpen(true);
        if (query.trim() && matches.length) setActive(0);
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setOpen(false);
          setActive(-1);
        }
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          setOpen(false);
          setActive(-1);
        }
      }}
    >
      <Search size={22} />
      <input
        ref={input}
        type="text"
        role="combobox"
        aria-expanded={open}
        aria-autocomplete="list"
        aria-controls="people"
        aria-label="Search by person name"
        maxLength={100}
        aria-activedescendant={open ? selected?.id : undefined}
        autoComplete="off"
        value={query}
        placeholder="Enter full or partial name"
        onFocus={() => {
          if (query) setOpen(true);
        }}
        onClick={() => {
          if (query) setOpen(true);
        }}
        onChange={(e) => {
          setQuery(e.target.value);
          setOpen(true);
          setActive(-1);
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            move(e.key === "ArrowDown" ? 1 : -1);
          }
        }}
      />
      {query ? (
        <button
          type="button"
          className="icon-button"
          aria-label="Clear search"
          onClick={() => {
            setQuery("");
            setActive(-1);
            input.current?.focus();
            setOpen(false);
          }}
        >
          <X size={18} />
        </button>
      ) : (
        <kbd>⌘ K</kbd>
      )}
      <button className="button" type="submit" aria-label="Search">
        <span>Search</span>
        <ArrowRight />
      </button>
      <div className="popover suggestions" hidden={!open}>
        <ul role="listbox" id="people" aria-label="Matching people" ref={list}>
          {matches.map((person, index) => (
            <li
              role="option"
              id={person.id}
              key={person.id}
              aria-selected={active === index}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => select(person.id)}
            >
              <Avatar person={person} />
              <div>
                {person.name}
                <small>
                  {person.id} · {person.city}, {person.state}
                </small>
              </div>
              <ArrowRight size={17} />
            </li>
          ))}
        </ul>
        {!matches.length && <p role="status">No profiles found. Try part of a first or last name.</p>}
      </div>
    </form>
  );
}
