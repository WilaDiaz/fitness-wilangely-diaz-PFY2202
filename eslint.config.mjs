import react from "eslint-plugin-react";
import globals from "globals";
import js from "@eslint/js";
export default [
  {
    files: ["**/*.{js,jsx}"],
    plugins: { react },
    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.jest,
        cy: "readonly",
        Cypress: "readonly",
      },
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    rules: {
      ...js.configs.recommended.rules,
      "react/jsx-uses-vars": "error",
      "react/jsx-uses-react": "error",
      "react/jsx-key": "error",
    },
  },
];
