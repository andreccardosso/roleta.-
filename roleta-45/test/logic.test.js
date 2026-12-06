'use strict';
const test=require('node:test');const assert=require('node:assert/strict');const R=require('../web/logic.js');
function storage(){const m={};return {getItem:k=>m[k]??null,setItem:(k,v)=>m[k]=String(v)};}
test('fórmula padrão com ajuste +5: entrada 25 resulta em 32',()=>{const x=R.calculate(25,5);assert.equal(x.integer,-32);assert.equal(x.result,32);});
test('aplica valor absoluto e descarta casas decimais',()=>{const x=R.calculate(25,5);assert.equal(Math.trunc(Math.abs(x.raw)),32);});
test('ajuste pode ser positivo ou negativo',()=>{assert.equal(R.calculate(25,4).result,33);assert.equal(R.calculate(25,6).result,31);});
test('converte resultado inteiro para faixa europeia 0..36 por módulo 37',()=>{for(let n=0;n<=36;n++){const x=R.calculate(n,5);assert.ok(x.result>=0&&x.result<=36);}});
test('painel aceita somente entradas 0 a 36',()=>{assert.throws(()=>R.calculate(37,5));assert.throws(()=>R.calculate(-1,5));});
test('ajuste e histórico persistem ao reabrir',()=>{const s=storage();let d=R.setAdjustment(R.load(s),7);d=R.select(d,25);R.save(s,d);const reopened=R.load(s);assert.equal(reopened.adjustment,7);assert.equal(reopened.history[0].input,25);});
test('mais e menos recalculam imediatamente o último resultado e todo o histórico',()=>{let d=R.select(R.load(storage()),16);assert.equal(d.history[0].result,23);d=R.setAdjustment(d,6);assert.equal(d.history[0].result,22);d=R.setAdjustment(d,7);assert.equal(d.history[0].result,21);d=R.setAdjustment(d,4);assert.equal(d.history[0].result,24);});
test('ajuste manual não aumenta automaticamente por rodada e recalcula com 26 em 33',()=>{let d=R.setAdjustment(R.load(storage()),5);d=R.select(d,26);assert.equal(d.history[0].normalMagnitude,38);assert.equal(d.history[0].adjustedMagnitude,33);assert.equal(d.history[0].difference,5);assert.equal(d.history[0].result,33);assert.equal(d.history[0].connection,6);d=R.select(d,25);assert.equal(d.history[1].adjustment,5);});
test('desfazer remove apenas o último cálculo e mantém ajuste',()=>{let d=R.select(R.setAdjustment(R.load(storage()),6),25);d=R.select(d,20);d=R.undo(d);assert.equal(d.history.length,1);assert.equal(d.adjustment,6);});
test('limpar histórico mantém ajuste',()=>{let d=R.select(R.setAdjustment(R.load(storage()),9),25);d=R.clear(d);assert.equal(d.history.length,0);assert.equal(d.adjustment,9);});

test('duas tabelas de posição começam no 20 e têm 37 números sem repetição',()=>{
 const t=R.getPositionTables();
 assert.equal(t.clockwise.length,37);assert.equal(t.anticlockwise.length,37);
 assert.equal(t.clockwise[0],20);assert.equal(t.anticlockwise[0],20);
 assert.equal(new Set(t.clockwise).size,37);assert.equal(new Set(t.anticlockwise).size,37);
 assert.deepEqual(t.clockwise,[20,14,31,9,22,18,29,7,28,12,35,3,26,0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1]);
 assert.deepEqual(t.anticlockwise,[20,1,33,16,24,5,10,23,8,30,11,36,13,27,6,34,17,25,2,21,4,19,15,32,0,26,3,35,12,28,7,29,18,22,9,31,14]);
});
test('par 27–7 calcula posições, fórmula, centros e cobertura nas duas direções',()=>{
 const x=R.calculatePair(27,7);
 assert.equal(x.clockwise.distance,20);assert.equal(x.clockwise.integer,-44);assert.equal(x.clockwise.center,32);
 assert.equal(x.anticlockwise.distance,17);assert.equal(x.anticlockwise.integer,-36);assert.equal(x.anticlockwise.center,28);
 assert.equal(x.clockwise.coverage[6],32);assert.equal(x.anticlockwise.coverage[6],28);
 assert.equal(x.anticlockwise.coverage.includes(9),true);
});
test('par 32–18 usa o inteiro truncado como passos a partir do segundo número',()=>{
 const x=R.calculatePair(32,18);
 assert.equal(x.clockwise.distance,28);assert.equal(x.clockwise.integer,-65);assert.equal(x.clockwise.steps,65);assert.equal(x.clockwise.center,24);
 assert.equal(x.anticlockwise.distance,9);assert.equal(x.anticlockwise.integer,-14);assert.equal(x.anticlockwise.steps,14);assert.equal(x.anticlockwise.center,30);
 const v=R.verifyPairResult(x,6);assert.equal(v.clockwise,false);assert.equal(v.anticlockwise,true);
});
test('cada cobertura tem 13 casas e o centro fica na sétima posição',()=>{
 const x=R.calculatePair(15,31);
 [x.clockwise,x.anticlockwise].forEach(d=>{assert.equal(d.coverage.length,13);assert.equal(d.coverage[6],d.center);assert.equal(new Set(d.coverage).size,13);});
});
test('validação de resultado só aceita número europeu de 0 a 36',()=>{
 const x=R.calculatePair(27,7);assert.throws(()=>R.verifyPairResult(x,37));assert.throws(()=>R.verifyPairResult(x,-1));
});

test('arquivo da interface web tem sintaxe JavaScript válida',()=>{
 const fs=require('node:fs');const path=require('node:path');
 const source=fs.readFileSync(path.join(__dirname,'../web/app.js'),'utf8');
 assert.doesNotThrow(()=>new Function(source));
});
