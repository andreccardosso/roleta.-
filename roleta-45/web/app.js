(function(){
'use strict';
var R=window.Roleta45,store=null,mem={};
try{store=window.localStorage;store.getItem('x');}catch(e){store=null;}
if(!store)store={getItem:function(k){return k in mem?mem[k]:null;},setItem:function(k,v){mem[k]=v;}};
var data=R.load(store),$=function(id){return document.getElementById(id);},board=$('board'),results=$('results'),hist=$('history'),btns={};
function el(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e;}
for(var n=0;n<=36;n++)(function(n){var b=el('button','n '+R.colorOf(n),String(n));b.type='button';b.setAttribute('aria-label','Número '+n);b.addEventListener('click',function(){data=R.select(data,n);persist();render();});btns[n]=b;board.appendChild(b);})(n);
function persist(){R.save(store,data);}
function changeAdjustment(delta){data=R.setAdjustment(data,data.adjustment+delta);persist();render();}
$('minus').addEventListener('click',function(){changeAdjustment(-1);});
$('plus').addEventListener('click',function(){changeAdjustment(1);});
function render(){
 $('adjustment').textContent=(data.adjustment>=0?'+':'')+data.adjustment;
 $('adjust-value').textContent=(data.adjustment>=0?'+':'')+data.adjustment;
 var last=data.history.length?data.history[data.history.length-1]:null;
 $('last').textContent=last?last.input:'—';$('undo').disabled=!data.history.length;
 results.textContent='';Object.keys(btns).forEach(function(k){btns[k].classList.remove('sel','hit','hit-next');});
 if(!last){results.appendChild(el('div','card empty','Toque no número que acabou de sair'));}
 else{
  btns[last.input].classList.add('sel');btns[last.result].classList.add('hit');btns[last.nextResult].classList.add('hit-next');
  var c=el('div','card result-card');
  c.appendChild(el('div','calculation','Fórmula: 4,5 ÷ 2 − 15 − '+last.input+' '+(last.adjustment>=0?'+ ':'− ')+Math.abs(last.adjustment)));
  c.appendChild(el('div','op','1ª aplicação da fórmula'));
  c.appendChild(el('div','num '+R.colorOf(last.result),String(last.result)));
  c.appendChild(el('div','deg','Primeiro resultado'));
  c.appendChild(el('div','calculation','Agora a fórmula é aplicada novamente usando '+last.result+' como entrada, com o mesmo ajuste '+(last.adjustment>=0?'+':'')+last.adjustment));
  c.appendChild(el('div','op','2ª aplicação automática'));
  c.appendChild(el('div','num '+R.colorOf(last.nextResult),String(last.nextResult)));
  c.appendChild(el('div','deg','Segundo resultado'));
  c.appendChild(el('div','deg','Em cada etapa: valor absoluto, casas decimais descartadas e conversão módulo 37'));
  results.appendChild(c);
 }
 $('hcount').textContent=data.history.length?'('+data.history.length+')':'';
 hist.textContent='';
 data.history.slice(-40).reverse().forEach(function(x){var li=el('li');li.appendChild(el('b',null,String(x.input)));li.appendChild(document.createTextNode(' → '+x.result+' → '+x.nextResult+' · ajuste '+(x.adjustment>=0?'+':'')+x.adjustment));hist.appendChild(li);});
}
$('undo').addEventListener('click',function(){data=R.undo(data);persist();render();});
$('restart').addEventListener('click',function(){if(!window.confirm('Limpar o histórico de cálculos? O ajuste será mantido.'))return;data=R.clear(data);persist();render();});
persist();render();
})();
