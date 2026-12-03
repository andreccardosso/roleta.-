'use strict';
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.Roleta45=factory();})(typeof self!=='undefined'?self:this,function(){
'use strict';
var KEY='roleta45:formula:v1',DEFAULT_ADJUSTMENT=5;
var ORIGINAL_PAIRS=[[28,21],[6,33],[19,9],[17,18],[22,4],[29,25],[12,2],[15,16],[35,8],[26,23],[24,0],[3,30],[32,5],[1,11],[36,14],[13,31],[7,27],[20,34]];
function mod37(n){return ((n%37)+37)%37;}
// O ajuste altera a lista pela diferença entre os módulos inteiros das duas fórmulas.
// Para ajustes inteiros, essa diferença é exatamente -ajuste: +5 desloca 5 posições para trás.
function offsetForAdjustment(adjustment){return -adjustment;}
function shiftNumber(n,offset){return mod37(n+offset);}
function shiftPairs(pairs,offset){return pairs.map(function(pair){return [shiftNumber(pair[0],offset),shiftNumber(pair[1],offset)];});}
function findPartner(pairs,n){for(var i=0;i<pairs.length;i++){if(pairs[i][0]===n)return pairs[i][1];if(pairs[i][1]===n)return pairs[i][0];}return null;}
function calculate(n,adjustment){
 if(!Number.isInteger(n)||n<0||n>36)throw new RangeError('Número deve estar entre 0 e 36');
 var normalRaw=4.5/2-15-n;
 var adjustedRaw=normalRaw+adjustment;
 var normalInteger=Math.trunc(normalRaw);
 var integer=Math.trunc(adjustedRaw);
 return {input:n,adjustment:adjustment,normalRaw:normalRaw,normalInteger:normalInteger,raw:adjustedRaw,integer:integer,result:mod37(integer),normalMagnitude:Math.abs(normalInteger),adjustedMagnitude:Math.abs(integer)};
}
function makeEntry(n,adjustment,activePairs,activeOffset){
 var formula=calculate(n,adjustment);
 var convertedInput=shiftNumber(n,activeOffset);
 return {input:n,adjustment:adjustment,raw:formula.raw,integer:formula.integer,result:formula.result,normalMagnitude:formula.normalMagnitude,adjustedMagnitude:formula.adjustedMagnitude,tableShift:activeOffset,convertedInput:convertedInput,connection:findPartner(activePairs,convertedInput)};
}
function initialState(adjustment,history){
 var offset=offsetForAdjustment(adjustment);
 var pairs=shiftPairs(ORIGINAL_PAIRS,offset);
 return {adjustment:adjustment,activeOffset:offset,activePairs:pairs,history:(history||[]).map(function(item){return makeEntry(item.input,adjustment,pairs,offset);})};
}
function load(storage){
 try{
  var x=JSON.parse(storage.getItem(KEY)||'null');
  if(x&&Array.isArray(x.history)){
   var adjustment=Number.isInteger(x.adjustment)?x.adjustment:DEFAULT_ADJUSTMENT;
   // Reconstrói a tabela a partir da original para corrigir conversões salvas pela regra antiga.
   return initialState(adjustment,x.history);
  }
 }catch(e){}
 return initialState(DEFAULT_ADJUSTMENT,[]);
}
function save(storage,data){try{storage.setItem(KEY,JSON.stringify(data));return true;}catch(e){return false;}}
function select(data,n){
 var entry=makeEntry(n,data.adjustment,data.activePairs,data.activeOffset);
 return {adjustment:data.adjustment,activeOffset:data.activeOffset,activePairs:data.activePairs,history:data.history.concat([entry]).slice(-500)};
}
function setAdjustment(data,value){
 if(!Number.isInteger(value))return data;
 var nextOffset=offsetForAdjustment(value);
 var delta=nextOffset-data.activeOffset;
 var pairs=shiftPairs(data.activePairs,delta);
 return {adjustment:value,activeOffset:nextOffset,activePairs:pairs,history:data.history.map(function(item){return makeEntry(item.input,value,pairs,nextOffset);})};
}
function undo(data){return data.history.length?{adjustment:data.adjustment,activeOffset:data.activeOffset,activePairs:data.activePairs,history:data.history.slice(0,-1)}:data;}
function clear(data){return {adjustment:data.adjustment,activeOffset:data.activeOffset,activePairs:data.activePairs,history:[]};}
function resetTable(data){return initialState(data.adjustment,[]);}
function colorOf(n){var reds=[1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36];return n===0?'green':reds.indexOf(n)>=0?'red':'black';}
function getOriginalPairs(){return ORIGINAL_PAIRS.map(function(pair){return pair.slice();});}
return {KEY:KEY,DEFAULT_ADJUSTMENT:DEFAULT_ADJUSTMENT,ORIGINAL_PAIRS:ORIGINAL_PAIRS,mod37:mod37,offsetForAdjustment:offsetForAdjustment,shiftNumber:shiftNumber,shiftPairs:shiftPairs,findPartner:findPartner,calculate:calculate,makeEntry:makeEntry,load:load,save:save,select:select,setAdjustment:setAdjustment,undo:undo,clear:clear,resetTable:resetTable,colorOf:colorOf,getOriginalPairs:getOriginalPairs};
});