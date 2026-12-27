// Coordinates match the 760 × 520 projection of the Natural Earth land dots.
const routes = [
  "M396 287 Q282 41 279 145",
  "M396 287 Q476 218 501 337",
  "M396 287 Q489 110 505 191",
  "M396 287 Q311 243 271 344",
  "M323 149 Q411 73 453 149",
  "M501 337 Q560 139 548 181",
];

export function Globe() {
  return (
    <div className="globe" aria-hidden>
      <svg viewBox="0 0 760 520" fill="none">
        {routes.map((d, i) => (
          <path
            key={d}
            d={d}
            pathLength="100"
            strokeLinecap="round"
            style={{ animationDelay: -i * 0.8 + "s" }}
          />
        ))}
        <circle cx="396" cy="287" r="8" />
      </svg>
    </div>
  );
}
