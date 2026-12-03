/* ROULETA — A é o número selecionado (0°); B e C são as posições de 120° e 240°. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.Roleta45=factory();})(typeof self!=='undefined'?self:this,function(){
'use strict';
var ORDER=[0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26];
var SIZE=ORDER.length,STEP_DEG=360/SIZE,TARGETS=[0,120,240],OFFSETS=TARGETS.map(function(d){return Math.round(d/STEP_DEG);});
var REDS=[1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36],STORAGE_KEY='roleta45:v3',HISTORY_MAX=500,POS={};
ORDER.forEach(function(n,i){POS[n]=i;});
function mod(x,m){return((x%m)+m)%m;}
function colorOf(n){return n===0?'green':(REDS.indexOf(n)>=0?'red':'black');}
function calculate(n){
 if(!Number.isInteger(n)||n<0||n>36)throw new RangeError('Selecione um número entre 0 e 36.');
 return TARGETS.map(function(target,i){
  var offset=OFFSETS[i],result=ORDER[mod(POS[n]+offset,SIZE)],actual=offset*STEP_DEG;
  return{point:['A','B','C'][i],targetDeg:target,result:result,steps:offset%SIZE,actualDeg:actual,differenceDeg:Math.abs(actual-target)};
 });
}
function emptyData(){return{history:[]};}
function load(storage){try{var raw=storage.getItem(STORAGE_KEY);if(!raw)return emptyData();var d=JSON.parse(raw);if(!d||!Array.isArray(d.history)||!d.history.every(function(x){return x&&Number.isInteger(x.n)&&x.n>=0&&x.n<=36&&Array.isArray(x.picks)&&x.picks.length===3;}))return emptyData();return d;}catch(e){return emptyData();}}
function save(storage,data){try{storage.setItem(STORAGE_KEY,JSON.stringify(data));return true;}catch(e){return false;}}
function select(data,n){var entry={n:n,picks:calculate(n),t:Date.now()},history=data.history.concat([entry]);if(history.length>HISTORY_MAX)history=history.slice(-HISTORY_MAX);return{history:history};}
function undo(data){return data.history.length?{history:data.history.slice(0,-1)}:data;}
return{ORDER:ORDER,SIZE:SIZE,STEP_DEG:STEP_DEG,TARGETS:TARGETS,OFFSETS:OFFSETS,STORAGE_KEY:STORAGE_KEY,POS:POS,colorOf:colorOf,calculate:calculate,emptyData:emptyData,load:load,save:save,select:select,undo:undo};
});