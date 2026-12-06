'use strict';
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.Roleta45=factory();})(typeof self!=='undefined'?self:this,function(){
'use strict';
var KEY='roleta45:formula:v1',DEFAULT_ADJUSTMENT=5,DEFAULT_ZERO=0;
var WHEEL=[0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26];
var ORIGINAL_PAIRS=[[28,21],[6,33],[19,9],[17,18],[22,4],[29,25],[12,2],[15,16],[35,8],[26,23],[24,0],[3,30],[32,5],[1,11],[36,14],[13,31],[7,27],[20,34]];
function mod37(n){return ((n%37)+37)%37;}
function convertNumber(n,zero){var ni=WHEEL.indexOf(n),zi=WHEEL.indexOf(zero);return WHEEL[mod37(ni-zi)];}
function convertPairs(pairs,zero){return pairs.map(function(p){return [convertNumber(p[0],zero),convertNumber(p[1],zero)];});}
function offsetForAdjustment(){return 0;}
function shiftNumber(n,offset){return mod37(n+offset);}
function shiftPairs(pairs,offset){return pairs.map(function(pair){return [shiftNumber(pair[0],offset),shiftNumber(pair[1],offset)];});}
function findPartner(pairs,n){for(var i=0;i<pairs.length;i++){if(pairs[i][0]===n)return pairs[i][1];if(pairs[i][1]===n)return pairs[i][0];}return null;}
function fixLastRepeated(numbers){
 var result=numbers.slice(),used=Object.create(null),adjustedIndices=[];
 for(var i=0;i<result.length;i++){
  var candidate=result[i],attempts=0;
  while(used[candidate]&&attempts<37){candidate=mod37(candidate+1);attempts++;}
  if(attempts>=37)throw new Error('Não foi possível eliminar todas as repetições dos números.');
  if(candidate!==result[i]){result[i]=candidate;adjustedIndices.push(i);}
  used[candidate]=true;
 }
 return {numbers:result,adjustedIndex:adjustedIndices.length?adjustedIndices[adjustedIndices.length-1]:-1,adjustedIndices:adjustedIndices};
}
function calculate(n,adjustment){
 if(!Number.isInteger(n)||n<0||n>36)throw new RangeError('Número deve estar entre 0 e 36');
 var normalRaw=4.5/2-15-n,adjustedRaw=normalRaw+adjustment;
 var normalInteger=Math.trunc(normalRaw),integer=Math.trunc(adjustedRaw);
 var normalMagnitude=Math.abs(normalInteger),adjustedMagnitude=Math.abs(integer);
 var difference=Math.abs(normalMagnitude-adjustedMagnitude),playable=mod37(adjustedMagnitude);
 return {input:n,adjustment:adjustment,normalRaw:normalRaw,normalInteger:normalInteger,raw:adjustedRaw,integer:integer,normalMagnitude:normalMagnitude,adjustedMagnitude:adjustedMagnitude,difference:difference,result:playable,playable:playable};
}
function makeEntry(n,adjustment,activePairs){
 var f=calculate(n,adjustment),convertedInput=f.playable;
 return {input:n,adjustment:adjustment,raw:f.raw,integer:f.integer,result:f.result,normalMagnitude:f.normalMagnitude,adjustedMagnitude:f.adjustedMagnitude,difference:f.difference,tableShift:0,convertedInput:convertedInput,connection:findPartner(activePairs,convertedInput)};
}
function buildState(adjustment,zero,history){
 var pairs=convertPairs(ORIGINAL_PAIRS,zero);
 return {adjustment:adjustment,zero:zero,activeOffset:0,activePairs:pairs,history:(history||[]).map(function(item){return makeEntry(item.input,adjustment,pairs,zero);})};
}
function initialState(adjustment,history,zero){return buildState(adjustment,Number.isInteger(zero)&&zero>=0&&zero<=36?zero:DEFAULT_ZERO,history);}
function load(storage){
 try{var x=JSON.parse(storage.getItem(KEY)||'null');if(x&&Array.isArray(x.history)){var a=Number.isInteger(x.adjustment)?x.adjustment:DEFAULT_ADJUSTMENT;return initialState(a,x.history,x.zero);}}catch(e){}
 return initialState(DEFAULT_ADJUSTMENT,[],DEFAULT_ZERO);
}
function save(storage,data){try{storage.setItem(KEY,JSON.stringify(data));return true;}catch(e){return false;}}
function select(data,n){var entry=makeEntry(n,data.adjustment,data.activePairs,data.zero);return {adjustment:data.adjustment,zero:data.zero,activeOffset:0,activePairs:data.activePairs,history:data.history.concat([entry]).slice(-500)};}
function setAdjustment(data,value){if(!Number.isInteger(value))return data;return buildState(value,data.zero,data.history);}
function setZero(data,value){if(!Number.isInteger(value)||value<0||value>36)return data;return buildState(data.adjustment,value,data.history);}
function undo(data){return data.history.length?{adjustment:data.adjustment,zero:data.zero,activeOffset:0,activePairs:data.activePairs,history:data.history.slice(0,-1)}:data;}
function clear(data){return {adjustment:data.adjustment,zero:data.zero,activeOffset:0,activePairs:data.activePairs,history:[]};}
function resetTable(data){return initialState(data.adjustment,[],data.zero);}
function colorOf(n){var reds=[1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36];return n===0?'green':reds.indexOf(n)>=0?'red':'black';}
function getOriginalPairs(){return ORIGINAL_PAIRS.map(function(pair){return pair.slice();});}

/* Tabelas de posição: ambas começam no 20, posição zero. */
var TABLE_CLOCKWISE=(function(){var start=WHEEL.indexOf(20),a=[];for(var i=0;i<37;i++)a.push(WHEEL[mod37(start+i)]);return a;})();
var TABLE_ANTICLOCKWISE=(function(){var start=WHEEL.indexOf(20),a=[];for(var i=0;i<37;i++)a.push(WHEEL[mod37(start-i)]);return a;})();
function getPositionTables(){return {clockwise:TABLE_CLOCKWISE.slice(),anticlockwise:TABLE_ANTICLOCKWISE.slice()};}
function coverageFor(center){
 if(!Number.isInteger(center)||center<0||center>36)throw new RangeError('Número deve estar entre 0 e 36');
 var at=WHEEL.indexOf(center),out=[];
 for(var offset=-6;offset<=6;offset++)out.push(WHEEL[mod37(at+offset)]);
 return out;
}
function calculateDirection(first,second,direction){
 var table=direction==='clockwise'?TABLE_CLOCKWISE:TABLE_ANTICLOCKWISE;
 var firstPosition=table.indexOf(first),secondPosition=table.indexOf(second);
 var distance=mod37(secondPosition-firstPosition);
 var raw=360/37/1-2.7*distance;
 var integer=Math.trunc(raw),steps=Math.abs(integer);
 var center=table[mod37(secondPosition+steps)];
 return {direction:direction,firstPosition:firstPosition,secondPosition:secondPosition,distance:distance,raw:raw,integer:integer,steps:steps,center:center,coverage:coverageFor(center)};
}
function calculatePair(first,second){
 if(!Number.isInteger(first)||first<0||first>36||!Number.isInteger(second)||second<0||second>36)throw new RangeError('Os dois números devem estar entre 0 e 36');
 return {first:first,second:second,clockwise:calculateDirection(first,second,'clockwise'),anticlockwise:calculateDirection(first,second,'anticlockwise')};
}
function verifyPairResult(calculation,result){
 if(!calculation||!Number.isInteger(result)||result<0||result>36)throw new RangeError('Resultado deve estar entre 0 e 36');
 return {result:result,clockwise:calculation.clockwise.coverage.indexOf(result)!==-1,anticlockwise:calculation.anticlockwise.coverage.indexOf(result)!==-1};
}
return {KEY:KEY,DEFAULT_ADJUSTMENT:DEFAULT_ADJUSTMENT,DEFAULT_ZERO:DEFAULT_ZERO,WHEEL:WHEEL,ORIGINAL_PAIRS:ORIGINAL_PAIRS,mod37:mod37,offsetForAdjustment:offsetForAdjustment,shiftNumber:shiftNumber,shiftPairs:shiftPairs,convertNumber:convertNumber,convertPairs:convertPairs,findPartner:findPartner,fixLastRepeated:fixLastRepeated,calculate:calculate,makeEntry:makeEntry,load:load,save:save,select:select,setAdjustment:setAdjustment,setZero:setZero,undo:undo,clear:clear,resetTable:resetTable,colorOf:colorOf,getOriginalPairs:getOriginalPairs,getPositionTables:getPositionTables,coverageFor:coverageFor,calculatePair:calculatePair,verifyPairResult:verifyPairResult};
});