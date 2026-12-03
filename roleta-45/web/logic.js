'use strict';
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.Roleta45=factory();})(typeof self!=='undefined'?self:this,function(){
'use strict';
var KEY='roleta45:formula:v1',DEFAULT_ADJUSTMENT=5;
function mod37(n){return ((n%37)+37)%37;}
function calculate(n,adjustment){
 if(!Number.isInteger(n)||n<0||n>36)throw new RangeError('Número deve estar entre 0 e 36');
 var raw=4.5/2-15-n+adjustment;
 var magnitude=Math.trunc(Math.abs(raw));
 return {input:n,adjustment:adjustment,raw:raw,integer:magnitude,result:mod37(magnitude)};
}
function makeEntry(n,adjustment){return calculate(n,adjustment);}
function effectiveAdjustment(baseAdjustment,roundIndex){return baseAdjustment*(roundIndex+1);}
function normalizeEntry(item,baseAdjustment,index){return makeEntry(item.input,effectiveAdjustment(baseAdjustment,index));}
function load(storage){
 try{
  var x=JSON.parse(storage.getItem(KEY)||'null');
  if(x&&Array.isArray(x.history)){
   var adjustment=Number.isInteger(x.adjustment)?x.adjustment:DEFAULT_ADJUSTMENT;
   return {adjustment:adjustment,history:x.history.map(function(item,index){return normalizeEntry(item,adjustment,index);})};
  }
 }catch(e){}
 return {adjustment:DEFAULT_ADJUSTMENT,history:[]};
}
function save(storage,data){try{storage.setItem(KEY,JSON.stringify({adjustment:data.adjustment,history:data.history}));return true;}catch(e){return false;}}
function select(data,n){
 var roundIndex=data.history.length;
 var adjustment=effectiveAdjustment(data.adjustment,roundIndex);
 return {adjustment:data.adjustment,history:data.history.concat([makeEntry(n,adjustment)]).slice(-500)};
}
function setAdjustment(data,value){
 if(!Number.isInteger(value))return data;
 return {adjustment:value,history:data.history.map(function(item,index){return normalizeEntry(item,value,index);})};
}
function undo(data){return data.history.length?{adjustment:data.adjustment,history:data.history.slice(0,-1)}:data;}
function clear(data){return {adjustment:data.adjustment,history:[]};}
function colorOf(n){var reds=[1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36];return n===0?'green':reds.indexOf(n)>=0?'red':'black';}
return {KEY:KEY,DEFAULT_ADJUSTMENT:DEFAULT_ADJUSTMENT,mod37:mod37,calculate:calculate,makeEntry:makeEntry,effectiveAdjustment:effectiveAdjustment,load:load,save:save,select:select,setAdjustment:setAdjustment,undo:undo,clear:clear,colorOf:colorOf};
});
