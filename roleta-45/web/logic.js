'use strict';
(function(root,factory){
 if(typeof module==='object'&&module.exports)module.exports=factory();
 else root.Roleta45=factory();
})(typeof self!=='undefined'?self:this,function(){
 'use strict';
 var WHEEL=[0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26];
 var HISTORY_KEY='roleta45:pair-analysis:v1';
 function mod37(n){return ((n%37)+37)%37;}
 var TABLE_CLOCKWISE=(function(){var start=WHEEL.indexOf(20),a=[];for(var i=0;i<37;i++)a.push(WHEEL[mod37(start+i)]);return a;})();
 var TABLE_ANTICLOCKWISE=(function(){var start=WHEEL.indexOf(20),a=[];for(var i=0;i<37;i++)a.push(WHEEL[mod37(start-i)]);return a;})();
 function validNumber(n){return Number.isInteger(n)&&n>=0&&n<=36;}
 // Sem conversão inicial: só gera os 37 pares depois que o usuário escolher os dois números.
 function getRaceConversion(originalStart,convertedStart){
  if(!validNumber(originalStart)||!validNumber(convertedStart))return [];
  var from=WHEEL.indexOf(originalStart),to=WHEEL.indexOf(convertedStart),pairs=[];
  for(var i=0;i<37;i++)pairs.push({original:WHEEL[mod37(from+i)],converted:WHEEL[mod37(to+i)]});
  return pairs;
 }
 function convertList(numbers,originalStart,convertedStart){
  var pairs=getRaceConversion(originalStart,convertedStart);
  if(!pairs.length)throw new RangeError('Escolha o número original e em qual número ele vai se transformar');
  return numbers.map(function(n){
   if(!validNumber(n))throw new RangeError('A lista deve conter apenas números inteiros de 0 a 36');
   return pairs.find(function(pair){return pair.original===n;}).converted;
  });
 }
 function coverageFor(center){
  if(!validNumber(center))throw new RangeError('Número deve estar entre 0 e 36');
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
  if(!validNumber(first)||!validNumber(second))throw new RangeError('Os dois números devem estar entre 0 e 36');
  return {first:first,second:second,clockwise:calculateDirection(first,second,'clockwise'),anticlockwise:calculateDirection(first,second,'anticlockwise')};
 }
 function verifyPairResult(calculation,result){
  if(!calculation||!validNumber(result))throw new RangeError('Resultado deve estar entre 0 e 36');
  return {result:result,clockwise:calculation.clockwise.coverage.indexOf(result)!==-1,anticlockwise:calculation.anticlockwise.coverage.indexOf(result)!==-1};
 }
 function colorOf(n){
  var reds=[1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36];
  return n===0?'green':reds.indexOf(n)>=0?'red':'black';
 }
 return {WHEEL:WHEEL.slice(),HISTORY_KEY:HISTORY_KEY,mod37:mod37,validNumber:validNumber,getPositionTables:function(){return {clockwise:TABLE_CLOCKWISE.slice(),anticlockwise:TABLE_ANTICLOCKWISE.slice()};},getRaceConversion:getRaceConversion,convertList:convertList,coverageFor:coverageFor,calculatePair:calculatePair,verifyPairResult:verifyPairResult,colorOf:colorOf};
});
