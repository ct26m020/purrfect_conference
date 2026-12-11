// @ts-check
// ESLint als Qualitäts-Gate (Schritt 4, Aufgabe B)
//
// Basis: @nuxt/eslint (Vue 3, TypeScript, Nuxt-Auto-Imports), siehe .nuxt/eslint.config.mjs.
// Darüber liegen die verschärften Regeln unten. Sie gelten für AI-generierten und
// handgeschriebenen Code gleichermaßen, es gibt keine Ausnahmen pro Autor oder Datei.
//
// Blockiert wird an zwei Stellen, beide mit --max-warnings=0 (auch eine Warnung bricht ab):
//   1. Pre-Commit-Hook (.husky/pre-commit → lint-staged): prüft die gestagten Dateien
//   2. CI (.github/workflows/lint.yml): prüft das ganze Repo plus `nuxi typecheck`
import withNuxt from './.nuxt/eslint.config.mjs'

export default withNuxt(
  {
    name: 'purrfect/quality-gate/typescript',
    files: ['**/*.ts', '**/*.vue'],
    rules: {
      // Gegen any und fehlende Typen
      // `any` schaltet die Typprüfung für den Wert und alles, was daraus folgt, ab.
      // Implizites any (Parameter ohne Typ) meldet zusätzlich `npm run typecheck` (strict).
      '@typescript-eslint/no-explicit-any': 'error',
      // @ts-ignore / @ts-nocheck verbieten, @ts-expect-error nur mit Begründung
      '@typescript-eslint/ban-ts-comment': [
        'error',
        { 'ts-expect-error': 'allow-with-description', 'minimumDescriptionLength': 10 },
      ],

      // AI-Code-Smells
      // Übrig gebliebene Variablen, Parameter und Imports aus generiertem Code
      '@typescript-eslint/no-unused-vars': [
        'error',
        {
          args: 'after-used',
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^_',
          caughtErrors: 'all',
          caughtErrorsIgnorePattern: '^_',
          ignoreRestSiblings: true,
        },
      ],
      // Unbenannte Zahlen im Code: Werte bekommen einen Namen (const), außer -1, 0 und 1.
      // Zahlen als Wert einer Objekt-Eigenschaft (z. B. `maxEntries: 50`) sind erlaubt,
      // dort beschreibt der Schlüssel den Wert bereits.
      'no-magic-numbers': 'off',
      '@typescript-eslint/no-magic-numbers': [
        'error',
        {
          ignore: [-1, 0, 1],
          ignoreArrayIndexes: true,
          ignoreDefaultValues: true,
          ignoreEnums: true,
          ignoreNumericLiteralTypes: true,
          ignoreTypeIndexes: true,
          ignoreReadonlyClassProperties: true,
          enforceConst: true,
        },
      ],
      // Leere Funktionen, z. B. `.catch(() => {})`, verschlucken Fehler kommentarlos.
      // Erlaubt, sobald ein Kommentar im Funktionskörper erklärt, warum sie leer ist.
      'no-empty-function': 'off',
      '@typescript-eslint/no-empty-function': 'error',
    },
  },
  {
    name: 'purrfect/quality-gate/general',
    rules: {
      // Debug-Ausgaben, die beim Generieren oder Ausprobieren liegen geblieben sind
      'no-console': ['error', { allow: ['warn', 'error'] }],
      'no-debugger': 'error',
      // Leere Blöcke, auch leere catch-Blöcke
      'no-empty': ['error', { allowEmptyCatch: false }],
      // Platzhalter wie "TODO: implement" dürfen nicht committet werden
      'no-warning-comments': ['error', { terms: ['todo', 'fixme', 'xxx'], location: 'start' }],
      'eqeqeq': ['error', 'always'],
    },
  },
)
