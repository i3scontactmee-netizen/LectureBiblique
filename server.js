const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const ROOT=__dirname,FILE=process.env.DATA_FILE||path.join(__dirname,'data.json'),TZ=+(process.env.TZ_HOURS??1);
let db={accounts:{},challenges:{}};try{db=JSON.parse(fs.readFileSync(FILE,'utf8'))}catch{}
const save=()=>{fs.writeFileSync(FILE+'.tmp',JSON.stringify(db));fs.renameSync(FILE+'.tmp',FILE)};
const today=()=>new Date(Date.now()+TZ*36e5).toISOString().slice(0,10);
const dn=s=>Date.parse(s+'T00:00:00Z')/864e5,sha=t=>crypto.createHash('sha256').update(t).digest('hex');
const clean=(v,n)=>String(v??'').replace(/[\u0000-\u001f<>]/g,'').trim().slice(0,n);
const isDate=s=>/^\d{4}-\d\d-\d\d$/.test(s)&&!isNaN(dn(s));
class E extends Error{constructor(c,m){super(m);this.c=c}}
let hits={};

// Fin d'un chalenge (lendemain de la date de fin) : le chalenge est supprimé, puis les comptes qui n'ont plus aucun chalenge.
function purge(){let ch=false;const t=today();
 for(const[id,c]of Object.entries(db.challenges))if(c.end<t){delete db.challenges[id];ch=true}
 const used=new Set(Object.values(db.challenges).flatMap(c=>Object.keys(c.members)));
 for(const[id,a]of Object.entries(db.accounts))if(!used.has(id)&&(a.joined||Date.now()-a.created>864e5)){delete db.accounts[id];ch=true}
 if(ch)save()}
setInterval(()=>{hits={};purge()},36e5);purge();

async function api(req,u){
 const ip=String(req.headers['x-forwarded-for']||req.socket.remoteAddress||'').split(',')[0].trim();
 if(req.method==='POST'){const k=ip+Math.floor(Date.now()/6e4);hits[k]=(hits[k]||0)+1;if(hits[k]>40)throw new E(429,'Trop de requêtes, réessayez dans une minute.')}
 let b={};if(req.method==='POST'){let s='';for await(const d of req)if((s+=d).length>1e4)throw new E(413,'Requête trop grande');try{b=JSON.parse(s||'{}')}catch{throw new E(400,'JSON invalide')}}
 const tok=req.headers['x-token'],me=tok&&Object.values(db.accounts).find(a=>a.hash===sha(String(tok)));
 const auth=()=>{if(!me)throw new E(401,'Compte requis ou expiré');return me};
 const total=c=>dn(c.end)-dn(c.start)+1;
 const pub=c=>({id:c.id,type:c.type,title:c.title,book:c.book,cycles:c.cycles,start:c.start,end:c.end,country:c.country,city:c.city,n:Object.keys(c.members).length,total:total(c)});
 const p=u.pathname,get=req.method==='GET',post=req.method==='POST';let m;
 if(get&&p==='/api/challenges'){const q=u.searchParams,has=(a,v)=>!v||a.toLowerCase().includes(v.toLowerCase());
  return Object.values(db.challenges).filter(c=>(!q.get('type')||c.type===q.get('type'))&&has(c.country,q.get('country'))&&has(c.city,q.get('city'))).sort((a,b)=>a.start<b.start?-1:1).map(pub)}
 if(post&&p==='/api/accounts'){
  const name=clean(b.username,20),country=clean(b.country,40),city=clean(b.city,40),phone=clean(b.phone,20).replace(/[^\d+() -]/g,'');
  if(name.length<3||!country||!city)throw new E(400,'Nom d’utilisateur (3 caractères minimum), pays et ville obligatoires');
  if(Object.keys(db.accounts).length>20000)throw new E(503,'Service saturé');
  if(Object.values(db.accounts).some(a=>a.name.toLowerCase()===name.toLowerCase()))throw new E(409,'Ce nom d’utilisateur est déjà pris');
  const id=crypto.randomUUID(),token=crypto.randomBytes(24).toString('hex');
  db.accounts[id]={id,name,country,city,phone,hash:sha(token),created:Date.now()};save();return{token,username:name}}
 if(post&&p==='/api/challenges'){const a=auth();
  const type=['nt','jean','cor','livre','libre'].includes(b.type)?b.type:'',title=clean(b.title,80),book=clean(b.book,3).toUpperCase(),cycles=Math.min(10,Math.max(1,+b.cycles|0));
  if(!type||!title||!isDate(b.start)||!isDate(b.end))throw new E(400,'Type, intitulé et dates obligatoires');
  if(b.end<b.start||dn(b.end)-dn(b.start)>399)throw new E(400,'Période invalide (400 jours maximum)');
  if(b.end<today())throw new E(400,'La date de fin est déjà passée');
  if(type==='livre'&&!/^[1-3A-Z]{3}$/.test(book))throw new E(400,'Livre invalide');
  if(Object.values(db.challenges).filter(c=>c.by===a.id).length>=3)throw new E(400,'Trois chalenges maximum par compte');
  const id=crypto.randomUUID().slice(0,8);db.challenges[id]={id,type,title,book:type==='livre'?book:'',cycles,start:b.start,end:b.end,country:a.country,city:a.city,by:a.id,members:{[a.id]:0}};a.joined=true;save();return pub(db.challenges[id])}
 if(get&&(m=p.match(/^\/api\/challenges\/(\w+)$/))){const c=db.challenges[m[1]];if(!c)throw new E(404,'Chalenge introuvable');
  return{...pub(c),people:Object.entries(c.members).map(([id,d])=>({username:db.accounts[id].name,country:db.accounts[id].country,city:db.accounts[id].city,done:d,me:!!me&&me.id===id}))}}
 if(post&&(m=p.match(/^\/api\/challenges\/(\w+)\/(join|step)$/))){const a=auth(),c=db.challenges[m[1]];if(!c)throw new E(404,'Chalenge introuvable');
  if(m[2]==='join'){if(!(a.id in c.members)){c.members[a.id]=0;a.joined=true;save()}return{ok:1}}
  if(!(a.id in c.members))throw new E(403,'Adhérez d’abord au chalenge');
  const t=total(c),open=Math.min(t,dn(today())-dn(c.start)+1);
  if(c.members[a.id]>=open)throw new E(400,c.members[a.id]>=t?'Déjà terminé':'La prochaine étape n’est pas encore ouverte');
  c.members[a.id]++;save();return{done:c.members[a.id],total:t}}
 if(post&&p==='/api/delete-me'){const a=auth();for(const c of Object.values(db.challenges)){delete c.members[a.id];if(!Object.keys(c.members).length)delete db.challenges[c.id]}delete db.accounts[a.id];save();return{ok:1}}
 throw new E(404,'Introuvable')}

const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.ico':'image/x-icon','.svg':'image/svg+xml','.css':'text/css'};
const BLOCKED=new Set([path.basename(__filename),path.basename(FILE),path.basename(FILE)+'.tmp','package.json','package-lock.json','README.md']);

http.createServer(async(req,res)=>{
 const send=(c,t,b,cc)=>{res.writeHead(c,{'content-type':t,'x-content-type-options':'nosniff','cache-control':cc||'no-cache'});res.end(b)};
 try{const u=new URL(req.url,'http://x');
  if(u.pathname.startsWith('/api/')){purge();return send(200,'application/json',JSON.stringify(await api(req,u)),'no-store')}
  const f=path.normalize(path.join(ROOT,u.pathname==='/'?'index.html':decodeURIComponent(u.pathname)));
  if(!f.startsWith(ROOT)||BLOCKED.has(path.basename(f))||path.basename(f).startsWith('.')||!fs.existsSync(f)||fs.statSync(f).isDirectory())return send(404,'text/plain','Introuvable');
  send(200,MIME[path.extname(f)]||'application/octet-stream',fs.readFileSync(f),path.basename(f)==='sw.js'?'no-store':'no-cache')
 }catch(e){send(e.c||500,'application/json',JSON.stringify({error:e.c?e.message:'Erreur serveur'}),'no-store')}
}).listen(process.env.PORT||3000,()=>console.log('Serveur prêt sur le port '+(process.env.PORT||3000)));
