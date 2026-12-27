import pino from "pino";

const clock = new Intl.DateTimeFormat("sv-SE", {
  dateStyle: "short",
  timeStyle: "medium",
  timeZone: "Asia/Kolkata",
});
const formatters = { level: (level: string) => ({ level: level.toUpperCase() }) };

// One logger per runtime. Pino's server serializer expects a JSON fragment.
export const logger = pino({
  level: process.env.NODE_ENV === "development" ? "debug" : "info",
  base: { service: "entity-360" },
  formatters,
  browser: { asObject: true, formatters },
  timestamp: () => {
    const time = clock.format(new Date()) + " IST";
    return typeof window === "undefined" ? ',"time":"' + time + '"' : time;
  },
  redact: ["password", "token", "authorization", "url", "headers", "payload"],
});
