# Purrfect Conference

Purrfect Conference is a Nuxt 4 prototype for a fictional frontend conference.
It showcases a branded conference landing page, a structured data model for sessions and speakers,
and a foundation for a personal conference planner.

> "A purrfect plan for your conference"

## Features

- Landing page with conference branding and a session count summary
- Searchable and filterable program page
- Session detail pages and speaker profiles
- Personal program ("Mein Programm") persisted in `localStorage`
- Rendering strategy per route (SSG, ISR, CSR)
- Central conference data layer
- Shared layout with header and footer
- Design-token based styling and global app theming

## Technologies

- Nuxt 4
- Vue 3
- TypeScript
- CSS design tokens
- JSON-based conference data
- Nitro server routes as a simulated backend
- localStorage for saving the personal conference program
- ESLint (`@nuxt/eslint`), `vue-tsc`, husky and lint-staged as a quality gate

## Requirements

Before starting, make sure you have installed:

- Node.js (version 22.21 or newer, as required by Nuxt 4)
- npm
- Git (optional, for cloning the repository)

## Setup

**1. Clone or download the repository**

Open the project folder in VS Code.

**2. Open a terminal in the project folder**

Make sure the terminal is located in the repository root (the folder containing `package.json`).

**3. Install dependencies**

```bash
npm install
```

**4. Start the development server**

```bash
npm run dev
```

**5. Open the application**

```text
http://localhost:3000
```

## Build

To create a production build:

```bash
npm run build
```

To start the production server locally:

```bash
npm run preview
```

The app is then available at `http://localhost:3000`. Alternatively, the server can be started directly with `node .output/server/index.mjs`.

> Do not use `npm run generate` for this project. It renders every page as a static file, so the session pages and the program page would lose their ISR behaviour and the API routes would not be available.

## Quality Gate

ESLint and a strict type check act as a quality gate for hand-written and AI-generated code alike. A lint error, a lint warning or a type error blocks the commit.

| Command | Purpose |
|---|---|
| `npm run lint` | ESLint over the whole repository, fails on any warning (`--max-warnings=0`) |
| `npm run lint:fix` | Applies ESLint's automatic fixes |
| `npm run typecheck` | `nuxt typecheck` (`vue-tsc`, strict mode), also reports parameters without a type (implicit `any`) |

The gate blocks in two places:

1. **Pre-commit hook:** `npm install` sets up husky through the `prepare` script. On every `git commit`, `.husky/pre-commit` runs lint-staged (`lint-staged.config.js`): ESLint on the staged files plus the type check. If either fails, git aborts the commit.
2. **CI:** `.github/workflows/lint.yml` runs `npm ci`, `npm run lint` and `npm run typecheck` on every push to `main` and on every pull request. It also catches commits made with `git commit --no-verify`.

Rules added on top of the Nuxt defaults in `eslint.config.js`:

| Rule | Catches |
|---|---|
| `@typescript-eslint/no-explicit-any` | `any`, which switches off type checking |
| `@typescript-eslint/ban-ts-comment` | `@ts-ignore`; `@ts-expect-error` is allowed only with a description |
| `@typescript-eslint/no-unused-vars` | Leftover variables, parameters, imports and caught errors |
| `@typescript-eslint/no-magic-numbers` | Unnamed numbers; `-1`, `0`, `1` and object property values are allowed |
| `@typescript-eslint/no-empty-function`, `no-empty` | Empty functions and blocks that silently swallow errors, unless a comment explains them |
| `no-console`, `no-debugger` | Debug output (`console.warn` and `console.error` stay allowed) |
| `no-warning-comments` | Placeholders such as `TODO` or `FIXME` |
| `eqeqeq` | `==` and `!=` |

Evidence (screenshot) of a deliberately faulty commit that the hook blocked is in `docs/schritt4/nachweise/pre-commit-block.md`. A ruleset on `main` makes `quality-gate` a required check, so a pull request with lint errors cannot be merged. The red check, the blocked merge and the green check after the fix are in `docs/schritt4/nachweise/ci-block.md`.

## Progressive Web App

The app uses `@vite-pwa/nuxt` to provide its web app manifest and register a service worker. It precaches the home and `/my-program` HTML, built JavaScript and CSS, and local icons. Google Fonts use Cache First after they have been loaded online.

Session and speaker data use Cache First runtime rules (`runtimeCaching` in `nuxt.config.ts`, decision in `docs/schritt3/02-offline-strategie-konzept.md`):

| Rule | Requests | Cache |
|---|---|---|
| S1 | `/api/sessions`, `/api/sessions/:id` | `sessions-api-<build>` |
| S2 | `/program`, `/sessions/:id` and their `_payload.json` | `session-pages-<build>` |
| S3 | `/speakers/:id` and their `_payload.json` | `speaker-pages-<build>` |

`app/plugins/offline-cache.client.ts` loads `/api/sessions` and `/program` once the service worker controls the page, so both work offline after the first online visit. It also deletes runtime caches from earlier builds.

Build and preview the production app from the project root:

```bash
npm run build
npm run preview
```

Open `http://localhost:3000` in Chrome. In DevTools:

1. Open **Application > Manifest** to check the app name, standalone display, colors, start URL, and both icon sizes.
2. Open **Application > Service Workers** to confirm that `/sw.js` is registered and activated. Under **Cache Storage**, check that the Workbox precache contains `/`, `/my-program`, app scripts, styles, and icons.
3. Check that Chrome offers **Install app** in the address bar or under the browser's **Save and share** menu. The page must be served from `localhost` or a secure HTTPS origin.
4. Visit the home page while online so the worker activates. In **Network**, select **Offline**, then reload `/`, `/program` and `/my-program`. All three should render, including the sessions saved in My Program. Session and speaker detail pages work offline once they have been opened online.

## Rendering Strategy

Each part of the app uses its own rendering strategy. The reasoning is documented in `docs/schritt2/01-rendering-strategie-adr.md`.

| Route | Strategy | Configuration in `nuxt.config.ts` |
|---|---|---|
| `/speakers/:id` | SSG | `nitro.prerender.routes` |
| `/sessions/:id` | ISR (regenerated after 60 s) | `routeRules: { swr: 60 }` |
| `/program` | ISR + client-side filtering | `routeRules: { swr: 60 }` |
| `/my-program` | CSR (prerendered shell for offline use) | `routeRules: { ssr: false }` and `nitro.prerender.routes` |

Nuxt's `isr` option only takes effect on platforms like Vercel or Netlify. On the Node server, `swr` provides the same behaviour.

Session data is served at runtime by Nitro server routes in `server/`, which act as a simulated backend:

- `GET /api/sessions` – all sessions
- `GET /api/sessions/:id` – a single session
- `POST /api/simulate/schedule-change` – moves a session's start and end time

## Simulating a Schedule Change (ISR)

ISR can be observed reliably with the production server only. In dev mode, the page cache is stored in `.nuxt/cache` and survives restarts, while the simulated schedule is reset on every restart.

The service worker answers session pages from its Cache First cache and never asks the server again, so a browser tab keeps showing the cached time. For this demo, enable **Bypass for network** under **Application > Service Workers** in DevTools, or request the page with `curl`/`Invoke-WebRequest`, which bypasses the service worker.

1. Build and start the production server: `npm run build`, then `npm run preview`
2. Open `http://localhost:3000/sessions/s01` once, so the page gets cached
3. Move session `s01` by 30 minutes in a second terminal:

   PowerShell:

   ```powershell
   Invoke-RestMethod -Method Post -Uri http://localhost:3000/api/simulate/schedule-change -ContentType 'application/json' -Body '{"id":"s01","minutes":30}'
   ```

   bash:

   ```bash
   curl -X POST http://localhost:3000/api/simulate/schedule-change -H "Content-Type: application/json" -d '{"id":"s01","minutes":30}'
   ```

4. Reload the page: it still shows the old time, because it is served from the cache
5. Wait 60 seconds and reload twice: the first reload triggers the regeneration, the second one shows the new time

`/program` behaves the same way. The response headers of both pages contain `cache-control: s-maxage=60, stale-while-revalidate`. Simulated changes are kept in memory and reset when the server restarts.

## Project Structure

- `app/` – Nuxt application code
  - `assets/styles/` – Global styles and token imports
  - `components/` – Reusable base, feature, and layout components
  - `composables/` – `useConferenceData`, `useSessionFilter`, `useMyProgram`
  - `data/conference-data.json` – Conference sessions, tracks, rooms, and speaker data
  - `layouts/default.vue` – Shared app shell
  - `pages/` – File-based routes such as `index.vue`, `program.vue`, `my-program.vue`, `sessions/[id].vue`, and `speakers/[id].vue`
- `server/` – Nitro server routes
  - `api/` – Session API and schedule-change simulation
  - `utils/schedule.ts` – In-memory schedule used as a simulated backend
- `public/` – Static assets
- `tokens/tokens.css` – Shared design tokens
- `docs/schritt1/` – Architecture and planning notes
- `docs/schritt2/` – Rendering strategy ADR and AI logs
- `docs/schritt3/` – PWA setup, offline strategy, verification and AI logs
- `docs/schritt4/` – AI logs and quality gate evidence
- `nuxt.config.ts` – Nuxt configuration
- `eslint.config.js`, `lint-staged.config.js`, `.husky/`, `.github/workflows/lint.yml` – Quality gate

## Project Status

The app includes the Nuxt shell, conference data loading, a filterable program view,
and a personal conference planner that stores session selections in `localStorage`.

Current implemented features:
- searchable and filterable program page (track, day, level)
- session cards with track, time, room, speaker, and abstract details
- session detail pages and speaker profiles
- add/remove session actions for a personal program
- persisted personal selections in the browser
- rendering strategy per route with a simulated schedule change for ISR

The app remains intentionally lightweight and easy to extend for future enhancements such as more advanced planning interactions.

## AI-Reflexion

Einzelantworten je ca. 80–150 Wörter, danach eine gemeinsame Schlussbemerkung. Die AI-LOGs liegen in `docs/schritt4/`.

### Horvath (Person 1, Erweiterung A)

**i. Was hat mich beim AI-Einsatz in diesem Schritt am meisten überrascht, und warum?**

Mich hat überrascht, dass ChatGPT(Tsitsi) beim Durchsehen der Session-Karten auf ein Problem aufmerksam gemacht hat, das mir auf der Seite bisher kaum aufgefallen ist. Wenn ich eine Karte sehe, ist für mich klar, zu welcher Session der Button gehört. Im zugänglichen Namen stand vorher aber nur "Zu meinem Programm hinzufügen".. Dieser Name war bei vielen Buttons gleich. Mit dem Sessiontitel im aria-label kann man den Button eindeutig einer Session zuordnen. In den Chrome DevTools konnte ich sehen, dass der Browser den vollständigen Namen in beiden Zuständen erkennt. Dafür hat eine kleine Änderung an einer einzigen Komponente gereicht.  

**ii. An welcher Stelle habe ich einen AI-Vorschlag bewusst abgelehnt oder stark verändert, und was war der Auslöser?**

Der erste Vorschlag von Tsitsi war, die Tastaturbedienung der Session-Karten zu verbessern. Beim Durchsehen der Komponente zeigte sich, dass im Code bereits native Buttons verwendet werden. Diese lassen sich mit der Tastatur erreichen und auslösen. Deshalb habe ich die ursprüngliche Idee eingegrenzt und mich auf die zugänglichen Namen konzentriert. In SessionCard.vue habe ich den Sessiontitel zum jeweiligen Buttonnamen ergänzt. Dabei war mir wichtig, beide Zustände zu berücksichtigen. Nach dem Hinzufügen soll im Namen "Entfernen" stehen und der Titel derselben Session weiterhin enthalten sein. Genau diesen Wechsel habe ich anschließend im Browser geprüft.

**iii. Wo würde ich AI künftig bewusst nicht einsetzen, und warum nicht?**

Den abschließenden Tastaturtest würde ich auch künftig selbst machen. Ich möchte direkt im Browser sehen, ob ich den Button mit Tab erreiche, ob der Fokus sichtbar bleibt und ob ich die Session mit Enter hinzufügen und wieder entfernen kann. Bei diesem Projekt habe ich danach in den DevTools den zugänglichen Namen für beide Zustände geprüft und selbst Screenshots gemacht. Tsitsi konnte mir dabei helfen, die Anzeige in den Screenshots einzuordnen. Für meinen Nachweis war die eigene Beobachtung entscheidend. Auch wenn Lint und Typecheck erfolgreich sind, brauche ich den Test im Browser, um das Verhalten des Buttons mit der Tastatur zu prüfen.  

### Florian Schmidt (Person 2, Linter-Gate)

**i. Was hat mich beim AI-Einsatz in diesem Schritt am meisten überrascht, und warum?**

Positiv überrascht hat mich gleich zweierlei: Erstens hat die AI meinen eigenen Prompt direkt korrigiert und von sich aus vorgeschlagen, tsc --noEmit aus der Aufgabenstellung durch nuxt typecheck (vue-tsc) zu ersetzen, weil reines tsc unsere .vue-Dateien gar nicht prüft. Zweitens hat sie bestehende Linter-Funde nur anhand eines Screenshots der Terminal-Ausgabe und dem knappen Prompt „Funde beheben“ extrem treffsicher gelöst, Magic Numbers in schedule.ts oder speakers/[id].vue wurden sinnvoll benannt (MINUTES_PER_DAY, MAX_INITIALS) und leere .catch()-Blöcke passend kommentiert, ohne die Logik zu verändern. Auch das Test-Snippet (useSessionStats.ts) hat auf Anhieb alle Regeln ausgelöst.

**ii. An welcher Stelle habe ich einen AI-Vorschlag bewusst abgelehnt oder stark verändert, und was war der Auslöser?**

Stark angepasst und ergänzt habe ich den Entwurf für den Pre-Commit-Hook in lint-staged.config.js, die Absicherung über CI sowie den Umgang mit den Linter-Funden. Der Auslöser waren unsere Nuxt- und Repo-Spezifika: Da lint-staged automatisch alle gestagten Dateinamen an jeden Befehl anhängt, hätte das bei nuxt typecheck über das gesamte Projekt zu Fehlern geführt, deshalb läuft er dort als parameterlose Funktion (() => 'nuxt typecheck'). Zudem habe ich den GitHub-Actions-Workflow (lint.yml inkl. npm@11-Fix für das Lockfile) ergänzt, weil sich lokale Hooks mit --no-verify umgehen lassen. Beim Beheben der Funde habe ich außerdem bewusst abgelehnt, Regeln über eslint-disable zu umgehen, stattdessen wurde der Code angepasst, während sprechende Objekt-Werte wie maxEntries: 50 in nuxt.config.ts erlaubt blieben.

**iii. Wo würde ich AI künftig bewusst nicht einsetzen, und warum nicht?**

Künftig würde ich AI bewusst nicht für die eigentliche Durchführung und Dokumentation von Tests und Nachweisen einsetzen, so wie hier beim Testen des Pre-Commit-Hooks (pre-commit-block.png). Wenn die AI sowohl den fehlerhaften Testcode (useSessionStats.ts) schreibt als auch selbst den Git-Commit ausführt und das Ergebnis protokolliert, prüft sie sich praktisch nur selbst. Gerade bei einem Qualitäts-Gate will ich sicher sein, dass die Regeln auf meinem eigenen Setup wirklich greifen und nicht nur auf dem Papier funktionieren. Genauso verzichte ich bei Linter-Fehlern bewusst darauf, die AI Regeln mit eslint-disable oder @ts-ignore abschalten zu lassen, ob der Code angepasst werden muss oder eine Ausnahme sinnvoll ist, entscheide ich lieber selbst.

### Gemeinsame Schlussbemerkung

Wir sind uns einig, dass uns KI bei konkreten Codevorschlägen hilft und wir die Ergebnisse selbst prüfen wollen. 
Bei Fanni war dafür der Tastaturtest im Browser entscheidend, und bei Florian der absichtlich fehlerhafte Commit, den das Linter-Gate blockiert hat. In beiden Fällen hat der eigene Test gezeigt, ob die Änderung in unserem Projekt wie erwartet funktioniert.