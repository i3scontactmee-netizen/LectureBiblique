/* Projet spirituel : but, objectifs, actions, délais, résultats (sur l'appareil, par compte) */
(function(){
var $=function(i){return document.getElementById(i)},T=function(f,e){return LANG==='en'?e:f};
var el=function(t,x,c){var e=document.createElement(t);if(x)e.textContent=x;if(c)e.className=c;return e};
var btn=function(x,f,c){var b=el('button',x,c);b.type='button';b.onclick=f;return b};
var box=el('details');box.id='projet';var sum=el('summary'),body=el('div');box.append(sum,body);$('memo').after(box);
var close=btn('',function(){box.open=false},'close');box.append(close);
var open=null;
function all(){S.proj=S.proj||{};var u=S.acct.username;return S.proj[u]=S.proj[u]||[]}
function goalPct(g){return g.tasks.length?Math.round(100*g.tasks.filter(function(a){return a.done}).length/g.tasks.length):0}
function pct(p){return p.goals.length?Math.round(p.goals.reduce(function(n,g){return n+goalPct(g)},0)/p.goals.length):0}
function bar(n){var w=el('div',null,'pbar'),i=el('i');i.style.width=n+'%';w.append(i,el('small',n+' %'));return w}
function field(label,obj,key,type){var l=el('label',label),i=el(type==='area'?'textarea':'input');if(type!=='area')i.type=type||'text';else i.rows=2;
 i.maxLength=type==='area'?600:100;i.value=obj[key]||'';i.onchange=function(){obj[key]=i.value;save();if(type==='date')draw()};l.append(i);return l}
function late(d,done){return !done&&d&&d<new Date().toISOString().slice(0,10)}
function del(list,item,msg){return btn('✕',function(){if(confirm(msg)){list.splice(list.indexOf(item),1);if(open===item)open=null;save();draw()}},'s x')}
function adder(hint,max,fn){var r=el('div',null,'add'),i=el('input');i.placeholder=hint;i.maxLength=max;var go=function(){var v=i.value.trim();if(v){fn(v);save();draw()}};
 i.onkeydown=function(e){if(e.key==='Enter')go()};r.append(i,btn('+',go,'s'));return r}
function edit(p){
 var out=[btn(T('‹ Mes projets','‹ My projects'),function(){open=null;draw()},'s'),field(T('Nom du projet','Project name'),p,'name'),bar(pct(p)),
  field(T('But','Purpose'),p,'aim','area'),field(T('Verset d’appui','Key verse'),p,'verse'),
  field(T('Début','Start'),p,'start','date'),field(T('Échéance','Deadline'),p,'end','date')];
 if(late(p.end,pct(p)===100))out.push(el('p',T('⚠ Échéance dépassée','⚠ Deadline passed'),'late'));
 out.push(el('h4',T('Objectifs et actions','Goals and actions')));
 p.goals.forEach(function(g){var c=el('div',null,'goal'),h=el('div',null,'line');h.append(el('b',g.t),del(p.goals,g,T('Supprimer cet objectif ?','Delete this goal?')));c.append(h,bar(goalPct(g)));
  g.tasks.forEach(function(a){var r=el('div',null,'line'+(late(a.date,a.done)?' late':'')),k=el('input'),d=el('input');k.type='checkbox';k.checked=a.done;k.onchange=function(){a.done=k.checked;save();draw()};
   d.type='date';d.value=a.date||'';d.setAttribute('aria-label',T('Délai','Due date'));d.onchange=function(){a.date=d.value;save();draw()};
   r.append(k,el('span',a.t),d,del(g.tasks,a,T('Supprimer cette action ?','Delete this action?')));c.append(r)});
  c.append(adder(T('Nouvelle action','New action'),100,function(v){g.tasks.push({t:v,date:'',done:false})}));out.push(c)});
 out.push(adder(T('Nouvel objectif','New goal'),100,function(v){p.goals.push({t:v,tasks:[]})}),field(T('Résultats obtenus, sujets de reconnaissance','Results and thanksgiving'),p,'result','area'));
 return out}
/* Vérifie et nettoie un projet importé */
function txt(v,n){return typeof v==='string'?v.slice(0,n):''}
function clean(p){return {name:txt(p.name,100)||'Projet',aim:txt(p.aim,600),verse:txt(p.verse,100),start:txt(p.start,10),end:txt(p.end,10),result:txt(p.result,600),
 goals:(Array.isArray(p.goals)?p.goals:[]).map(function(g){return {t:txt(g.t,100),tasks:(Array.isArray(g.tasks)?g.tasks:[]).map(function(a){return {t:txt(a.t,100),date:txt(a.date,10),done:a.done===true}})}})}}
function transfer(){var r=el('div',null,'line'),f=el('input');f.type='file';f.accept='.json,application/json';f.hidden=true;
 r.append(btn(T('Exporter','Export'),function(){var a=el('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(all())],{type:'application/json'}));a.download='mes-projets.json';document.body.append(a);a.click();a.remove()},'s'),btn(T('Importer','Import'),function(){f.click()},'s'),f);
 f.onchange=function(){var rd=new FileReader();rd.onload=function(){try{var l=all(),has=l.map(function(p){return JSON.stringify(clean(p))});
   JSON.parse(rd.result).forEach(function(p){var c=clean(p);if(typeof p.name==='string'&&Array.isArray(p.goals)&&has.indexOf(JSON.stringify(c))<0)l.push(c)});save();draw()}catch(e){alert(T('Fichier non reconnu.','File not recognised.'))}};
  if(f.files[0])rd.readAsText(f.files[0])};
 return r}
function draw(){sum.textContent=T('Projet','Project');close.textContent=T('Fermer','Close');body.textContent='';
 if(!S.acct){open=null;body.append(el('p',T('Connectez-vous avec 👤 pour gérer vos projets.','Sign in with 👤 to manage your projects.')));return}
 var l=all();if(open&&l.indexOf(open)<0)open=null;
 if(open){edit(open).forEach(function(n){body.append(n)});return}
 l.forEach(function(p){var c=el('div',null,'goal'),h=el('div',null,'line');h.append(btn(p.name,function(){open=p;draw()},'link'),del(l,p,T('Supprimer ce projet ?','Delete this project?')));
  c.append(h,bar(pct(p)));if(p.end)c.append(el('small',T('Échéance : ','Deadline: ')+p.end,late(p.end,pct(p)===100)?'late':''));body.append(c)});
 body.append(adder(T('Nouveau projet (ex. Prier chaque matin)','New project (e.g. Pray every morning)'),100,function(v){open={name:v,goals:[],start:new Date().toISOString().slice(0,10)};l.push(open)}),transfer())}
box.addEventListener('toggle',function(){if(box.open){['med','memo','chal','search'].forEach(function(i){$(i).open=false});draw()}});
['med','memo','chal','search'].forEach(function(i){$(i).addEventListener('toggle',function(){if($(i).open)box.open=false})});
$('adlg').addEventListener('close',draw);$('lang').addEventListener('click',function(){setTimeout(draw)});
draw();
})();
