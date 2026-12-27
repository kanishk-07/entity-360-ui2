<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Project Purpose

This project `Entiyy-360` at Securities and Exchange Board of India (SEBI) is a frontend for searching and displaying **people details** on a UI.

The frontend stack uses:
- **Next.js/React.js** for frontend
- **Zustand** for frontend store

The backend system collects people-related information from multiple external databases, consolidates it into a central PostgreSQL database, and serves that data to the UI through FastAPI APIs.

---

## Business Context

SEBI requires details of individuals in lots of day-to-day tasks, such as surveillance, investigation, case management and sometimes just to see quick overview of a person visiting a senior official for a meeting/grievance.

The UI will:

- provide an **autocomplete search box by person name**
- support **partial match search**
- open a detailed profile page for a selected person
- Route: `/profile/{id}`

## Functional Requirements

### 1. Person Search
- Users will have a home page with a auto-complate search bar.
- Users search by **name**
- Search should support **partial match**
- Search should support **autocomplete-like behavior**
- Later autocomplete will be supported with elasticsearch for faster search.

### 2. Person Profile
- Users can open a detailed profile page
- Profile page should be structured like:
  - `/profile/{id}`
- Profile should return **all available stored details** for that person

## Data Understanding
To know what data we have stored go through database schema root/rough/surv_schema.sql

## Surveillance dashboard brief

- Design a modern, intuitive Entity 360 surveillance dashboard with a cohesive theme, day and night modes, and purposeful animation. Use cards where they help organize related details.
- Populate the UI with fictional mock data based on `rough/surv_schema.sql`. The future backend will supply records via FastAPI and relationships from Neo4j.
- Support people without a photograph. The current schema has no photo field, but a later API may provide one.
- The user selected a dedicated search home with recent profiles. Selecting a person opens the dashboard at `/profile/{id}`.
- The 360° interaction is a rotatable relationship network centered on the person. Use an animated globe on the search screen and respect reduced-motion preferences.

### Mock implementation

- `lib/directory.ts` contains searchable summaries. `lib/profile.ts` assembles the server-side mock read model for identity, relationships, control and holdings, regulatory records, timeline and sources. IDs in links are public `person_id` values. Scores and risk labels are sample fields, with no scoring model or official thresholds.
- `lib/workspace.ts` uses Zustand for recent visits and bookmarks. The demo stores only IDs, visit times, the theme and the profile view preference locally. History and saved profiles have dedicated routes at `/history` and `/saved`. The CSV report uses the same masked fields as the dashboard.
- All eight mock profiles are prerendered. When replacing fixtures with real records, move lookup and access checks to the authenticated server boundary and revisit caching, export permissions and client storage before connecting live data. Never ship the live directory as a client bundle.
- `public/network-globe.webp` uses Natural Earth land geometry from the installed three-globe examples. The globe is decorative. The interactive graph uses SVG spokes and keyboard-accessible HTML nodes. Reduced motion uses discrete rotation steps.
- The UI uses the Geist font bundled with this Next.js version. Verify the local font path when upgrading Next.js. The Pino singleton is in `lib/logger.ts`.
- The profile opens in Immersive 3D by default. The view switch stores `entity360-view` with Zustand and localStorage. Dashboard keeps the original SVG network. Both presentations share the selected section, profile records, bookmarks, clipboard and export actions on `/profile/[id]`.
- The immersive components live in `components/profile/immersive/` with styles in `app/profile/immersive.css`. Motion uses the system reduced-motion preference. Next.js transpiles Three.js. Keep the Fiber canvases browser-only, dynamically imported and rendered on demand. The portrait uses Drei to load a local GLB, with an illustration for devices without WebGL. The holdings ring uses the ownership percentage and displays the remaining share on request.
- The shared point-cloud avatar is illustrative. Its tint follows the existing profile color. The city gallery shows the selected person's city and linked people's cities, not evidence of travel. Photo credits and model provenance are in `public/profile/CREDITS.md`. The profile mock has no personal photos.
- Run `pnpm test`, `pnpm lint`, `pnpm exec tsc --noEmit` and `pnpm build` for regression checks.

## Coding Instructions for the Agent

### 1. Always use best design practices
- Follow clean architecture and separation of concerns where practical
- Keep API, service, repository, and pipeline logic properly separated
- Avoid tight coupling
- Prefer reusable, modular code
- See package.json for seeing installed libraries.
- You can add more libraries if needed but do not add many unnecessary ones.

### 2. Write production-grade code
- Code must be clean, maintainable, testable, and robust
- Handle errors properly
- Use clear naming
- Add logging where needed
- Validate inputs carefully
- Avoid hacks and temporary shortcuts unless explicitly requested

### 3. Logging is mandatory for debugging
- **Use `pino` for ALL logging
- Use singleton design pattern for a logger.
- I want logs to have timespanp in IST, full logs in good format and log level.
- DEBUG, INFO, WARN, ERROR all should be there. 
- Never log credentials, tokens, passwords, or full sensitive payloads (mask URLs/tokens where relevant).

### 4. Ask when in doubt
- If any requirement is ambiguous, stop and ask
- **Ask a question whenever in doubt or clarity is needed — before writing code, not after.** Do not proceed on an assumption the user did not confirm; a short clarifying question is always preferred over a wrong implementation.
- Do not make risky assumptions in critical logic

### 5. Look for `root\rough\surv_schema.sql` for database knowledge
- Always inspect `root\rough\surv_schema.sql` before writing DB models, queries, migrations, or ETL logic
- Use actual schema definitions, not assumptions

### 6. Always read `AGENTS.md` for context
- Before making changes, read this file
- Use it as project context and instruction memory
- Keep track of project goals, assumptions, and decisions here

### 7. Keep updating `AGENTS.md`
- After important updates, itructions, architectural changes, assumptions, or decisions, update this file
- The goal is to preserve project context for future sessions and coding iterations
- Add progress notes when useful
