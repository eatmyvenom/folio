import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Pin React version explicitly. eslint-config-next sets `react.version: "detect"`,
  // which calls eslint-plugin-react's `detectReactVersion` -> `resolveBasedir`.
  // That path uses `context.getFilename()`, which was removed in ESLint 10.
  // Setting an explicit version skips the broken detection codepath.
  {
    settings: {
      react: { version: "19.2" },
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
