import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTypeScript from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTypeScript,
  // Standalone Worker UI is bundled without Next routing or its image loader.
  {files:["studio/**/*.jsx"],rules:{"@next/next/no-html-link-for-pages":"off","@next/next/no-img-element":"off"}},
  globalIgnores([
    ".next/**",
    ".cloudflare/**",
    "**/.next/**",
    "**/.claude/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);
