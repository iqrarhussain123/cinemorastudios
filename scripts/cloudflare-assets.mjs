import { createHash } from "node:crypto";
import { readFileSync,statSync,readdirSync,unlinkSync } from "node:fs";
import {join,extname} from "node:path";

const root=".cloudflare/site/out";
const files = new Map();
const manifest = {};
const mime={".js":"application/javascript",".txt":"text/plain; charset=utf-8",".html":"text/html; charset=utf-8",".css":"text/css; charset=utf-8",".woff2":"font/woff2",".svg":"image/svg+xml",".ico":"image/x-icon",".webmanifest":"application/manifest+json",".mp4":"video/mp4",".png":"image/png",".webp":"image/webp",".jpg":"image/jpeg",".xml":"application/xml"};
for(const file of readdirSync(root,{recursive:true})){
  const path=join(root,file);
  if(!statSync(path).isFile() || file==="_headers")continue;
  const ext=extname(file);
  if(!mime[ext])throw Error("Unknown type "+file);
  const bytes=readFileSync(path);
  const hash=createHash("sha256").update(bytes).update(ext).digest("hex").slice(0,32);
  manifest["/"+file.replaceAll("\\","/")]={hash,size:bytes.length};
  files.set(hash,{path,type:mime[ext]});
}
if(process.argv[2]==="manifest"){process.stdout.write(JSON.stringify(manifest));process.exit(0)}
const session=join(process.env.LOCALAPPDATA,"CinemoraStudio","CloudflareMigration","assets-session.json");
const {jwt,buckets}=JSON.parse(readFileSync(session,"utf8"));
unlinkSync(session);
let done=buckets.length===0?jwt:null;
for(const bucket of buckets){
  const form=new FormData();
  for(const hash of bucket){
    const f=files.get(hash);
    if(!f)throw Error("Stale manifest");
    form.append(hash,new Blob([readFileSync(f.path).toString("base64")],{type:f.type}),hash);
  }
  const r=await fetch("https://api.cloudflare.com/client/v4/accounts/"+process.env.CLOUDFLARE_ACCOUNT_ID+"/workers/assets/upload?base64=true",{
    method:"POST",headers:{Authorization:"Bearer "+jwt},body:form,signal:AbortSignal.timeout(300000)
  });
  if(!r.ok){console.error("Asset bucket failed",r.status);process.exit(1);}
  const res=await r.json();
  if(res.result?.jwt)done=res.result.jwt;
}
if (!done) throw Error("No completion token");
process.stdout.write(JSON.stringify({completion:done}));
