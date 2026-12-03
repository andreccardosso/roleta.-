'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),R=require('../web/logic.js');
function fakeStorage(){const m={};return{getItem:k=>k in m?m[k]:null,setItem:(k,v)=>{m[k]=String(v);}};}
test('ordem física europeia exata',()=>{assert.equal(R.ORDER.length,37);assert.equal(R.ORDER.join(','),'0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26');});
test('A é o número selecionado em 0°; B em 120° e C em 240°',()=>{assert.deepEqual(R.TARGETS,[0,120,240]);assert.deepEqual(R.OFFSETS,[0,12,25]);for(let n=0;n<=36;n++){const p=R.calculate(n);assert.equal(p.length,3);assert.deepEqual(p.map(x=>x.point),['A','B','C']);assert.deepEqual(p.map(x=>x.result),[n,R.ORDER[(R.POS[n]+12)%37],R.ORDER[(R.POS[n]+25)%37]]);assert.equal(p[0].actualDeg,0);assert.equal(p[0].differenceDeg,0);}});
test('ângulos reais e diferenças corretos',()=>{const p=R.calculate(0);assert.equal(p[0].actualDeg,0);assert.ok(Math.abs(p[1].actualDeg-12*360/37)<1e-9);assert.ok(Math.abs(p[2].actualDeg-25*360/37)<1e-9);assert.ok(Math.abs(p[1].differenceDeg-(120-12*360/37))<1e-9);assert.ok(Math.abs(p[2].differenceDeg-(25*360/37-240))<1e-9);});
test('entrada inválida rejeitada',()=>{for(const n of[-1,37,1.5,'4',null])assert.throws(()=>R.calculate(n),RangeError);});
test('histórico, desfazer e persistência',()=>{const s=fakeStorage();let d=R.load(s);d=R.select(d,5);d=R.select(d,17);assert.deepEqual(d.history.map(x=>x.n),[5,17]);assert.equal(R.save(s,d),true);assert.deepEqual(R.load(s),d);assert.deepEqual(R.undo(d).history.map(x=>x.n),[5]);assert.equal(R.undo(R.emptyData()).history.length,0);});
test('cores da roleta',()=>{assert.equal(R.colorOf(0),'green');assert.equal(R.colorOf(1),'red');assert.equal(R.colorOf(2),'black');});
