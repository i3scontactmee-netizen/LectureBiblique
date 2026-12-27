/* Mémo et Projet : enregistrés dans la base pour chaque compte. L'appareil garde une copie pour le mode hors connexion. */
(function(){
var $=function(i){return document.getElementById(i)},busy=false;
var etat=document.createElement('p');etat.className='etat';var etat2=etat.cloneNode();
$('memo').append(etat);$('projet').append(etat2);
function dire(f,e){etat.textContent=etat2.textContent=LANG==='en'?e:f}
function redessiner(){$('adlg').dispatchEvent(new Event('close'))}
/* Fusion sans perte : ce qui est en ligne, plus ce qui n'existe que sur l'appareil */
function fusion(a,b){var vus=a.map(function(x){return JSON.stringify(x)});return a.concat(b.filter(function(x){return vus.indexOf(JSON.stringify(x))<0}))}
async function synchro(kind,lire){
 var u=S.acct.username;S[kind]=S[kind]||{};S.sync=S.sync||{};
 var m=S.sync[u+':'+kind]=S.sync[u+':'+kind]||{v:0,last:'[]'};
 var local=JSON.stringify(S[kind][u]||[]),modifie=local!==m.last;
 if(!modifie&&!lire)return;
 if(modifie){
  try{var r=await api('POST','/api/data',{kind:kind,v:m.v,data:local});m.v=r.v;m.last=local;save()}
  catch(e){if(e.status!==409)throw e;var d=await api('GET','/api/data?kind='+kind);
   S[kind][u]=fusion(JSON.parse(d.data),S[kind][u]||[]);m.v=d.v;m.last=d.data;save();redessiner()}
 }else{
  var s=await api('GET','/api/data?kind='+kind);
  if(s.v!==m.v&&JSON.stringify(S[kind][u]||[])===local){S[kind][u]=JSON.parse(s.data);m.v=s.v;m.last=s.data;save();redessiner()}
 }
}
async function tout(lire){
 if(busy||!S.acct)return;busy=true;
 try{await synchro('memo',lire);await synchro('proj',lire);dire('✓ Enregistré dans votre compte','✓ Saved to your account')}
 catch(e){dire('⏳ En attente : '+e.message,'⏳ Waiting: '+e.message)}
 busy=false}
setInterval(function(){tout(false)},2000);
['memo','projet'].forEach(function(i){$(i).addEventListener('toggle',function(){if($(i).open)tout(true)})});
addEventListener('online',function(){tout(true)});
$('adlg').addEventListener('close',function(){if(!busy)setTimeout(function(){tout(true)},300)});
tout(true);
})();
