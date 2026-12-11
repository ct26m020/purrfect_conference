# Nachweis: CI blockiert das Mergen bei Lint-Fehlern

Schritt 4, Aufgabe B. Datum: 2026-12-11. Pull Request #1 `schritt4-lint-gate` → `main`, Workflow `.github/workflows/lint.yml`, Job `quality-gate`.

Der Pre-Commit-Hook prüft nur die gestagten Dateien. Die CI prüft bei jedem Pull Request das ganze Repo. Commit `6ad980b` hat den Hook passiert, weil die gestagten Dateien sauber waren. Die CI fand trotzdem die Altlasten im restlichen Code.

## Ablauf

| Commit | Inhalt | Check `quality-gate` |
|---|---|---|
| `6ad980b` | Gate eingerichtet (ESLint, Hook, Workflow) | rot, aber schon bei `npm ci`: Node 22 bringt npm 10 mit, das Lockfile pflegen wir mit npm 11 |
| `ed4d4b1` | Workflow installiert npm 11 vor `npm ci` | rot bei `npm run lint`: 13 Probleme (12 Fehler, 1 Warnung), Exit-Code 1 |
| | Ruleset für `main` angelegt | Check als *Required* markiert, „Merge pull request“ gesperrt |
| `839851d` | Lint-Funde behoben | grün, Mergen möglich |

Ruleset für `main` (Settings → Rules → Rulesets):
- Enforcement status: Active
- Bypass list: leer, also auch für Admins keine Ausnahme
- Ziel: Default-Branch `main`
- Require a pull request before merging
- Require status checks to pass: `quality-gate`
- Restrict deletions, Block force pushes

## 1. CI scheitert an `npm run lint` (`ed4d4b1`)

![CI-Log: npm run lint meldet 13 Probleme und endet mit Exit-Code 1](ci-lint-rot.png)

## 2. Ruleset sperrt den Merge

![Pull Request mit fehlgeschlagenem Required-Check und gesperrtem Merge-Button](ci-merge-blockiert.png)

## 3. Nach der Korrektur grün (`839851d`)

![Pull Request mit erfolgreichem Required-Check und aktivem Merge-Button](ci-gruen.png)
