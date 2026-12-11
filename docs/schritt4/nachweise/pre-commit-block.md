# Nachweis: Pre-Commit-Hook blockt einen absichtlich fehlerhaften Commit

Schritt 4, Aufgabe B. Datum: 2026-12-11. Durchgeführt von Florian Schmidt auf dem Branch `schritt4-lint-gate` (HEAD vorher `6ad980b`).
Umgebung: Windows 11, husky 9.1.7, lint-staged 17.7.0, ESLint 10.16.0, vue-tsc 3.4.1.

## Ablauf

1. Absichtlich fehlerhafte Datei `app/composables/useSessionStats.ts` angelegt und gestaged
2. `git commit -m "Test: absichtlich fehlerhafter Commit"` ausgeführt
3. Der Hook meldet 7 ESLint-Fehler und einen Typfehler und bricht den Commit ab
4. `git log --oneline -1` zeigt danach weiterhin `6ad980b`, es ist also kein Commit entstanden
5. Testdatei wieder gelöscht, sie ist nicht im Repo

## Testdatei

Enthält typische Smells aus generiertem Code: `any`, ungenutzte Variable, Debug-Ausgabe, Magic Numbers, leerer `catch`-Block und ein Parameter ohne Typ.

```ts
// Absichtlich fehlerhaft: Test, ob der Pre-Commit-Hook blockt
export function useSessionStats(sessions: any) {
  const unusedLabel = 'debug'
  console.log('sessions', sessions)
  try {
    return sessions.length * 45
  } catch (error) {}
}

export function formatDuration(minutes) {
  return minutes / 60
}
```

## Ausgabe des Hooks

![Pre-Commit-Hook meldet 7 ESLint-Fehler und einen Typfehler](pre-commit-block.png)

| Zeile | Regel | Fund |
|---|---|---|
| 2 | `@typescript-eslint/no-explicit-any` | `sessions: any` |
| 3 | `@typescript-eslint/no-unused-vars` | `unusedLabel` wird nie benutzt |
| 4 | `no-console` | `console.log` |
| 6 | `@typescript-eslint/no-magic-numbers` | `45` |
| 7 | `@typescript-eslint/no-unused-vars` | `error` im `catch` wird nie benutzt |
| 7 | `no-empty` | leerer `catch`-Block |
| 10 | `nuxt typecheck` (TS7006) | Parameter `minutes` ohne Typ (implizites `any`) |
| 11 | `@typescript-eslint/no-magic-numbers` | `60` |
