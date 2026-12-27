"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react";
import {
  Building2,
  ChartPie,
  Fingerprint,
  Maximize2,
  Network,
  Pause,
  Rotate3d,
  RotateCcw,
  ShieldCheck,
  UserRound,
  X,
} from "lucide-react";
import { logger } from "@/lib/logger";
import type { Connection, Profile, Section } from "@/lib/profile";
import { ConnectionDetails } from "../network";

import { SceneBoundary } from "./scene-boundary";
import { useWorkspace } from "@/lib/workspace";

const Scene = dynamic(() => import("./scene"), { ssr: false });
const shortcuts = [
  ["Identity", Fingerprint],
  ["Relationships", Network],
  ["Holdings", ChartPie],
  ["Regulatory", ShieldCheck],
] as const;

type Props = { profile: Profile; show: (section: Section) => void };
export type SceneProps = {
  yaw: MotionValue<number>;
  tilt: MotionValue<number>;
  scroll: MotionValue<number>;
  active: boolean;
  reduced: boolean;
  ready: () => void;
  fail: () => void;
};

function Peer({
  node,
  offset,
  yaw,
  select,
}: {
  node: Connection;
  offset: number;
  yaw: MotionValue<number>;
  select: () => void;
}) {
  const position = useTransform(yaw, (value) => offset + (value * Math.PI) / 180);
  const left = useTransform(position, (t) => 50 + Math.cos(t) * 38 + "%");
  const top = useTransform(position, (t) => 48 + Math.sin(t) * 36 + "%");
  const scale = useTransform(position, (t) => 1 + Math.sin(t) * 0.1);
  return (
    <motion.button
      className={"satellite peer " + node.kind}
      style={{ left, top, x: "-50%", y: "-50%", scale }}
      onClick={select}
      title={node.fields.Relationship}
    >
      <span>{node.kind === "company" ? <Building2 /> : <UserRound />}</span>
      {node.title}
    </motion.button>
  );
}

function Stage({ profile, show, expanded, toggle }: Props & { expanded: boolean; toggle: () => void }) {
  const stage = useRef<HTMLDivElement>(null);
  const drag = useRef<{ start: number; yaw: number } | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "fallback">("loading");
  const [rotating, setRotating] = useState(false);
  const [selected, setSelected] = useState<Connection>();
  const reduced = !!useReducedMotion();
  const visible = useInView(stage);
  const initialized = useWorkspace((s) => s.ready);
  const seen = useInView(stage, { once: true });
  const yaw = useMotionValue(0);
  const tilt = useMotionValue(0);
  const { scrollYProgress } = useScroll({ target: stage, offset: ["start start", "end start"] });
  const { Relationships: links } = profile.sections;
  const ready = useCallback(() => setStatus("ready"), []);
  const fail = useCallback(() => {
    setStatus("fallback");
    logger.warn("3D portrait unavailable. Using local illustration.");
  }, []);
  const interactive = expanded || status === "ready";

  useEffect(() => {
    if (!visible || !rotating || reduced) return;
    const rotation = animate(yaw, yaw.get() + 360, {
      duration: 25,
      ease: "linear",
      repeat: Infinity,
    });
    return () => rotation.stop();
  }, [visible, rotating, reduced, yaw]);

  useEffect(() => {
    if (status !== "loading" || !visible) return;
    const timeout = window.setTimeout(fail, 12000);
    return () => window.clearTimeout(timeout);
  }, [status, visible, fail]);

  function turn(degrees: number) {
    setRotating(false);
    animate(yaw, degrees, { duration: reduced ? 0 : 0.45, ease: "easeOut" });
  }

  return (
    <div
      className="portrait-stage"
      data-tone={profile.person.tone}
      onFocus={(event) => {
        if (event.target.matches(":focus-visible") && !event.target.closest(".rotate-action"))
          setRotating(false);
      }}
      ref={stage}
      role="group"
      aria-label={expanded ? "Relationship orbit" : "Illustrative 3D avatar and profile shortcuts"}
      tabIndex={interactive ? 0 : -1}
      onKeyDown={(event) => {
        if (!interactive || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
        event.preventDefault();
        turn(yaw.get() + (event.key === "ArrowRight" ? 45 : -45));
      }}
      onPointerDown={(event) => {
        if (
          !interactive ||
          !event.isPrimary ||
          event.button !== 0 ||
          (event.target as Element).closest("button, .node-detail")
        )
          return;
        setRotating(false);
        yaw.stop();
        drag.current = { start: event.clientX, yaw: yaw.get() };
        event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerMove={(event) => {
        if (drag.current && event.isPrimary) {
          yaw.set(drag.current.yaw + (event.clientX - drag.current.start) * 0.58);
        } else if (!reduced && event.pointerType === "mouse") {
          const box = event.currentTarget.getBoundingClientRect();
          tilt.set((event.clientY - box.top) / box.height - 0.5);
        }
      }}
      onPointerLeave={() => tilt.set(0)}
      onLostPointerCapture={() => {
        drag.current = null;
      }}
    >
      <div className="portrait-art" aria-hidden data-scene={status}>
        {initialized && seen && status !== "fallback" && (
          <SceneBoundary fail={fail}>
            <Scene
              yaw={yaw}
              tilt={tilt}
              scroll={scrollYProgress}
              reduced={reduced}
              active={visible}
              ready={ready}
              fail={fail}
            />
          </SceneBoundary>
        )}
      </div>
      {expanded ? (
        <>
          <div className="peer-orbit" />
          {links.map((node, i) => (
            <Peer
              key={node.id}
              node={node}
              yaw={yaw}
              offset={(i * Math.PI * 2) / links.length}
              select={() => {
                setRotating(false);
                setSelected(node);
              }}
            />
          ))}
        </>
      ) : (
        shortcuts.map(([title, Icon], i) => (
          <motion.button
            key={title}
            className={"satellite shortcut s" + i}
            onClick={() => show(title)}
            whileHover={{ y: -4 }}
            whileTap={{ scale: 0.94 }}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.32, delay: i * 0.06 }}
          >
            <span>
              <Icon />
            </span>
            {title}
          </motion.button>
        ))
      )}
      <div className="portrait-controls">
        {status === "loading" && <span role="status">Loading 3D…</span>}
        {interactive && (
          <>
            <button
              className="rotate-action"
              onClick={() => (reduced ? turn(yaw.get() + 45) : setRotating(!rotating))}
              aria-label={
                rotating
                  ? "Pause rotation"
                  : reduced
                    ? "Rotate 45°"
                    : "Drag to rotate or press to rotate 360°"
              }
              title={rotating ? "Pause rotation" : reduced ? "Rotate 45°" : "Rotate 360°"}
              aria-pressed={rotating}
            >
              {rotating ? <Pause /> : <Rotate3d />}
              {rotating ? "Pause" : reduced ? "Rotate 45°" : "Drag to rotate"}
            </button>
            <button title="Reset rotation" aria-label="Reset rotation" onClick={() => turn(0)}>
              <RotateCcw />
            </button>
          </>
        )}
        {!expanded && (
          <button
            className="expand-orbit"
            onClick={toggle}
            aria-label="Expand relationship network"
            title="Expand relationship network"
          >
            <Maximize2 />
            {!interactive && status === "fallback" && "Relationship network"}
          </button>
        )}
      </div>
      {selected && (
        <ConnectionDetails node={selected} close={() => setSelected(undefined)} onNavigate={toggle} />
      )}
    </div>
  );
}

export function ExpandedNetwork({ profile, close }: { profile: Profile; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const panel = dialog.current;
    panel?.showModal();
    return () => panel?.close();
  }, []);
  return (
    <dialog
      className="portrait-dialog"
      aria-label="Expanded relationship network"
      ref={dialog}
      onClose={(event) => {
        if (event.target === dialog.current && !dialog.current?.open) close();
      }}
    >
      <div className="section-heading">
        <h2>
          {profile.person.name} <span> / Relationships</span>
        </h2>
        <button className="icon-button" aria-label="Close network" onClick={close}>
          <X />
        </button>
      </div>
      <Stage profile={profile} show={close} expanded toggle={close} />
    </dialog>
  );
}

export function Portrait(props: Props) {
  const [expanded, setExpanded] = useState(false);
  return expanded ? (
    <ExpandedNetwork
      profile={props.profile}
      close={() => {
        setExpanded(false);
        requestAnimationFrame(() =>
          document
            .querySelector<HTMLButtonElement>(".portrait-hero .expand-orbit")
            ?.focus({ preventScroll: true }),
        );
      }}
    />
  ) : (
    <Stage {...props} expanded={false} toggle={() => setExpanded(true)} />
  );
}
