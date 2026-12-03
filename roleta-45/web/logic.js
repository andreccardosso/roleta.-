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
function makeEntry(n,adjustment){
 var first=calculate(n,adjustment);
 var second=calculate(first.result,adjustment);
 return {input:n,adjustment:adjustment,raw:first.raw,integer:first.integer,result:first.result,nextRaw:second.raw,nextInteger:second.integer,nextResult:second.result};
}
function normalizeEntry(item,adjustment){return makeEntry(item.input,adjustment);}
function load(storage){try{var x=JSON.parse(storage.getItem(KEY)||'null');if(x&&Number.isInteger(x.adjustment))return {adjustment:x.adjustment,history:Array.isArray(x.history)?x.history.map(function(item){return normalizeEntry(item,x.adjustment);}):[]};}catch(e){}return {adjustment:DEFAULT_ADJUSTMENT,history:[]};}
function save(storage,data){try{storage.setItem(KEY,JSON.stringify(data));return true;}catch(e){return false;}}
function select(data,n){return {adjustment:data.adjustment,history:data.history.concat([makeEntry(n,data.adjustment)]).slice(-500)};}
function setAdjustment(data,value){return {adjustment:value,history:data.history.map(function(item){return normalizeEntry(item,value);})};}
function undo(data){return data.history.length?{adjustment:data.adjustment,history:data.history.slice(0,-1)}:data;}
function clear(data){return {adjustment:data.adjustment,history:[]};}
function colorOf(n){var reds=[1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36];return n===0?'green':reds.indexOf(n)>=0?'red':'black';}
return {KEY:KEY,DEFAULT_ADJUSTMENT:DEFAULT_ADJUSTMENT,mod37:mod37,calculate:calculate,makeEntry:makeEntry,load:load,save:save,select:select,setAdjustment:setAdjustment,undo:undo,clear:clear,colorOf:colorOf};
});
