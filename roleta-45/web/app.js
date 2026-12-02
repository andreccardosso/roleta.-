(function(){
'use strict';
var R=window.Roleta45,store=null;
try{store=window.localStorage;store.getItem('x');}catch(e){store=null;}
var mem={};if(!store)store={getItem:function(k){return k in mem?mem[k]:null;},setItem:function(k,v){mem[k]=v;}};
var data=R.load(store),$=function(id){return document.getElementById(id);},board=$('board'),results=$('results'),hist=$('history');
function fmtDeg(d){return(Math.round(d*100)/100).toFixed(2).replace('.',',')+'°';}
function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e;}
var btns={};
for(var n=0;n<=36;n++)(function(n){var b=el('button','n '+R.colorOf(n),String(n));b.type='button';b.setAttribute('aria-label','Número '+n);b.addEventListener('click',function(){choose(n);});btns[n]=b;board.appendChild(b);})(n);
function choose(n){data=R.select(data,n);R.save(store,data);render();if(navigator.vibrate){try{navigator.vibrate(15);}catch(e){}}}
function renderResults(entry){
 results.textContent='';Object.keys(btns).forEach(function(k){btns[k].classList.remove('sel','hit');});
 if(!entry){results.appendChild(el('div','card empty','Toque no número que acabou de sair'));return;}
 btns[entry.n].classList.add('sel');
 entry.picks.forEach(function(p){
  var c=el('div','card');c.appendChild(el('div','point','PONTO '+p.point+' · '+p.targetDeg+'°'));
  var num=el('div','num '+R.colorOf(p.result),String(p.result));num.style.background=({red:'var(--red)',black:'var(--black)',green:'var(--green)'})[R.colorOf(p.result)];c.appendChild(num);
  c.appendChild(el('div','deg','Ângulo real: '+fmtDeg(p.actualDeg)));c.appendChild(el('div','delta','Diferença: '+fmtDeg(p.differenceDeg)));results.appendChild(c);btns[p.result].classList.add('hit');
 });
}
function render(){
 var h=data.history,last=h.length?h[h.length-1]:null;$('last').textContent=last?last.n:'—';$('undo').disabled=!h.length;renderResults(last);
 $('hcount').textContent=h.length?'('+h.length+')':'';hist.textContent='';
 h.slice(-30).reverse().forEach(function(entry){var li=el('li');li.appendChild(el('b',null,String(entry.n)));li.appendChild(document.createTextNode(' → '+entry.picks.map(function(p){return p.point+': '+p.result;}).join(' · ')));hist.appendChild(li);});
}
$('undo').addEventListener('click',function(){data=R.undo(data);R.save(store,data);render();});
R.save(store,data);render();
})();
