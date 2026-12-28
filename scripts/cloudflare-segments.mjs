// Next's prefetch URLs flatten exported segment paths with dots.
import {readdirSync,statSync,copyFileSync} from "node:fs";
import path from "node:path";
const root=path.resolve(".cloudflare/site/out");
let count=0;
for(const rel of readdirSync(root,{recursive:true})){
 const normalized=rel.replaceAll("\\","/");
 const index=normalized.indexOf("__next.");
 if(index<0||!normalized.slice(index).includes("/")||!normalized.endsWith(".txt"))continue;
 const src=path.join(root,rel);
 if(!statSync(src).isFile())continue;
 const alias=normalized.slice(0,index)+normalized.slice(index).replaceAll("/",".");
 copyFileSync(src,path.join(root,alias));count++;
}
console.log("Exported prefetch aliases",count);
