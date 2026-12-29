// Build only public pages as static HTML. Worker API code and local credentials
// never enter the export. Keep the regular Next dev server available.
import { cpSync, mkdirSync, readFileSync, writeFileSync, existsSync, readdirSync, rmSync } from "node:fs";
import { spawnSync } from "node:child_process";
import path from "node:path";
const root=process.cwd();
const base=path.join(root,".cloudflare");
const stage=path.join(base,"site");
if(!existsSync(path.join(root,"app","booking","page.tsx")) || !existsSync(path.join(root,"scripts","cloudflare-site.mjs"))) throw new Error("Run from the Cinemora site directory.");
mkdirSync(base,{recursive:true});
for(const dir of ["app","lib","components","public"]){
  const target=path.join(stage,dir);
  if(existsSync(target)) rmSync(target,{recursive:true,force:true});
  cpSync(path.join(root,dir),target,{recursive:true,filter:filename=>{
    const rel=path.relative(path.toNamespacedPath(root),path.toNamespacedPath(filename)).replaceAll("\\","/");
    return !["app/api","app/privacypolicy","app/termsofservice","lib/booking/google","lib/booking/apply.ts","lib/booking/alert.ts"].includes(rel) && !path.basename(filename).startsWith(".");
  }});
}
if(existsSync(path.join(stage,"app/api"))) throw Error("Unexpected export of server handlers");
for(const file of ["tsconfig.json","package.json","postcss.config.js","tailwind.config.ts"]) cpSync(file,path.join(stage,file));
for (const rel of ["app/ghostwriting-for-linkedin/page.tsx","app/ghostwriting-for-linkedin/thank-you/page.tsx","app/robots.ts","app/sitemap.ts"]) {
 const file=path.join(stage,rel);
 const source=readFileSync(file,"utf8").replace(/export const dynamic = "force-dynamic";/g,"");
 writeFileSync(file,source+'\nexport const dynamic = "force-static";\n');
}
writeFileSync(path.join(stage,"next.config.mjs"),'export default {output:"export",images:{unoptimized:true},poweredByHeader:false,experimental:{cpus:4}};\n');
const b=spawnSync(process.execPath,[path.join(root,"node_modules/next/dist/bin/next"),"build","--webpack"],{cwd:stage,stdio:"inherit",env:{...process.env,NEXT_TELEMETRY_DISABLED:"1"}});
if(b.status!==0)throw new Error("Static export failed");
const out=path.join(stage,"out");
for (const file of ["index.html","booking.html","ghostwriting-for-linkedin.html","podcast-distribution.html","sitemap.xml","robots.txt","insights.html"]) {
  if (!existsSync(path.join(out,file))) throw new Error("Missing export "+file);
}
const files=readdirSync(out,{recursive:true});
if(files.some(file=>/\.env|\.map$|\.toml$|\.pem$/.test(file))) throw new Error("Unexpected private file in public output");
writeFileSync(path.join(out,"_headers"),[
 "/_next/static/*","  Cache-Control: public, max-age=31536000, immutable",
 "/assets/*","  Cache-Control: public, max-age=86400, stale-while-revalidate=604800",
 "/images/*","  Cache-Control: public, max-age=86400",
 "/*","  X-Content-Type-Options: nosniff","  Referrer-Policy: strict-origin-when-cross-origin",
 "/insights","  X-Robots-Tag: noindex","  Cache-Control: private, no-store",
].join("\n")+"\n");
await import("./cloudflare-segments.mjs");
await import("./cloudflare-studio.mjs");
console.log("Cloudflare site exported to",out);
