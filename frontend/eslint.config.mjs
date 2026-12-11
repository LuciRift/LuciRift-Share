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

      // The React Compiler rules from eslint-plugin-react-hooks 7. They were
      // warnings while the app was on React 18 and Mantine 6; the sites they
      // flagged turned out to be real defects - a route mirrored into state so
      // no nav link was active until hydration, a config editor that wrote
      // into its own state array without re-rendering, a file list that
      // mutated its parent's array, a page navigation performed during render
      // - and were fixed with the migration. Errors from here on.
      "react-hooks/set-state-in-effect": "error",
      "react-hooks/immutability": "error",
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
