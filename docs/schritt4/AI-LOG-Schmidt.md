# AI-LOG Florian Schmidt – Schritt 4

## Eintrag 1

| Feld | Inhalt |
|---|---|
| **Datum** | 2026-12-10 |
| **Tool** | Claude Code (Claude Opus 5.5) in VS Code |
| **Prompt** | Schritt für Schritt Anleitung für Person B: [Aufgabenstellung Schritt 4] |
| **Zweck** | Aufgabe B (ESLint als Qualitäts-Gate) verstehen und in einzelne Arbeitsschritte zerlegen |

**Übernommen**

- Reihenfolge der Umsetzung: `@nuxt/eslint` als Basis-Config, darauf verschärfte Regeln gegen `any` und typische AI-Code-Smells, Pre-Commit-Hook mit husky und lint-staged, GitHub-Actions-Workflow, Nachweis mit einem absichtlich fehlerhaften Commit, Abschnitt „Quality Gate“ im README
- Scripts `lint`, `lint:fix` und `typecheck` in `package.json`

**Korrigiert/Abgelehnt**

- Den Testlauf für den Nachweis habe ich aus der Anleitung herausgenommen und selbst durchgeführt (siehe „Bewusst nicht mit AI erzeugt“)
- Die Branch-Protection für `main` ist eine Repo-Einstellung in GitHub und kein Code. Im Workflow steht deshalb nur als Kommentar, dass `quality-gate` als „required status check“ eingetragen sein muss

**Prüfmethode**

Anleitung mit der Aufgabenstellung abgeglichen: jede Anforderung aus Aufgabe B einem Schritt zugeordnet.

---

## Eintrag 2

| Feld | Inhalt |
|---|---|
| **Datum** | 2026-12-11 |
| **Tool** | Claude Code (Claude Opus 5.5) in VS Code |
| **Prompt** | Gib mir einen Entwurf für einen Git Pre-Commit-Hook der ESLint und tsc --noEmit ausführt und Commits bei Fehlern blockiert |
| **Zweck** | Pre-Commit-Hook, der Commits mit ESLint- oder Typfehlern blockiert |

**Übernommen**

- husky über das `prepare`-Script, `.husky/pre-commit` ruft `npx lint-staged` auf
- `lint-staged.config.js`: ESLint nur auf den gestagten Dateien, mit `--max-warnings=0`, damit auch Warnungen den Commit abbrechen

**Korrigiert/Abgelehnt**

- `tsc --noEmit` aus meinem Prompt nicht übernommen: `tsc` prüft keine `.vue`-Dateien. Stattdessen läuft `nuxt typecheck` (`vue-tsc`, strict), das auch Parameter ohne Typ (implizites `any`) meldet
- Den Typecheck in lint-staged als Funktion ohne Dateiliste eingetragen. lint-staged hängt sonst die gestagten Dateien an den Befehl an. Der Typecheck soll aber einmal über das ganze Projekt laufen
- Ergänzt: CI-Workflow `.github/workflows/lint.yml` mit `npm run lint` und `npm run typecheck`, weil sich der Hook mit `git commit --no-verify` umgehen lässt oder fehlt, wenn jemand `npm install` nicht ausgeführt hat

**Prüfmethode**

Hook mit einem absichtlich fehlerhaften Commit getestet (Eintrag 3, `docs/schritt4/nachweise/pre-commit-block.md`): Der Commit wurde abgebrochen, `git log` zeigte danach keinen neuen Commit.

---

## Eintrag 3

| Feld | Inhalt |
|---|---|
| **Datum** | 2026-12-11 |
| **Tool** | Claude Code (Claude Opus 5.5) in VS Code |
| **Prompt** | Schreib mir ein kurzes fehlerhaftes Code-Snippet mit einigen Fehlern um die Pre-Commit-Hook zu testen |
| **Zweck** | Testdatei für den Nachweis, dass der Hook fehlerhaften Code blockiert |

**Übernommen**

Snippet `app/composables/useSessionStats.ts` (im Nachweis abgedruckt). Es enthält typische Smells aus generiertem Code: `any`, ungenutzte Variable, `console.log`, Magic Numbers, leeren `catch`-Block und einen Parameter ohne Typ. Damit spricht es die Regeln aus `eslint.config.js` und den Typecheck gleichzeitig an.

**Korrigiert/Abgelehnt**

- Die Testdatei nach dem Test wieder gelöscht, sie ist nicht im Repo
- Den Testlauf selbst nicht von der AI ausführen lassen (siehe „Bewusst nicht mit AI erzeugt“)

**Prüfmethode**

Commit selbst ausgeführt: Der Hook meldete 7 ESLint-Fehler und einen Typfehler und brach ab. `git log --oneline -1` zeigte danach weiterhin `6ad980b`. Jeden Fund mit der erwarteten Regel abgeglichen (Tabelle in `pre-commit-block.md`), Screenshot `pre-commit-block.png`.

---

## Eintrag 4

| Feld | Inhalt |
|---|---|
| **Datum** | 2026-12-11 |
| **Tool** | Claude Code (Claude Opus 5.5) in VS Code |
| **Prompt** | Funde beheben |
| **Zweck** | Die Verstöße beheben, die `npm run lint` im bestehenden Code gemeldet hat, damit das Gate über das ganze Repo grün ist und die CI nicht sofort rot wird |

**Übernommen**

- Magic Numbers durch benannte Konstanten ersetzt: `MAX_INITIALS` in `app/pages/speakers/[id].vue`, `DEFAULT_SHIFT_MINUTES` in `server/api/simulate/schedule-change.post.ts`, `MINUTES_PER_HOUR`, `MINUTES_PER_DAY` und `TIME_PART_LENGTH` mit Helfer `padTimePart` in `server/utils/schedule.ts`
- Leeres `.catch(() => {})` in `app/plugins/offline-cache.client.ts`: Der Kommentar steht jetzt im Funktionskörper, damit ist die leere Funktion begründet und erlaubt
- Ungenutzte Variable `props` in `app/components/features/sessions/SessionFilter.vue` entfernt
- `<input … />` in `app/components/base/BaseInput.vue` ohne Self-Closing geschrieben (Vue-Stilregel aus der Nuxt-Basis-Config)

**Korrigiert/Abgelehnt**

- Keine Regel abgeschwächt und kein `eslint-disable` oder `@ts-ignore` eingefügt: Gefixt wird der Code, nicht die Regel
- Zahlen als Wert einer Objekt-Eigenschaft (z. B. `maxEntries: 50`) bleiben stehen, dort beschreibt der Schlüssel den Wert bereits

**Prüfmethode**

`npm run lint` und `npm run typecheck` laufen ohne Fund durch. Diff durchgesehen: Es ändern sich nur Namen und Kommentare, die Logik bleibt gleich (z. B. rechnet `shiftTime` mit denselben Werten wie vorher).

---

## Bewusst nicht mit AI erzeugt

- **Stelle:** Durchführung des Block-Tests und Screenshot `docs/schritt4/nachweise/pre-commit-block.png`
- **Begründung:** Der Nachweis soll zeigen, dass das Gate bei mir lokal greift. Einen Testlauf, den die AI selbst ausführt und selbst protokolliert, hätte ich nur ungeprüft übernehmen können.
