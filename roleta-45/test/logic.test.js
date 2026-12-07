'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const R=require('../web/logic.js');
test('duas tabelas começam no 20 e contêm os 37 números sem repetição',()=>{
 const t=R.getPositionTables();
 assert.equal(t.clockwise.length,37);assert.equal(t.anticlockwise.length,37);
 assert.equal(t.clockwise[0],20);assert.equal(t.anticlockwise[0],20);
 assert.equal(new Set(t.clockwise).size,37);assert.equal(new Set(t.anticlockwise).size,37);
 assert.deepEqual(t.clockwise,[20,14,31,9,22,18,29,7,28,12,35,3,26,0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1]);
 assert.deepEqual(t.anticlockwise,[20,1,33,16,24,5,10,23,8,30,11,36,13,27,6,34,17,25,2,21,4,19,15,32,0,26,3,35,12,28,7,29,18,22,9,31,14]);
});
test('par 27–7 calcula distância e previsões nas duas direções',()=>{
 const x=R.calculatePair(27,7);
 assert.equal(x.clockwise.firstPosition,24);assert.equal(x.clockwise.secondPosition,7);
 assert.equal(x.clockwise.distance,20);assert.equal(x.clockwise.integer,-44);assert.equal(x.clockwise.center,32);
 assert.equal(x.anticlockwise.firstPosition,13);assert.equal(x.anticlockwise.secondPosition,30);
 assert.equal(x.anticlockwise.distance,17);assert.equal(x.anticlockwise.integer,-36);assert.equal(x.anticlockwise.center,28);
 assert.equal(x.anticlockwise.coverage.includes(9),true);
});
test('par 32–18 aplica truncamento e deslocamento nas tabelas',()=>{
 const x=R.calculatePair(32,18);
 assert.equal(x.clockwise.distance,28);assert.equal(x.clockwise.integer,-65);assert.equal(x.clockwise.steps,65);assert.equal(x.clockwise.center,24);
 assert.equal(x.anticlockwise.distance,9);assert.equal(x.anticlockwise.integer,-14);assert.equal(x.anticlockwise.steps,14);assert.equal(x.anticlockwise.center,30);
 assert.equal(R.verifyPairResult(x,6).anticlockwise,true);
});
test('cada cobertura tem 13 números únicos com centro na sétima posição',()=>{
 const x=R.calculatePair(15,31);
 [x.clockwise,x.anticlockwise].forEach(d=>{
  assert.equal(d.coverage.length,13);assert.equal(d.coverage[6],d.center);assert.equal(new Set(d.coverage).size,13);
 });
});
test('validação aceita apenas números inteiros de 0 a 36',()=>{
 assert.throws(()=>R.calculatePair(37,0));assert.throws(()=>R.calculatePair(-1,0));
 assert.throws(()=>R.calculatePair(0,2.5));assert.throws(()=>R.verifyPairResult(R.calculatePair(1,2),37));
 assert.equal(R.validNumber(0),true);assert.equal(R.validNumber(36),true);assert.equal(R.validNumber('3'),false);
});
test('conversão começa zerada e é criada a partir do par escolhido',()=>{
 assert.deepEqual(R.getRaceConversion(),[]);
 const pairs=R.getRaceConversion(20,30);
 assert.equal(pairs.length,37);
 assert.deepEqual(pairs.slice(0,5),[{original:20,converted:30},{original:14,converted:8},{original:31,converted:23},{original:9,converted:10},{original:22,converted:5}]);
 assert.equal(pairs.find(p=>p.original===5).converted,6);
 assert.equal(new Set(pairs.map(p=>p.original)).size,37);
 assert.equal(new Set(pairs.map(p=>p.converted)).size,37);
});
test('conversor transforma lista de cruzamentos e valida entradas',()=>{
 assert.deepEqual(R.convertList([20,14,31,5],20,30),[30,8,23,6]);
 assert.deepEqual(R.convertList([5,20,14,31],20,30),[6,30,8,23]);
 assert.throws(()=>R.convertList([37],20,30));
 assert.throws(()=>R.convertList([1],null,null));
});
test('interface permite escolher a conversão sem padrão e converter listas',()=>{
 const html=fs.readFileSync(path.join(__dirname,'../web/index.html'),'utf8');
 const app=fs.readFileSync(path.join(__dirname,'../web/app.js'),'utf8');
 assert.match(html,/Analisar dois números/);assert.match(html,/pair-table-clockwise/);assert.match(html,/pair-table-anticlockwise/);
 assert.match(html,/Qual número original/);assert.match(html,/Vai passar a ser qual número/);assert.match(html,/crossing-list/);
 assert.match(html,/race-conversion-body/);
 assert.match(app,/renderRaceConversion/);assert.match(app,/race-apply/);assert.match(app,/convertList/);assert.doesNotThrow(()=>new Function(app));
});
