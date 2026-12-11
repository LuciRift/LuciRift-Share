// Flat config. ESLint 9 no longer reads .eslintrc.json by default, and Next 16
// removed the `next lint` command, so ESLint is invoked directly.
import globals from "globals";
import next from "eslint-config-next";
import prettier from "eslint-config-prettier";

export default [
  {
    ignores: [".next/**", "out/**", "node_modules/**", "next-env.d.ts"],
  },
  ...next,
  prettier,
  {
    rules: {
      quotes: ["warn", "double", { allowTemplateLiterals: true }],
      "react-hooks/exhaustive-deps": "off",
      "import/no-anonymous-default-export": "off",
      "react/no-unescaped-entities": "off",
      "@next/next/no-img-element": "off",

      // The two call sites navigate to `/api/shares/...`, which are backend
      // routes served by Nest through the reverse proxy, not Next pages. A
      // router push cannot fetch a file download, so a real navigation is the
      // correct thing to do here.
      "@next/next/no-location-assign-relative-destination": "off",

      // eslint-plugin-react-hooks 7 ships the React Compiler rules. These two
      // flag working code whose shape the compiler would prefer to see
      // differently - setState on mount for data fetching, and in-place
      // updates of state objects - rather than defects. They stay warnings
      // until the React 19 / Mantine 9 migration, which is where reworking
      // those components belongs; doing it now would mean rewriting most
      // screens with no UI test suite to catch regressions.
      "react-hooks/set-state-in-effect": "warn",
      "react-hooks/immutability": "warn",
    },
  },
  {
    files: ["**/*.ts", "**/*.tsx"],
    rules: {
      // The base rule does not understand TypeScript, so it reports the
      // parameter names inside function *types* - `(variable: UpdateConfig)
      // => void` - as unused variables. The typescript-eslint version
      // understands type positions.
      "no-unused-vars": "off",
      "@typescript-eslint/no-unused-vars": [
        "warn",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
    },
  },
  {
    // The service worker runs in a ServiceWorkerGlobalScope, not the window.
    files: ["public/sw.js"],
    languageOptions: {
      globals: { ...globals.serviceworker },
    },
  },
];
