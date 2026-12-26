/* Complément pour les navigateurs anciens (Android 4.4 : Chrome 81, Firefox 68) */
[Element,Document,DocumentFragment].forEach(function(T){
  if(!T.prototype.replaceChildren)T.prototype.replaceChildren=function(){
    while(this.firstChild)this.removeChild(this.firstChild);
    this.append.apply(this,arguments);
  };
});
