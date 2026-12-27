"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowRight, Building2, Maximize2, Pause, Rotate3d, UserRound, X } from "lucide-react";
import type { Connection, Profile } from "@/lib/profile";
import { Avatar } from "@/components/person";
import { FieldsList } from "./records";

export function ConnectionDetails({
  node,
  close,
  onNavigate,
}: {
  node: Connection;
  close: () => void;
  onNavigate?: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);
  return (
    <dialog
      aria-label={node.title}
      className="node-detail panel"
      ref={dialog}
      onClose={(event) => {
        if (!event.currentTarget.open) close();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) dialog.current?.close();
      }}
    >
      <div>
        <div className="section-heading">
          <h2>{node.title}</h2>
          <button
            className="icon-button"
            aria-label="Close connection"
            onClick={() => dialog.current?.close()}
          >
            <X size={19} />
          </button>
        </div>
        <FieldsList fields={node.fields} />
        {node.kind === "person" && (
          <Link
            className="button"
            href={"/profile/" + node.id}
            onNavigate={() => {
              dialog.current?.close();
              onNavigate?.();
            }}
          >
            Open profile
            <ArrowRight />
          </Link>
        )}
      </div>
    </dialog>
  );
}

type Props = { profile: Profile; expanded?: boolean; close?: () => void };

export function Network({ profile, expanded, close }: Props) {
  const {
    person,
    sections: { Relationships: connections },
  } = profile;
  const [rotating, setRotating] = useState(false);
  const [enlarged, setEnlarged] = useState(false);
  const [selected, setSelected] = useState<Connection>();
  const chart = useRef<HTMLDivElement>(null);
  const rotation = useRef(0);
  const drag = useRef<{ start: number; angle: number } | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  // Cached routes may be hidden instead of unmounted. Native dialogs remain
  // in the top layer unless closed when the route loses visibility.
  useLayoutEffect(() => {
    const overlay = dialog.current;
    return () => {
      overlay?.close();
      setRotating(false);
      setSelected(undefined);
      setEnlarged(false);
    };
  }, []);

  // Both the SVG spokes and the upright HTML labels share the same angle.
  // Update the diagram directly so a frame never re-renders the dashboard.
  function turn(angle: number) {
    rotation.current = angle % 360;
    chart.current?.style.setProperty("--turn", rotation.current + "deg");
  }

  useEffect(() => {
    if (!rotating) return;
    let frame: number;
    let last = performance.now();
    function animate(now: number) {
      turn(rotation.current + Math.min(60, now - last) * 0.018);
      last = now;
      frame = requestAnimationFrame(animate);
    }
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [rotating]);

  function toggleRotation() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      turn(rotation.current + 45);
    } else {
      setRotating(!rotating);
    }
  }

  return (
    <section className="network panel">
      <div className="section-heading">
        <h2>Relationship network</h2>
        <div className="network-actions">
          <button
            className="text-action"
            onClick={toggleRotation}
            aria-pressed={rotating}
            aria-label={rotating ? "Pause rotation" : "Rotate 360°"}
          >
            {rotating ? <Pause size={18} /> : <Rotate3d size={18} />}
            {rotating ? (
              "Pause"
            ) : (
              <span>
                <span className="rotate-word">Rotate </span>360°
              </span>
            )}
          </button>
          {expanded ? (
            <button className="icon-button" aria-label="Close network" onClick={close}>
              <X size={19} />
            </button>
          ) : (
            <button
              className="icon-button"
              aria-label="Expand network"
              onClick={() => {
                setRotating(false);
                setEnlarged(true);
                dialog.current?.showModal();
              }}
            >
              <Maximize2 size={18} />
            </button>
          )}
        </div>
      </div>
      <div
        className="diagram"
        ref={chart}
        role="group"
        tabIndex={0}
        aria-label={"Connections of " + person.name + ". Drag or use the arrow keys to rotate."}
        onKeyDown={(e) => {
          if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
          e.preventDefault();
          setRotating(false);
          turn(rotation.current + (e.key === "ArrowRight" ? 45 : -45));
        }}
        onPointerDown={(event) => {
          if ((event.target as HTMLElement).closest("button") || !event.isPrimary || event.button !== 0)
            return;
          setRotating(false);
          drag.current = { start: event.clientX, angle: rotation.current };
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={(event) => {
          if (drag.current && event.isPrimary)
            turn(drag.current.angle + (event.clientX - drag.current.start) * 0.6);
        }}
        onLostPointerCapture={() => {
          drag.current = null;
        }}
      >
        <svg className="spokes" viewBox="-100 -100 200 200" preserveAspectRatio="none" aria-hidden>
          <g>
            {connections.map((node, i) => (
              <line
                key={node.id}
                x1="0"
                y1="0"
                x2="100"
                y2="0"
                vectorEffect="non-scaling-stroke"
                transform={`rotate(${(360 * i) / connections.length})`}
              />
            ))}
          </g>
        </svg>
        <Avatar person={person} />
        {connections.map((node, i) => (
          <button
            key={node.id}
            className={"node " + node.kind}
            style={{ "--offset": (360 * i) / connections.length + "deg" } as CSSProperties}
            onClick={() => {
              setRotating(false);
              setSelected(node);
            }}
            title={node.fields.Relationship}
          >
            {node.kind === "company" ? <Building2 size={20} /> : <UserRound size={20} />}
            <span>{node.title}</span>
          </button>
        ))}
      </div>
      {selected && (
        <ConnectionDetails node={selected} close={() => setSelected(undefined)} onNavigate={close} />
      )}
      {!expanded && (
        <dialog
          className="expanded"
          ref={dialog}
          aria-label="Expanded relationship network"
          onClose={(event) => {
            // A nested connection dialog's close event also reaches React here.
            if (event.target === event.currentTarget) setEnlarged(false);
          }}
        >
          {enlarged && <Network profile={profile} expanded close={() => dialog.current?.close()} />}
        </dialog>
      )}
    </section>
  );
}
