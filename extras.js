/* Programme Enfant (lundi à vendredi, résumé le samedi) et Mémo */
(()=>{
const R=(x,y,w,h,f)=>`<rect class="c" x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"/>`,
C=(x,y,r,f)=>`<circle class="c" cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`,
P=(d,f)=>`<path class="c" d="${d}" fill="${f}"/>`,
face=(x,y)=>`<circle cx="${x-7}" cy="${y-2}" r="2.5" fill="#222"/><circle cx="${x+7}" cy="${y-2}" r="2.5" fill="#222"/><path d="M${x-7} ${y+7}q7 6 14 0" fill="none" stroke="#222" stroke-width="2"/>`,
/* personnage : x, y de la tête, habit, voile ou cheveux, barbe */
man=(x,y,robe,hair,beard)=>P(`M${x-18} ${y+18}h36l16 78h-68z`,robe)+C(x,y,25,hair)+C(x,y+3,19,'#b97a50')+(beard?P(`M${x-17} ${y+10}q17 32 34 0q-17 10-34 0z`,hair):'')+face(x,y),
jesus=(x,y)=>man(x,y,'#fdf6e3','#5a3620',1)+P(`M${x-15} ${y+20}l30 45v14l-36-55z`,'#c9473d'),
star=(x,y,r)=>P(`M${x} ${y-r}l${r*.28} ${r*.72} ${r*.72} ${r*.28}-${r*.72} ${r*.28}-${r*.28} ${r*.72}-${r*.28}-${r*.72}-${r*.72}-${r*.28} ${r*.72}-${r*.28}z`,'#ffd84d'),
sheep=(x,y)=>R(x-14,y+10,6,18,'#333')+R(x+8,y+10,6,18,'#333')+[-16,0,16].map(d=>C(x+d,y,15,'#f4f1ea')).join('')+C(x+28,y-8,11,'#444'),
fish=(x,y)=>P(`M${x} ${y}q18-16 36 0q-18 16-36 0l-14-10v20z`,'#f28c38'),
sky=f=>R(0,0,400,300,f),land=f=>P('M0 230q100-40 200-5t200-5v80H0z',f),
sea=f=>P('M0 200q25-20 50 0t50 0 50 0 50 0 50 0 50 0 50 0 50 0v100H0z',f),
boat=(x,y)=>P(`M${x} ${y}h200l-30 45h-140z`,'#9a5b2e');
const SCENE=[()=>sky('#2b4275')+star(200,60,42)+star(60,40,12)+star(340,90,10)+land('#5f9e5a')+P('M315 105q-60-45-45 30zM325 105q60-45 45 30z','#dfe9ff')+man(320,75,'#fff','#d9a441')+man(80,150,'#8a6d4b','#3b2416',1)+man(150,170,'#3f8f8a','#222')+sheep(260,245)+sheep(330,225),()=>sky('#bfe6f5')+C(340,55,30,'#ffd84d')+sea('#3b9fc4')+P('M0 190q80-20 150 20l20 90H0z','#e8c98a')+jesus(75,120)+boat(190,215)+man(245,130,'#3f8f8a','#222',1)+man(325,140,'#c98a2e','#3b2416')+fish(230,275)+fish(320,280),()=>sky('#6b7a90')+P('M40 60q0-35 45-30q25-30 60 0q45-5 40 30z','#c5ccd6')+P('M240 80q5-35 45-25q30-25 55 5q40 5 30 25z','#aab3c0')+P('M290 85l-25 50h20l-15 40 45-60h-22l18-30z','#ffd84d')+boat(100,190)+jesus(200,100)+man(135,135,'#3f8f8a','#222')+man(270,135,'#c98a2e','#3b2416',1)+sea('#2a6f97').replace('M0 200','M0 225'),()=>sky('#ffe3b0')+C(70,70,32,'#ffb43c')+land('#7bb661')+man(170,130,'#8a6d4b','#3b2416',1)+sheep(170,160)+sheep(290,240)+sheep(60,255),()=>sky('#ffd9a0')+C(330,200,55,'#ffd84d')+land('#6fae66')+P('M20 250q0-170 110-170t110 170z','#a89a8a')+P('M85 250v-60q0-45 45-45t45 45v60z','#3a302a')+C(215,215,42,'#c4b7a6')+man(285,160,'#7a5ba8','#4a2c1a')+man(350,170,'#d0607a','#222')];
/* semaine : [thème, dessin, [référence, titre, question] x5, [3 actions], résumé] */
const W=[
['Jésus vient au monde',0,[['LUK 1 30-31','Un ange parle à Marie','Qui a parlé à Marie ?'],['MAT 1 20-21','Joseph fait confiance','Quel nom doit porter le bébé ?'],['LUK 2 6-7','Jésus est né','Où a-t-on couché Jésus ?'],['LUK 2 10-11','Les bergers','Qui a reçu la bonne nouvelle ?'],['MAT 2 10-11','Les mages','Qu’ont-ils offert à Jésus ?']],['Remercier quelqu’un de ma famille','Offrir un dessin à un camarade','Dire merci à Dieu chaque soir'],'Dieu a tenu sa promesse : Jésus est né. Les bergers et les mages sont venus le voir avec joie.'],
['Jésus grandit',0,[['LUK 2 40','Jésus devient grand','Jésus a-t-il été un enfant ?'],['LUK 2 42','La fête à Jérusalem','Quel âge avait Jésus ?'],['LUK 2 46','Dans le temple','Que faisait Jésus ?'],['LUK 2 51','Jésus obéit','À qui obéissait-il ?'],['LUK 2 52','Grandir en sagesse','Toi aussi, grandis-tu ?']],['Obéir sans me plaindre','Aider à ranger la maison','Poser une question pour apprendre'],'Jésus a grandi comme toi. Il écoutait, posait des questions et obéissait à ses parents.'],
['Le baptême et le désert',1,[['MAT 3 1-2','Jean prépare le chemin','Comment s’appelait cet homme ?'],['MAT 3 13','Jésus vient à Jean','Dans quel fleuve ?'],['MAT 3 16-17','Mon Fils bien-aimé','Que dit la voix du ciel ?'],['MAT 4 3-4','La première épreuve','Jésus a-t-il dit oui au mal ?'],['MAT 4 10-11','Jésus reste fidèle','Qui est venu le servir ?']],['Dire non à une bêtise','Apprendre un verset par cœur','Dire la vérité même si c’est difficile'],'Jésus a été baptisé. Ensuite, il a refusé de faire le mal en s’appuyant sur la Parole de Dieu.'],
['Suivez-moi',1,[['MAT 4 18-19','Deux pêcheurs','Quel était leur métier ?'],['MAT 4 21-22','Jacques et Jean','Ont-ils suivi Jésus ?'],['LUK 5 5-6','Les filets remplis','Qu’y avait-il dans les filets ?'],['MAT 9 9','Matthieu se lève','Qu’a dit Jésus à Matthieu ?'],['JHN 15 14-15','Des amis','Comment Jésus appelle-t-il ses disciples ?']],['Inviter un enfant seul à jouer','Partager mon goûter','Parler de Jésus à un ami'],'Jésus a appelé des gens ordinaires à le suivre. Il t’appelle aussi à être son ami.'],
['Comment vivre',3,[['MAT 5 9','Faire la paix','Qui est heureux ?'],['MAT 5 16','Briller','Que doivent voir les autres ?'],['MAT 6 9','Prier','À qui parle-t-on ?'],['MAT 6 26','Dieu prend soin','Qui nourrit les oiseaux ?'],['MAT 7 12','La règle d’or','Comment veux-tu être traité ?']],['Faire la paix après une dispute','Rendre un service sans qu’on me le demande','Prier chaque matin'],'Jésus apprend à faire la paix, à prier, à ne pas trop s’inquiéter et à bien traiter les autres.'],
['N’aie pas peur',2,[['MRK 4 37-38','La tempête','Que faisait Jésus ?'],['MRK 4 39','Le calme','Qu’a fait le vent ?'],['MRK 4 40','La foi','De quoi avaient-ils peur ?'],['MAT 14 27','C’est moi','Qu’a dit Jésus ?'],['MAT 14 30-31','Pierre et l’eau','Qui a aidé Pierre ?']],['Prier quand j’ai peur','Rassurer un plus petit','Raconter ma peur à un adulte de confiance'],'Même dans la tempête, Jésus est là. On peut lui faire confiance quand on a peur.'],
['Tu comptes beaucoup',3,[['LUK 15 4','Une brebis perdue','Combien de brebis avait le berger ?'],['LUK 15 5-6','Retrouvée !','Le berger est-il content ?'],['LUK 15 20','Le père attend','Qu’a fait le père ?'],['JHN 10 11','Le bon berger','Qui est le bon berger ?'],['MRK 10 14','Les enfants','Jésus aime-t-il les enfants ?']],['Pardonner à quelqu’un','Demander pardon','Accueillir un nouveau camarade'],'Chacun compte pour Dieu. Comme un bon berger, Jésus cherche et accueille.'],
['Jésus est vivant',4,[['MAT 21 9','Jésus entre à Jérusalem','Que criait la foule ?'],['LUK 22 19','Le dernier repas','Qu’a partagé Jésus ?'],['LUK 23 33-34','La croix','Jésus a-t-il pardonné ?'],['MAT 28 5-6','Le tombeau vide','Jésus était-il dans le tombeau ?'],['MAT 28 19-20','La mission','Jésus est-il avec nous ?']],['Annoncer une bonne nouvelle','Pardonner comme Jésus','Remercier Jésus pour son amour'],'Jésus est mort puis ressuscité. Il est vivant et il reste avec nous tous les jours.']];
/* Textes anglais, dans le même ordre que W : [thème, [titre, question] x5, [actions], résumé] */
const E=[
['Jesus comes into the world',[['An angel speaks to Mary','Who spoke to Mary?'],['Joseph trusts God','What name should the baby have?'],['Jesus is born','Where was Jesus laid?'],['The shepherds','Who heard the good news?'],['The wise men','What did they give Jesus?']],['Thank someone in my family','Give a drawing to a friend','Say thank you to God every evening'],'God kept his promise: Jesus was born. The shepherds and the wise men came to see him with joy.'],
['Jesus grows up',[['Jesus gets bigger','Was Jesus once a child?'],['The feast in Jerusalem','How old was Jesus?'],['In the temple','What was Jesus doing?'],['Jesus obeys','Whom did he obey?'],['Growing in wisdom','Are you growing too?']],['Obey without complaining','Help tidy the house','Ask a question to learn'],'Jesus grew up like you. He listened, asked questions and obeyed his parents.'],
['Baptism and the desert',[['John prepares the way','What was this man’s name?'],['Jesus comes to John','In which river?'],['My beloved Son','What does the voice from heaven say?'],['The first test','Did Jesus say yes to evil?'],['Jesus stays faithful','Who came to serve him?']],['Say no to doing something silly','Learn a verse by heart','Tell the truth even when it is hard'],'Jesus was baptised. Then he refused to do wrong, leaning on God’s Word.'],
['Follow me',[['Two fishermen','What was their job?'],['James and John','Did they follow Jesus?'],['Full nets','What was in the nets?'],['Matthew gets up','What did Jesus say to Matthew?'],['Friends','What does Jesus call his disciples?']],['Invite a lonely child to play','Share my snack','Tell a friend about Jesus'],'Jesus called ordinary people to follow him. He calls you to be his friend too.'],
['How to live',[['Making peace','Who is happy?'],['Shine','What should others see?'],['Pray','Whom do we talk to?'],['God takes care','Who feeds the birds?'],['The golden rule','How do you want to be treated?']],['Make peace after a quarrel','Help without being asked','Pray every morning'],'Jesus teaches us to make peace, to pray, not to worry too much and to treat others well.'],
['Do not be afraid',[['The storm','What was Jesus doing?'],['The calm','What did the wind do?'],['Faith','What were they afraid of?'],['It is I','What did Jesus say?'],['Peter and the water','Who helped Peter?']],['Pray when I am afraid','Comfort a younger child','Tell a trusted adult about my fear'],'Even in the storm, Jesus is there. We can trust him when we are afraid.'],
['You matter a lot',[['A lost sheep','How many sheep did the shepherd have?'],['Found!','Is the shepherd happy?'],['The father waits','What did the father do?'],['The good shepherd','Who is the good shepherd?'],['The children','Does Jesus love children?']],['Forgive someone','Say sorry','Welcome a new classmate'],'Everyone matters to God. Like a good shepherd, Jesus looks for us and welcomes us.'],
['Jesus is alive',[['Jesus enters Jerusalem','What did the crowd shout?'],['The last supper','What did Jesus share?'],['The cross','Did Jesus forgive?'],['The empty tomb','Was Jesus in the tomb?'],['The mission','Is Jesus with us?']],['Share a piece of good news','Forgive like Jesus','Thank Jesus for his love'],'Jesus died and rose again. He is alive and stays with us every day.']];
const T=(fr,en)=>LANG==='en'?en:fr;
const N=52,monday=n=>n-((new Date(n*864e5).getUTCDay()+6)%7);
let K=S.kid=S.kid||{ch:{},ans:{}},week=0,dnum=0;
const el=(t,txt,cls)=>{const e=document.createElement(t);if(txt)e.textContent=txt;if(cls)e.className=cls;return e};
const btn=(t,f,on)=>{const b=el('button',t);b.type='button';b.onclick=f;if(on)b.setAttribute('aria-current','true');return b};
const sec=el('section');sec.id='kids';sec.style.fontSize=(S.size||1.15)+'rem';$('day').before(sec);
const tools=$('smaller').parentNode,home=tools.parentNode,hd=el('div','', 'head');$('title').before(hd);hd.append($('title'),tools);home.remove();
function today_(){const t=today(),w=Math.floor((monday(t)-K.start)/7);week=Math.max(0,Math.min(N-1,w));dnum=w<0?0:Math.min(5,t-monday(t))}
function mode_(on){K.on=on;save();document.body.classList.toggle('kid',on);
 if(on){if(K.start===undefined){K.start=monday(today());save()}today_();draw();sec.querySelector('.head').append(tools)}else hd.append(tools)}
async function verses(ref,box){const [id,c,r]=ref.split(' '),[a,z=a]=r.split('-').map(Number),name=(LANG==='en'?BN_EN[id]:BOOK[id].n)+' '+c+':'+r;
 box.textContent='…';try{const j=await chapterJson({id,c:+c});const t=j.chapter.content.filter(v=>v.type==='verse'&&v.number>=a&&v.number<=z).map(verseText).join(' ');box.replaceChildren(t,el('cite',name))}
 catch(e){box.textContent=name+T(' : connectez-vous à Internet pour afficher le texte.',': go online to show the text.')}}
function draw(){
 const f=W[week],e=E[week],w=f&&(LANG==='en'?[e[0],f[1],f[2].map((d,i)=>[d[0],...e[1][i]]),e[2],e[3]]:f),head=el('div','','head'),nav=el('p','','row'),days=el('p','','row'),out=[];
 head.append(el('h1',T('Enfant : semaine ','Kids: week ')+(week+1)+T(' sur ',' of ')+N),tools);
 const p=btn(T('Semaine précédente','Previous week'),()=>{week--;dnum=0;draw()}),n=btn(T('Semaine suivante','Next week'),()=>{week++;dnum=0;draw()});p.disabled=!week;n.disabled=week===N-1;nav.append(p,n);out.push(head,nav);
 if(!w){out.push(el('p',T('Cette semaine est en préparation.','This week is being prepared.')));return sec.replaceChildren(...out)}
 T('LMMJVS','MTWTFS').split('').forEach((l,i)=>days.append(btn(l,()=>{dnum=i;draw()},i===dnum)));
 const art=el('div');art.innerHTML=`<svg viewBox="0 0 400 300" role="img" aria-label="${w[0]}">${SCENE[w[1]]()}</svg>`;
 out.push(el('h2',w[0]),days,art);
 if(dnum<5){const [ref,t,q]=w[2][dnum],v=el('blockquote');verses(ref,v);out.push(el('h3',t),v,el('h3',T('À toi de réfléchir','Think about it')),el('p',q))}
 else{const last=week?K.ch[week-1]:undefined;
  if(last!==undefined){const r=el('p','','row');for(const[a,en]of[['Oui','Yes'],['Non','No'],['Un peu','A little']])r.append(btn(T(a,en),()=>{K.ans[week]=a;save();draw()},K.ans[week]===a));
   out.push(el('h3',T('As-tu fait ce que tu avais choisi ?','Did you do what you chose?')),el('p','« '+T(W[week-1][3][last],E[week-1][2][last])+' »'),r);if(!K.ans[week])return sec.replaceChildren(...out)}
  out.push(el('h3',T('Résumé de la semaine','Summary of the week')),el('p',w[4]))}
 const acts=el('div','','acts');w[3].forEach((a,i)=>acts.append(btn((K.ch[week]===i?'✓ ':'')+a,()=>{K.ch[week]=i;save();draw()},K.ch[week]===i)));
 out.push(el('h3',T('Ce que je dois faire','What I will do')),el('p',T('Choisis une action pour la semaine prochaine.','Choose one action for next week.')),acts);sec.replaceChildren(...out)}
const kb=btn('',()=>mode_(true));kb.id='kidbtn';window.kidMode=mode_;const label=()=>{kb.textContent=T('Programme Enfant (7 à 11 ans)','Kids’ plan (ages 7 to 11)')};label();$('planlist').after(kb);
$('lang').addEventListener('click',()=>setTimeout(()=>{label();if(K.on){draw();sec.querySelector('.head').append(tools)}}));
$('planlist').addEventListener('click',()=>mode_(false));

/* Mémo : notes enregistrées sur l'appareil, par compte */
const memo=el('details');memo.id='memo';memo.innerHTML=`<summary>Mémo</summary><div id="mform"><input id="nt" maxlength="60" placeholder="Titre"><select id="ncat"><option>Prédication</option><option>Étude</option><option>Prière</option><option>Personnel</option></select><textarea id="nb" rows="5" maxlength="2000" placeholder="Ma note"></textarea><p class="row"><button id="nsave">Enregistrer la note</button></p><input id="nq" type="search" placeholder="Chercher dans mes notes"><div id="nl"></div></div><p id="nmsg"></p>`;
$('med').after(memo);let edit;
const notes=()=>{S.memo=S.memo||{};return S.memo[S.acct.username]=S.memo[S.acct.username]||[]};
function list(){const ok=!!S.acct;$('mform').hidden=!ok;$('nmsg').replaceChildren(...ok?[]:['Créez un compte ou connectez-vous pour prendre des notes. ',btn('Mon compte',()=>account())]);if(!ok)return;
 const q=$('nq').value.toLowerCase();$('nl').replaceChildren(...notes().filter(x=>(x.t+x.c+x.b).toLowerCase().includes(q)).map(x=>{const a=el('article'),r=el('p','','row');
  r.append(btn('Modifier',()=>{edit=x;$('nt').value=x.t;$('ncat').value=x.c;$('nb').value=x.b;$('nt').focus()}),btn('Supprimer',()=>{if(confirm('Supprimer cette note ?')){notes().splice(notes().indexOf(x),1);save();list()}}));
  a.append(el('b',x.t),el('small',x.c+', '+x.d),el('p',x.b),r);return a}))}
$('nsave').onclick=()=>{const b=$('nb').value.trim();if(!b)return;const l=notes(),i=l.indexOf(edit);if(i>=0)l.splice(i,1);
 l.unshift({t:$('nt').value.trim()||'Sans titre',c:$('ncat').value,b,d:new Date().toLocaleDateString('fr-FR')});edit=null;$('nt').value=$('nb').value='';save();list()};
$('nq').oninput=list;memo.addEventListener('toggle',list);$('adlg').addEventListener('close',list);

/* Sauvegarde et restauration des notes */
const tools_=el('div'),file=el('input');tools_.id='mtools';file.type='file';file.accept='.json,application/json';file.hidden=true;
const bk=btn('Sauvegarder mes notes',()=>{const a=el('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(notes())],{type:'application/json'}));a.download='mes-memos.json';document.body.append(a);a.click();a.remove()});
tools_.append(bk,btn('Restaurer',()=>file.click()),file);$('mform').append(tools_);
file.onchange=()=>{const r=new FileReader();r.onload=()=>{try{const l=notes(),has=new Set(l.map(x=>x.t+x.b));
 for(const x of JSON.parse(r.result))if(x&&['t','c','d','b'].every(k=>typeof x[k]==='string')&&!has.has(x.t+x.b))l.push({t:x.t.slice(0,60),c:x.c,d:x.d,b:x.b.slice(0,2000)});save();list()}catch(e){alert('Fichier non reconnu.')}};
 if(file.files[0])r.readAsText(file.files[0]);file.value=''};

/* Boutons Fermer et un seul panneau ouvert */
const P_=['med','memo','chal','search'];
for(const i of P_){const x=btn('Fermer',()=>{$(i).open=false});x.className='close';$(i).append(x);$(i).addEventListener('toggle',()=>{if($(i).open)for(const j of P_)if(j!==i)$(j).open=false})}
$('params').append(btn('Fermer',()=>{$('params').hidden=true}));
if(K.on)mode_(true);

/* Explication « Comment installer », dans les Paramètres */
const how=el('details'),ht=el('summary'),hp=[el('p'),el('p'),el('p')];how.id='howto';how.append(ht,...hp);
$('params').insertBefore(how,$('params').lastElementChild);
const txt=()=>{ht.textContent=T('Comment installer','How to install');
 hp[0].textContent=T('Android : ouvrez le site dans Chrome, touchez le menu ⋮ puis « Installer l’application » ou « Ajouter à l’écran d’accueil ».','Android: open the site in Chrome, tap the ⋮ menu, then “Install app” or “Add to Home screen”.');
 hp[1].textContent=T('iPhone ou iPad : ouvrez le site dans Safari, touchez Partager puis « Sur l’écran d’accueil ».','iPhone or iPad: open the site in Safari, tap Share, then “Add to Home Screen”.');
 hp[2].textContent=T('Vous venez de WhatsApp ou Facebook ? Ouvrez d’abord le lien dans Chrome ou Safari.','Coming from WhatsApp or Facebook? Open the link in Chrome or Safari first.')};
txt();$('lang').addEventListener('click',()=>setTimeout(txt));
})();
