(function(){
 'use strict';
 var R=window.Roleta45,$=function(id){return document.getElementById(id);},storage=null,memory={};
 try{storage=window.localStorage;storage.getItem('roleta45-test');}catch(e){storage=null;}
 if(!storage)storage={getItem:function(k){return Object.prototype.hasOwnProperty.call(memory,k)?memory[k]:null;},setItem:function(k,v){memory[k]=String(v);}};
 var history=[];
 try{var saved=JSON.parse(storage.getItem(R.HISTORY_KEY)||'[]');if(Array.isArray(saved))history=saved.filter(function(item){return item&&item.calculation&&item.calculation.clockwise&&item.calculation.anticlockwise;}).slice(-100);}catch(e){history=[];}
 var current=history.length?history[history.length-1].calculation:null;
 function el(tag,cls,txt){var node=document.createElement(tag);if(cls)node.className=cls;if(txt!==undefined)node.textContent=txt;return node;}
 function save(){try{storage.setItem(R.HISTORY_KEY,JSON.stringify(history.slice(-100)));}catch(e){}}
 function fmt(n){return (n<0?'−':'')+Math.abs(n).toFixed(4).replace('.',',');}
 function renderTables(){
  var t=R.getPositionTables();
  [['pair-table-clockwise',t.clockwise],['pair-table-anticlockwise',t.anticlockwise]].forEach(function(entry){
   var body=$(entry[0]);body.textContent='';
   entry[1].forEach(function(n,i){var tr=el('tr',i===0?'start-row':'');tr.appendChild(el('td',null,String(i)));tr.appendChild(el('td',null,String(n)));body.appendChild(tr);});
  });
 }
 function directionCard(label,d){
  var card=el('article','direction-card');
  card.appendChild(el('h3',null,label));
  card.appendChild(el('p','positions','Posição do primeiro: '+d.firstPosition+' · posição do segundo: '+d.secondPosition));
  card.appendChild(el('p','positions','Distância entre posições: '+d.distance));
  card.appendChild(el('p','formula-line','360 ÷ 37 ÷ 1 − 2,7 × '+d.distance+' = '+fmt(d.raw)));
  card.appendChild(el('p','positions','Inteiro sem decimais: '+d.integer+' · passos: '+d.steps));
  var predicted=el('div','predicted');
  predicted.appendChild(el('b',null,String(d.center)));
  predicted.appendChild(el('span',null,'PREVISÃO · 13 NÚMEROS'));
  card.appendChild(predicted);
  var cover=el('div','coverage');
  d.coverage.forEach(function(n,i){var cell=el('span',i===6?'center':'',String(n));cell.classList.add(R.colorOf(n));cover.appendChild(cell);});
  card.appendChild(cover);
  return card;
 }
 function renderOutput(calculation){
  var out=$('pair-output');out.textContent='';
  if(!calculation){out.appendChild(el('p','empty','Aguardando os dois números.'));return;}
  out.appendChild(directionCard('Sentido horário',calculation.clockwise));
  out.appendChild(directionCard('Sentido anti-horário',calculation.anticlockwise));
 }
 function renderHistory(){
  var list=$('pair-history-list');list.textContent='';
  if(!history.length){list.appendChild(el('li','empty','Nenhuma rodada registrada.'));return;}
  history.slice(-30).reverse().forEach(function(item){
   var li=el('li','history-item');
   li.appendChild(el('b',null,item.first+' → '+item.second));
   if(item.result===null||item.result===undefined){li.appendChild(el('span',null,' · aguardando resultado'));}
   else{
    var hits=[];if(item.clockwiseHit)hits.push('horário');if(item.anticlockwiseHit)hits.push('anti-horário');
    li.appendChild(el('span',hits.length?'hit-text':'miss-text',' · saiu '+item.result+' · '+(hits.length?'bateu: '+hits.join(' e '):'não bateu')));
   }
   list.appendChild(li);
  });
 }
 function calculate(){
  var a=$('pair-first').value.trim(),b=$('pair-second').value.trim(),first=Number(a),second=Number(b),error=$('pair-error');
  error.hidden=true;error.textContent='';
  if(a===''||b===''||!R.validNumber(first)||!R.validNumber(second)){error.textContent='Digite dois números inteiros de 0 a 36.';error.hidden=false;return;}
  try{
   current=R.calculatePair(first,second);
   history.push({first:first,second:second,calculation:current,result:null,clockwiseHit:null,anticlockwiseHit:null});
   history=history.slice(-100);save();renderOutput(current);renderHistory();
   $('pair-result').value='';$('pair-check').disabled=false;
   $('pair-check-message').textContent='Aguardando o próximo resultado.';$('pair-check-message').className='';
  }catch(e){error.textContent=e.message||'Erro ao calcular.';error.hidden=false;}
 }
 $('mirror-open').addEventListener('click',function(){
  var panel=$('mirror-panel'),opening=panel.hidden;
  panel.hidden=!opening;
  $('mirror-open').setAttribute('aria-expanded',String(opening));
  if(opening)$('mirror-number').focus();
 });
 function consultMirror(){
  var raw=$('mirror-number').value.trim(),answer=$('mirror-answer');
  if(raw===''||!R.validNumber(Number(raw))){answer.textContent='Digite um número inteiro de 0 a 36.';answer.className='mirror-answer invalid';return;}
  var chosen=Number(raw),converted=R.mirrorNumber(chosen);
  answer.textContent='O número '+chosen+' é quem?  '+converted;
  answer.className='mirror-answer has-result';
 }
 $('mirror-check').addEventListener('click',consultMirror);
 $('mirror-number').addEventListener('keydown',function(e){if(e.key==='Enter')consultMirror();});
 $('pair-calculate').addEventListener('click',calculate);
 ['pair-first','pair-second'].forEach(function(id){$(id).addEventListener('keydown',function(e){if(e.key==='Enter')calculate();});});
 $('pair-check').addEventListener('click',function(){
  var raw=$('pair-result').value.trim(),result=Number(raw),message=$('pair-check-message');
  if(!current||raw===''||!R.validNumber(result)){message.textContent='Digite um resultado inteiro de 0 a 36.';message.className='miss-text';return;}
  var last=history[history.length-1];
  if(!last||last.calculation.first!==current.first||last.calculation.second!==current.second){message.textContent='Calcule novamente o par antes de conferir.';message.className='miss-text';return;}
  var checked=R.verifyPairResult(current,result);
  last.result=result;last.clockwiseHit=checked.clockwise;last.anticlockwiseHit=checked.anticlockwise;save();renderHistory();
  if(checked.clockwise||checked.anticlockwise){
   var hits=[];if(checked.clockwise)hits.push('horário');if(checked.anticlockwise)hits.push('anti-horário');
   message.textContent='ACERTOU! O '+result+' está na cobertura '+hits.join(' e ')+'.';message.className='hit-text';
  }else{message.textContent='Não bateu em nenhuma das duas coberturas.';message.className='miss-text';}
 });
 $('pair-clear').addEventListener('click',function(){
  if(!window.confirm('Apagar o histórico desta estratégia?'))return;
  history=[];current=null;save();renderOutput(null);renderHistory();$('pair-check').disabled=true;$('pair-check-message').textContent='';$('pair-result').value='';
 });
 renderTables();renderOutput(current);renderHistory();$('pair-check').disabled=!current;
})();
