// Inter House Maths Quiz 2026 - APS Mumbai | zero-dependency Node.js server (Node 16+)
const http=require("http"),fs=require("fs"),path=require("path"),crypto=require("crypto");
const PORT=process.env.PORT||3000;
const sha=s=>crypto.createHash("sha256").update(String(s)).digest("hex");
// ---- PASSWORDS (change here, or set environment variables) ----
const ADMIN_HASH=sha(process.env.ADMIN_PASSWORD||"Maths@2026");
const TEAM_HASH={ASHOKA:sha(process.env.ASHOKA_PASSWORD||"ASHOKA@26"),PRATAP:sha(process.env.PRATAP_PASSWORD||"PRATAP@26"),SHIVAJI:sha(process.env.SHIVAJI_PASSWORD||"SHIVAJI@26"),RANJIT:sha(process.env.RANJIT_PASSWORD||"RANJIT@26")};
const FILE=process.env.DATA_FILE||path.join(__dirname,"data.json");
let docs={};try{docs=JSON.parse(fs.readFileSync(FILE,"utf8"))}catch(e){}
if(!docs["game/qs"]){try{docs["game/qs"]=JSON.parse(fs.readFileSync(path.join(__dirname,"qs.json"),"utf8"))}catch(e){}}
let t=null;const save=()=>{clearTimeout(t);t=setTimeout(()=>fs.writeFile(FILE,JSON.stringify(docs),()=>{}),300)};
const clients=new Set();
const send=(res,ev,d)=>res.write("event: "+ev+"\ndata: "+JSON.stringify(d)+"\n\n");
setInterval(()=>clients.forEach(r=>r.write(": ping\n\n")),25000);
const safe=(a,b)=>{const x=Buffer.from(String(a)),y=Buffer.from(String(b));return x.length===y.length&&crypto.timingSafeEqual(x,y)};
function body(req){return new Promise((ok,no)=>{let b="";req.on("data",c=>{b+=c;if(b.length>1e6){no();req.destroy()}});req.on("end",()=>{try{ok(JSON.parse(b||"{}"))}catch(e){no(e)}})})}
http.createServer(async(req,res)=>{
 const u=new URL(req.url,"http://x");
 try{
 if(u.pathname==="/api/events"){res.writeHead(200,{"Content-Type":"text/event-stream","Cache-Control":"no-cache",Connection:"keep-alive","X-Accel-Buffering":"no"});send(res,"snap",docs);clients.add(res);req.on("close",()=>clients.delete(res));return}
 if(u.pathname==="/api/login"&&req.method==="POST"){const b=await body(req);const ok=b.role==="admin"?safe(b.h,ADMIN_HASH):(TEAM_HASH[b.team]&&safe(b.h,TEAM_HASH[b.team]));res.writeHead(ok?200:401);return res.end(ok?"ok":"no")}
 if(u.pathname==="/api/doc"&&req.method==="PUT"){
  const p=u.searchParams.get("path")||"",d=await body(req);let ok=false;
  if(/^game\/(state|qs)$/.test(p))ok=safe(req.headers["x-admin"]||"",ADMIN_HASH);
  else{const m=p.match(/^buzz\/([A-Z]+)$/);if(m&&TEAM_HASH[m[1]]&&safe(req.headers["x-team"]||"",TEAM_HASH[m[1]])){ok=true;d.t=Date.now()}} // server time decides who buzzed first
  if(!ok){res.writeHead(403);return res.end("forbidden")}
  if(p==="game/state"&&d.open&&(!docs[p]||docs[p].key!==d.key))d.openAt=Date.now(); // server clock = fair reaction times
  docs[p]=d;save();clients.forEach(r=>send(r,"doc",{p,d}));res.writeHead(200);return res.end("ok")}
 if(u.pathname==="/"||u.pathname==="/index.html"){const f=[path.join(__dirname,"public","index.html"),path.join(__dirname,"index.html")].find(x=>fs.existsSync(x));if(!f){res.writeHead(500);return res.end("index.html is missing - upload it next to server.js")}res.writeHead(200,{"Content-Type":"text/html; charset=utf-8"});const st=fs.createReadStream(f);st.on("error",()=>res.end());return st.pipe(res)}
 res.writeHead(404);res.end("Not found");
 }catch(e){res.writeHead(400);res.end("bad request")}
}).listen(PORT,()=>console.log("Quiz portal running on port "+PORT));
