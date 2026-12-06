// APK Android usa esta mesma interface local e funciona offline.
(function(){
'use strict';
var R=window.Roleta45,store=null,mem={};
try{store=window.localStorage;store.getItem('x');}catch(e){store=null;}
if(!store)store={getItem:function(k){return k in mem?mem[k]:null;},setItem:function(k,v){mem[k]=v;}};
var data=R.load(store),$=function(id){return document.getElementById(id);},board=$('board'),results=$('results'),hist=$('history'),btns={};
function el(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e;}
function signed(n){return (n>=0?'+':'')+n;}
function persist(){R.save(store,data);}
function changeAdjustment(delta){data=R.setAdjustment(data,data.adjustment+delta);persist();render();}
for(var n=0;n<=36;n++)(function(n){var b=el('button','n '+R.colorOf(n),String(n));b.type='button';b.setAttribute('aria-label','Número '+n);b.addEventListener('click',function(){data=R.select(data,n);persist();render();});btns[n]=b;board.appendChild(b);})(n);
function renderTable(){
 var body=$('race-body');body.textContent='';
 var original=R.getOriginalPairs(),active=data.activePairs;
 for(var i=0;i<original.length;i++){
  var tr=el('tr');tr.appendChild(el('td',null,String(i+1)));
  tr.appendChild(el('td','race-pair',original[i][0]+' – '+original[i][1]));
  tr.appendChild(el('td','race-pair active-pair',active[i][0]+' – '+active[i][1]));
  body.appendChild(tr);
 }
 $('race-shift').textContent=signed(data.activeOffset)+' posições';
 var missing=null;
 for(var k=0;k<=36;k++)if(R.findPartner(active,k)===null){missing=k;break;}
 $('race-missing').textContent=missing===null?'':('Número fora dos pares nesta conversão: '+missing);
}
function formatRaw(n){return (n<0?'−':'')+Math.abs(n).toFixed(2).replace('.',',');}
function render(){
 var last=data.history.length?data.history[data.history.length-1]:null;
 $('last').textContent=last?last.input:'—';
 $('adjustment').textContent=signed(data.adjustment); 
 $('zero-value').value=String(data.zero);
 $('adjust-value').textContent=signed(data.adjustment);
 $('undo').disabled=!data.history.length;
 results.textContent='';
 Object.keys(btns).forEach(function(k){btns[k].classList.remove('sel','hit');});
 if(!last){results.appendChild(el('div','card empty','Toque no número que acabou de sair'));}
 else{
  btns[last.input].classList.add('sel');
  btns[last.result].classList.add('hit');
  var normalRaw=4.5/2-15-last.input;
  var c=el('div','card result-card');
  c.appendChild(el('div','calculation','Fórmula normal: 4,5 ÷ 2 − 15 − '+last.input+' = '+formatRaw(normalRaw)+' → '+last.normalMagnitude));
  c.appendChild(el('div','calculation','Fórmula ajustada: 4,5 ÷ 2 − 15 − '+last.input+' '+(last.adjustment>=0?'+ ':'− ')+Math.abs(last.adjustment)+' = '+formatRaw(last.raw)+' → '+last.adjustedMagnitude));
  c.appendChild(el('div','op','Diferença entre os resultados: '+last.difference));
  c.appendChild(el('div','deg','NÚMERO DA JOGADA'));
  c.appendChild(el('div','num '+R.colorOf(last.result),String(last.result)));
  var originalPairs=R.getOriginalPairs(),pairIndex=-1;
  for(var pi=0;pi<originalPairs.length;pi++){
   if(originalPairs[pi][0]===last.result||originalPairs[pi][1]===last.result){pairIndex=pi;break;}
  }
  if(pairIndex>=0){
   var normalPair=originalPairs[pairIndex],convertedPair=data.activePairs[pairIndex];
   var halfPair=[Math.trunc(convertedPair[0]/2),Math.trunc(convertedPair[1]/2)];
   var quarterPair=[Math.trunc(halfPair[0]/2),Math.trunc(halfPair[1]/2)];
   var eightNumbers=normalPair.concat(convertedPair,halfPair,quarterPair);
   // Mantém todos os números como calculados e altera somente
   // a última ocorrência repetida da sequência de oito números.
   var lastRepeatedIndex=-1;
   for(var ni=0;ni<eightNumbers.length;ni++){
    if(eightNumbers.indexOf(eightNumbers[ni])!==ni)lastRepeatedIndex=ni;
   }
   if(lastRepeatedIndex>=0){
    var usedNumbers={};
    for(var ni=0;ni<eightNumbers.length;ni++){
     if(ni!==lastRepeatedIndex)usedNumbers[eightNumbers[ni]]=true;
    }
    var candidate=eightNumbers[lastRepeatedIndex];
    while(usedNumbers[candidate])candidate=(candidate+1)%37;
    eightNumbers[lastRepeatedIndex]=candidate;
   }
   c.appendChild(el('div','deg','LISTA DE 8 NÚMEROS'));
   var sequence=el('div','number-sequence');
   eightNumbers.forEach(function(value,index){
    sequence.appendChild(el('span','sequence-number',String(value)));
   });
   c.appendChild(sequence);
  }else{
   c.appendChild(el('div','deg','Consulta à Tabela Race: sem cruzamento'));
  }
  results.appendChild(c);
 }
 $('hcount').textContent=data.history.length?'('+data.history.length+')':'';
 hist.textContent='';
 data.history.slice(-40).reverse().forEach(function(x,index){var round=data.history.length-index;var li=el('li');li.appendChild(el('b',null,String(x.input)));li.appendChild(document.createTextNode(' · normal '+x.normalMagnitude+' · ajustada '+x.adjustedMagnitude+' · diferença '+x.difference+' · jogada '+x.result+' · par '+(x.connection===null?'sem par':x.connection)+' · consulta '+round));hist.appendChild(li);});
 renderTable();
}
$('minus').addEventListener('click',function(){changeAdjustment(-1);});
$('plus').addEventListener('click',function(){changeAdjustment(1);});
$('undo').addEventListener('click',function(){data=R.undo(data);persist();render();});
$('restart').addEventListener('click',function(){if(!window.confirm('Limpar o histórico? A tabela e o ajuste atuais serão mantidos.'))return;data=R.clear(data);persist();render();});
$('zero-value').addEventListener('change',function(){var v=Number(this.value);if(!Number.isInteger(v)||v<0||v>36){this.value=String(data.zero);return;}data=R.setZero(data,v);persist();render();});
$('reset-table').addEventListener('click',function(){if(!window.confirm('Restaurar a Tabela Race original e manter o ajuste atual?'))return;data=R.resetTable(data);persist();render();});
persist();render();
})();
