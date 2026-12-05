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
