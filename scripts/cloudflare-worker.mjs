import { build } from "esbuild";
import path from "node:path";
await build({
  entryPoints:["cloudflare/worker.mjs"], bundle:true, platform:"node",format:"esm",
  minify:true,target:"es2022",outfile:".cloudflare/worker.mjs",
  define:{"process.env.NODE_ENV":'"production"'},
  banner:{js:'import {Buffer} from "node:buffer";'},
  alias:{googleapis:path.resolve("cloudflare/google.mjs"),"next/server":path.resolve("cloudflare/next.mjs")}
});
