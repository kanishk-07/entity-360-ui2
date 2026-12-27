import dynamic from "next/dynamic";
import { useCallback, useRef, useState } from "react";
import { useInView, useReducedMotion } from "motion/react";
import { ArrowLeftRight } from "lucide-react";
import { SceneBoundary } from "./scene-boundary";

const Ring = dynamic(() => import("./ring"), { ssr: false });

export function Equity({ company, value }: { company: string; value: string }) {
  const [other, setOther] = useState(false);
  const [fallback, setFallback] = useState(false);
  const fail = useCallback(() => setFallback(true), []);
  const target = useRef<HTMLButtonElement>(null);
  const active = useInView(target);
  const reduced = !!useReducedMotion();
  const share = Number.parseFloat(value);
  if (!(share > 0 && share < 100)) return null;
  const portion = other ? 100 - share : share;
  return (
    <button
      className="equity"
      ref={target}
      onClick={() => setOther(!other)}
      title="Compare with remaining equity"
      aria-pressed={other}
    >
      {!fallback && (
        <div className="equity-visual" aria-hidden>
          <SceneBoundary fail={fail}>
            <Ring share={share} active={active} other={other} reduced={reduced} fail={fail} />
          </SceneBoundary>
        </div>
      )}
      <strong aria-live="polite">
        {Number(portion.toFixed(2))}% {other ? "remaining" : "owned"} <ArrowLeftRight size={16} />
      </strong>
      {company}
    </button>
  );
}
