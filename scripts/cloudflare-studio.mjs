import { build } from "esbuild";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
const root = ".cloudflare/site/out";
const font = readdirSync(root + "/_next/static/media").find((x) =>
  x.endsWith(".p.woff2"),
);
if (!font) throw Error("Site font missing");
writeFileSync(
  root + "/studio.woff2",
  readFileSync(root + "/_next/static/media/" + font),
);
await build({
  entryPoints: { studio: "studio/app.jsx", journal: "studio/journal.js" },
  outdir: root,
  bundle: true,
  jsx: "automatic",
  minify: true,
  define: { "process.env.NODE_ENV": '"production"' },
});
await build({
  entryPoints: { studio: "studio/styles.css", journal: "studio/journal.css" },
  outdir: root,
  bundle: true,
  minify: true,
  banner: {
    css: "@font-face{font-family:Studio;src:url(/studio.woff2) format('woff2');font-weight:200 800;font-display:swap}",
  },
});
