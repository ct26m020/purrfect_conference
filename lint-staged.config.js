// Pre-Commit-Prüfung (Schritt 4, Aufgabe B), aufgerufen von .husky/pre-commit
// Ein Befehl mit Exit-Code ungleich 0 bricht den Commit ab.
export default {
  // ESLint nur auf den gestagten Dateien. --max-warnings=0: auch Warnungen blockieren.
  '*.{js,mjs,ts,vue}': 'eslint --max-warnings=0',
  // Typecheck (vue-tsc) läuft immer über das ganze Projekt, deshalb ohne Dateiliste und nur einmal
  '*.{ts,vue}': () => 'nuxt typecheck',
}
