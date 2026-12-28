// Run locally on the Windows workstation. No access codes or tokens in logs.
import {createServer} from "node:http";
import {randomBytes} from "node:crypto";
import {OAuth2Client} from "google-auth-library";
import {execFileSync} from "node:child_process";
import {join} from "node:path";
import {mkdirSync} from "node:fs";
const redirect=process.env.GOOGLE_REDIRECT_URI||"http://localhost:3939/oauth2callback";
if (redirect!=="http://localhost:3939/oauth2callback" || !process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) throw Error("Check local OAuth app settings");
const auth=new OAuth2Client(process.env.GOOGLE_CLIENT_ID,process.env.GOOGLE_CLIENT_SECRET,redirect);
const {codeVerifier,codeChallenge}=await auth.generateCodeVerifierAsync();
const state=randomBytes(32).toString("hex");
const scopes=["calendar.freebusy","calendar.events.owned","gmail.send"].map(s=>"https://www.googleapis.com/auth/"+s);
const consent=auth.generateAuthUrl({access_type:"offline",prompt:"consent select_account",scope:scopes,state,code_challenge:codeChallenge,code_challenge_method:"S256"});
const dir=join(process.env.LOCALAPPDATA,"CinemoraStudio","CloudflareMigration");
mkdirSync(dir,{recursive:true});
let pending=false,done=false;
const servers=[];
const shutdown=()=>{for(const s of servers)s.close();};
const handler=async(req,res)=>{
 res.setHeader("Cache-Control","no-store");res.setHeader("Referrer-Policy","no-referrer");res.setHeader("X-Frame-Options","DENY");
 res.setHeader("Content-Type","text/html; charset=utf-8");
 const end=(msg)=>res.end('<!doctype html><meta name="viewport" content="width=device-width"><title>Cinemora Studios</title><style>body{background:#092e2b;color:#edf2e9;font:18px/1.6 system-ui;margin:12vh auto;padding:24px;max-width:560px}a{color:#bed0b6}</style><h1>Cinemora Studios</h1><p>'+msg+'</p>');
 if(req.headers.host!=="localhost:3939"||req.method!=="GET"){res.statusCode=403;return end("Please use the link in your chat.");}
 const url=new URL(req.url,redirect);
 if(url.pathname==="/connect"){res.statusCode=302;res.setHeader("Location",consent);return res.end();}
 if(url.pathname!=="/oauth2callback"||url.searchParams.get("state")!==state||done||pending) {res.statusCode=400;return end("Please open the link in your chat.");}
 if(!url.searchParams.get("code")){console.log("Google authorization declined or unavailable.");return end('Access was not approved. <a href="/connect">Try again</a>.');}
 pending=true;
 let stage='exchange';
 try{
  const {tokens}=await auth.getToken({code:url.searchParams.get("code"),codeVerifier,redirect_uri:redirect});
  const granted=tokens.scope?.split(" ")??[];
  if(!tokens.refresh_token||!scopes.every(s=>granted.includes(s))){
   console.log("Missing offline authorization or permission.");
   return end('Please grant calendar availability, booking and email sending so all parts work. <a href="/connect">Try again</a>.');
  }
  stage='protected storage';
  const save=" $ErrorActionPreference='Stop'; $v=[Console]::In.ReadToEnd(); $secure=ConvertTo-SecureString -String $v -AsPlainText -Force; $secure | ConvertFrom-SecureString | Set-Content -LiteralPath (Join-Path $env:LOCALAPPDATA 'CinemoraStudio\\CloudflareMigration\\calendar.dpapi') -Encoding ASCII ";
  execFileSync("pwsh.exe",["-NoProfile","-NonInteractive","-Command",save],{input:tokens.refresh_token,windowsHide:true,stdio:["pipe","ignore","ignore"]});
  done=true;console.log("Google approved. Protected transfer ready.");
  end("Google access approved. You can close this tab and return to the chat.");
  shutdown();clearTimeout(timeout);
 }catch(error){const reason=error.response?.data?.error || error.code;console.log("Failed at",stage,/^[a-zA-Z_]{1,32}$/.test(reason)?reason:"unknown");end('Google could not complete the connection. <a href="/connect">Try again</a>.');}finally{pending=false;}
};
for(const host of ["127.0.0.1","::1"]){
 const s=createServer(handler);s.on("error",e=>console.log("Local listener error:",e.code));s.listen(3939,host,()=>console.log("Ready on "+host));servers.push(s);
}
const timeout=setTimeout(shutdown,45*60000);
