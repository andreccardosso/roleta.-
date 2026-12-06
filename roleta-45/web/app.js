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
   // Corrige somente a última ocorrência repetida dos oito números.
   // Os outros sete valores permanecem exatamente como foram calculados.
   eightNumbers=R.fixLastRepeated(eightNumbers).numbers;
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

/* ===== Nova calculadora: tabelas horária e anti-horária a partir do 20 ===== */
var pairKey='roleta45:pair-analysis:v1',pairHistory=[];
try{var savedPairs=JSON.parse(store.getItem(pairKey)||'[]');if(Array.isArray(savedPairs))pairHistory=savedPairs;}catch(e){}
var pairCurrent=pairHistory.length?pairHistory[pairHistory.length-1].calculation:null;
function savePairHistory(){try{store.setItem(pairKey,JSON.stringify(pairHistory.slice(-100)));}catch(e){}}
function pairFormat(n){return (n<0?'−':'')+Math.abs(n).toFixed(4).replace('.',',');}
function pairDirectionCard(title,data){
 var card=el('article','pair-result-card');
 card.appendChild(el('h3',null,title));
 card.appendChild(el('div','pair-meta','Posição do primeiro: '+data.firstPosition+' · posição do segundo: '+data.secondPosition+' · distância: '+data.distance));
 card.appendChild(el('div','pair-formula','360 ÷ 37 ÷ 1 − 2,7 × '+data.distance+' = '+pairFormat(data.raw)));
 card.appendChild(el('div','pair-meta','Inteiro sem decimais: '+data.integer+' · passos usados: '+data.steps));
 var center=el('div','pair-center');center.appendChild(el('b',null,String(data.center)));center.appendChild(el('span',null,'Número previsto\n13 números na cobertura'));card.appendChild(center);
 var zone=el('div','pair-coverage');
 data.coverage.forEach(function(n,i){zone.appendChild(el('span',i===6?'center':'',String(n)));});
 card.appendChild(zone);
 return card;
}
function renderPairTables(){
 var tables=R.getPositionTables();
 [['pair-table-clockwise',tables.clockwise],['pair-table-anticlockwise',tables.anticlockwise]].forEach(function(pair){
  var body=$(pair[0]);body.textContent='';
  pair[1].forEach(function(n,i){var tr=el('tr');tr.appendChild(el('td',null,String(i)));tr.appendChild(el('td',null,String(n)));body.appendChild(tr);});
 });
}
function renderPairOutput(calculation){
 var out=$('pair-output');out.textContent='';
 if(!calculation){out.appendChild(el('p','pair-empty','Digite os dois números para ver as posições, a fórmula e as duas coberturas.'));return;}
 out.appendChild(pairDirectionCard('Sentido horário',calculation.clockwise));
 out.appendChild(pairDirectionCard('Sentido anti-horário',calculation.anticlockwise));
}
function renderPairHistory(){
 var list=$('pair-history-list');list.textContent='';
 if(!pairHistory.length){list.appendChild(el('li','pair-empty','Nenhuma rodada calculada.'));return;}
 pairHistory.slice(-25).reverse().forEach(function(item,index){
  var li=el('li'),round=pairHistory.length-index;
  li.appendChild(el('b',null,'#'+round+' · '+item.first+' – '+item.second));
  if(item.result===null||item.result===undefined){li.appendChild(document.createTextNode(' · aguardando resultado'));}
  else{
   var hits=[];if(item.clockwiseHit)hits.push('horário');if(item.anticlockwiseHit)hits.push('anti-horário');
   li.appendChild(document.createTextNode(' · saiu '+item.result+' · '+(hits.length?'bateu: '+hits.join(' e '):'não bateu nas coberturas')));
  }
  list.appendChild(li);
 });
}
function calculatePairFromInputs(){
 var firstRaw=$('pair-first').value.trim(),secondRaw=$('pair-second').value.trim(),first=Number(firstRaw),second=Number(secondRaw),err=$('pair-error');
 err.hidden=true;err.textContent='';
 if(firstRaw===''||secondRaw===''||!Number.isInteger(first)||first<0||first>36||!Number.isInteger(second)||second<0||second>36){err.textContent='Informe dois números inteiros de 0 a 36.';err.hidden=false;return;}
 try{
  pairCurrent=R.calculatePair(first,second);
  pairHistory.push({first:first,second:second,calculation:pairCurrent,result:null,clockwiseHit:null,anticlockwiseHit:null});
  pairHistory=pairHistory.slice(-100);savePairHistory();renderPairOutput(pairCurrent);renderPairHistory();
  $('pair-result').value='';$('pair-check').disabled=false;$('pair-check-message').textContent='Aguardando o resultado da roleta.';$('pair-check-message').className='';
 }catch(e){err.textContent=e.message||'Não foi possível calcular esse par.';err.hidden=false;}
}
$('pair-calculate').addEventListener('click',calculatePairFromInputs);
['pair-first','pair-second'].forEach(function(id){$(id).addEventListener('keydown',function(e){if(e.key==='Enter')calculatePairFromInputs();});});
$('pair-check').addEventListener('click',function(){
 var resultRaw=$('pair-result').value.trim(),result=Number(resultRaw),message=$('pair-check-message');
 if(!pairCurrent||resultRaw===''||!Number.isInteger(result)||result<0||result>36){message.textContent='Digite um resultado inteiro de 0 a 36.';message.className='bad';return;}
 var checked=R.verifyPairResult(pairCurrent,result),last=pairHistory[pairHistory.length-1];
 if(!last||last.calculation.first!==pairCurrent.first||last.calculation.second!==pairCurrent.second){message.textContent='Calcule novamente o par antes de conferir.';message.className='bad';return;}
 last.result=result;last.clockwiseHit=checked.clockwise;last.anticlockwiseHit=checked.anticlockwise;savePairHistory();renderPairHistory();
 if(checked.clockwise||checked.anticlockwise){
  var hits=[];if(checked.clockwise)hits.push('horário');if(checked.anticlockwise)hits.push('anti-horário');
  message.textContent='BATEU! Número '+result+' na cobertura '+hits.join(' e ')+'.';message.className='good';
 }else{message.textContent='Não bateu em nenhuma das duas coberturas de 13 números.';message.className='bad';}
});
$('pair-clear').addEventListener('click',function(){
 if(!window.confirm('Limpar o histórico desta fórmula?'))return;
 pairHistory=[];pairCurrent=null;savePairHistory();renderPairOutput(null);renderPairHistory();$('pair-check').disabled=true;$('pair-check-message').textContent='';
});
renderPairTables();renderPairOutput(pairCurrent);renderPairHistory();$('pair-check').disabled=!pairCurrent;

persist();render();
})();
