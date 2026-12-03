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
function render(){
 var last=data.history.length?data.history[data.history.length-1]:null;
 $('last').textContent=last?last.input:'—';
 $('adjustment').textContent=signed(data.adjustment);
 $('adjust-value').textContent=signed(data.adjustment);
 $('undo').disabled=!data.history.length;
 results.textContent='';
 Object.keys(btns).forEach(function(k){btns[k].classList.remove('sel','hit');});
 if(!last){results.appendChild(el('div','card empty','Toque no número que acabou de sair'));}
 else{
  btns[last.input].classList.add('sel');
  btns[last.result].classList.add('hit');
  var c=el('div','card result-card');
  c.appendChild(el('div','calculation','Fórmula: 4,5 ÷ 2 − 15 − '+last.input+' '+(last.adjustment>=0?'+ ':'− ')+Math.abs(last.adjustment)));
  c.appendChild(el('div','op','Resultado da fórmula: '+last.result+' (parte decimal descartada)'));
  c.appendChild(el('div','deg','Tabela Race: '+last.input+' → '+last.convertedInput));
  c.appendChild(el('div','num '+(last.connection===null?'black':R.colorOf(last.connection)),last.connection===null?'—':String(last.connection)));
  c.appendChild(el('div','deg',last.connection===null?'Número convertido fora dos pares':'Conexão atual na Tabela Race'));
  results.appendChild(c);
 }
 $('hcount').textContent=data.history.length?'('+data.history.length+')':'';
 hist.textContent='';
 data.history.slice(-40).reverse().forEach(function(x,index){var round=data.history.length-index;var li=el('li');li.appendChild(el('b',null,String(x.input)));li.appendChild(document.createTextNode(' → fórmula '+x.result+' · Race '+x.convertedInput+' → '+(x.connection===null?'sem par':x.connection)+' · consulta '+round));hist.appendChild(li);});
 renderTable();
}
$('minus').addEventListener('click',function(){changeAdjustment(-1);});
$('plus').addEventListener('click',function(){changeAdjustment(1);});
$('undo').addEventListener('click',function(){data=R.undo(data);persist();render();});
$('restart').addEventListener('click',function(){if(!window.confirm('Limpar o histórico? A tabela e o ajuste atuais serão mantidos.'))return;data=R.clear(data);persist();render();});
$('reset-table').addEventListener('click',function(){if(!window.confirm('Restaurar a Tabela Race original e manter o ajuste atual?'))return;data=R.resetTable(data);persist();render();});
persist();render();
})();
