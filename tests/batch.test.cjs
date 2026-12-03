// SPX-CIDADES v0.1.4 — testes da fila sem SPX.
const assert=require('node:assert/strict'),C=require('../extension/core.js');
const ids=n=>Array.from({length:n},(_,i)=>'BR'+String(i+1).padStart(12,'0')+'A');
const reply=b=>({retcode:0,data:{scope_denied:false,total_count:0,available_list:b.map(shipment_id=>({shipment_id,address_name:'88380000',order_flow:1}))}});
(async()=>{
for(const n of [199,200,201,400,1500]){const list=ids(n),calls=[],got=[];const r=await C.runBatches(list,{lookup:async b=>{calls.push(b);return reply(b)},onBatch:x=>got.push(...x.rows.map(z=>z.br))});assert.equal(r.status,'complete');assert.equal(r.processed,n);assert.equal(calls.length,Math.ceil(n/200));assert(calls.every(b=>b.length<=200));assert.deepEqual(got,list);}
let calls=0,found=0;const list=ids(1500);let r=await C.runBatches(list,{lookup:async b=>reply(++calls===1?b.slice(0,199):b),onBatch:x=>found+=x.rows.length});assert.equal(calls,8);assert.equal(r.processed,1500);assert.equal(found,1499);
for(const error of ['HTTP 401','HTTP 403','HTTP 429','escopo recusado','timeout']){calls=0;found=0;r=await C.runBatches(list,{lookup:async b=>++calls===2?{error}:reply(b),onBatch:x=>found+=x.rows.length});assert.equal(calls,2);assert.equal(r.status,'error');assert.equal(r.processed,200);assert.equal(found,200);}
calls=0;let stop=false;r=await C.runBatches(list,{lookup:async b=>{calls++;return reply(b)},shouldStop:()=>stop,onBatch:()=>stop=true});assert.equal(calls,1);assert.equal(r.status,'cancelled');
calls=0;await assert.rejects(C.runBatches(ids(1501),{lookup:async b=>{calls++;return reply(b)}}));assert.equal(calls,0);
const p=C.parseInput([...ids(200),ids(200)[0]].join('\n'));assert.equal(p.ids.length,200);assert.equal(p.duplicates,1);
console.log('14 cenários de fila aprovados.');
})().catch(e=>{console.error(e);process.exitCode=1;});
