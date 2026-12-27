/* Nouveau design : navigation en bas, une page par fonction */
(function(){
var $=function(i){return document.getElementById(i)},T=function(f,e){return LANG==='en'?e:f};
var el=function(t,x){var e=document.createElement(t);if(x)e.textContent=x;return e};
var PAGES=[['home','🏠','Accueil','Home'],['med','🌿','Méditer','Meditate'],['kid','🧒','Enfant','Kids'],['chal','🏆','Challenge','Challenge'],['plus','☰','Plus','More']];
var dock=el('nav');dock.id='dock';
function go(p){
 document.body.setAttribute('data-page',p);
 if((p==='kid')!==document.body.classList.contains('kid'))window.kidMode(p==='kid');
 if(p==='med'||p==='chal'||p==='search')$(p).open=true;
 if(p==='plus')$('params').hidden=false;
 Array.prototype.forEach.call(dock.children,function(b){b.setAttribute('aria-current',b.getAttribute('data-go')===p)});
 scrollTo(0,0)}
PAGES.forEach(function(d){var b=el('button');b.type='button';b.setAttribute('data-go',d[0]);b.onclick=function(){go(d[0])};dock.append(b)});
document.body.append(dock);
/* Les fenêtres doivent être hors des pages masquées, sinon elles bloquent l’écran sans s’afficher */
Array.prototype.forEach.call(document.querySelectorAll('dialog'),function(d){document.body.append(d)});
['med','chal','search'].forEach(function(i){$(i).addEventListener('toggle',function(){
 var here=document.body.getAttribute('data-page');
 if($(i).open&&here!==i)go(i);else if(!$(i).open&&here===i)go('home')})});
/* Dès qu'un passage ou une méditation s'ouvre, revenir à la page de lecture */
new MutationObserver(function(){if(!$('back').hidden)go('home')}).observe($('back'),{attributes:true,attributeFilter:['hidden']});
$('pok').addEventListener('click',function(){go('home')});
/* #dyes sert aussi aux méthodes de méditation : ne réagir qu'au choix d'un programme */
var estProgramme=function(){var t=$('dt').textContent;return Object.keys(NAMES).some(function(k){return t===NAMES[k]||t===trs(NAMES[k])})};
$('dyes').addEventListener('click',function(){if(estProgramme())go('home')});
/* « Programmer ICI » : seulement tant que le lecteur n'a rien programmé */
var start=el('button'),cal=$('start');start.id='gobtn';$('ref').after(start);
var fait=function(){return !!(S.prog||S.saved||Object.keys(S.done).length)};
var maj=function(){start.hidden=fait()};
var valide=function(){S.prog=1;save();maj()};
start.onclick=function(){go('plus');cal.value='';cal.scrollIntoView({block:'center'});cal.focus();try{cal.showPicker()}catch(e){}};
cal.addEventListener('change',function(){if(cal.value){valide();go('home')}});
cal.addEventListener('blur',function(){if(!cal.value)cal.value=S.start});
$('dyes').addEventListener('click',function(){if(estProgramme())valide()});
new MutationObserver(maj).observe($('ref'),{childList:true});maj();
/* Loupe à côté de la référence, sur la page d'accueil */
var loupe=el('button','🔍');loupe.id='loupe';loupe.type='button';loupe.setAttribute('aria-label','Recherche');loupe.onclick=function(){go('search')};$('where').after(loupe);
/* Confidentialité */
var priv=el('button');priv.id='priv';var dlg=el('dialog'),body=el('div'),ok=el('button');ok.onclick=function(){dlg.close()};dlg.append(body,ok);document.body.append(dlg);$('params').after(priv);
var P=[['Compte : nom d’utilisateur, pays, ville, mot de passe chiffré et, si vous le donnez, téléphone (jamais montré aux autres). Le nom, le pays et la ville peuvent apparaître dans les challenges, avec votre avancement.','Account: username, country, city, hashed password and, if you give it, phone number (never shown to others). Name, country, city and progress may appear in challenges.'],
['Vos mémos et projets sont enregistrés dans notre base de données, liés à votre compte, avec une copie sur votre appareil. Ils ne sont pas chiffrés : l’administrateur de la base pourrait techniquement y accéder. N’y mettez pas d’informations très sensibles.','Your memos and projects are stored in our database, linked to your account, with a copy on your device. They are not encrypted: the database administrator could technically access them. Do not put highly sensitive information in them.'],
['Vos lectures et méditations restent sur votre appareil.','Your readings and meditations stay on your device.'],
['Un cookie technique limite la création de comptes par appareil. Le texte biblique est téléchargé depuis bible.helloao.org.','A technical cookie limits account creation per device. The Bible text is downloaded from bible.helloao.org.'],
['Vous pouvez supprimer votre compte avec 👤. Les enfants doivent créer un compte avec un parent. Contact : WhatsApp +237 6 99 98 07 73.','You can delete your account with 👤. Children should create an account with a parent. Contact: WhatsApp +237 6 99 98 07 73.']];
priv.onclick=function(){body.textContent='';body.append(el('h2',T('Confidentialité','Privacy')));P.forEach(function(x){body.append(el('p',T(x[0],x[1])))});ok.textContent=T('Fermer','Close');dlg.showModal()};
function labels(){PAGES.forEach(function(d,i){var b=dock.children[i];b.textContent='';b.append(el('b',d[1]),T(d[2],d[3]))});
 start.textContent=T('Programmer ICI','Schedule HERE');priv.textContent=T('🔒 Confidentialité','🔒 Privacy')}
labels();$('lang').addEventListener('click',function(){setTimeout(labels)});
go(document.body.classList.contains('kid')?'kid':'home');
})();
