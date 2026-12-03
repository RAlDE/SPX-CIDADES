// SPX-CIDADES v0.1.5 — testes da fila e do campo, sem SPX.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),C=require('../extension/core.js');
const ids=n=>Array.from({length:n},(_,i)=>'BR'+String(i+1).padStart(12,'0')+'A');
const reply=b=>({retcode:0,data:{scope_denied:false,total_count:0,available_list:b.map(shipment_id=>({shipment_id,address_name:'88380000',order_flow:1}))}});
(async()=>{
for(const n of [199,200,201,400,1500,1990,2000]){const list=ids(n),calls=[],got=[];let pauses=0;const r=await C.runBatches(list,{lookup:async b=>{calls.push(b);return reply(b)},onBatch:x=>got.push(...x.rows.map(z=>z.br)),wait:async()=>{pauses++}});assert.equal(r.status,'complete');assert.equal(r.processed,n);assert.equal(calls.length,Math.ceil(n/199));assert(calls.every(b=>b.length<=199));assert.equal(pauses,calls.length-1);assert.deepEqual(got,list);}
const list=ids(2000);assert.deepEqual(C.chunks(list).map(b=>b.length),Array(10).fill(199).concat(10));assert.equal(C.BATCH_DELAY_MS,300);
let p=C.cleanInput([...list,list[0].toLowerCase(),list[1999],list[10]].join('\n'));assert.equal(p.ids.length,2000);assert.equal(p.duplicates,3);assert.equal(p.text,list.join('\n'));
p=C.cleanInput(list[0]+';'+list[0].toLowerCase()+'\nERRO\n'+list[1]);assert.equal(p.duplicates,1);assert.deepEqual(p.invalid,['ERRO']);assert(p.text.includes('ERRO'));
let calls=0,found=0;let r=await C.runBatches(list,{lookup:async b=>reply(++calls===1?b.slice(0,198):b),onBatch:x=>found+=x.rows.length});assert.equal(calls,11);assert.equal(r.processed,2000);assert.equal(found,1999);
for(const error of ['HTTP 401','HTTP 403','HTTP 429','escopo recusado','timeout']){calls=0;found=0;r=await C.runBatches(list,{lookup:async b=>++calls===2?{error}:reply(b),onBatch:x=>found+=x.rows.length});assert.equal(calls,2);assert.equal(r.status,'error');assert.equal(r.processed,199);assert.equal(found,199);}
calls=0;let stop=false;r=await C.runBatches(list,{lookup:async b=>{calls++;return reply(b)},shouldStop:()=>stop,onBatch:()=>stop=true});assert.equal(calls,1);assert.equal(r.status,'cancelled');
calls=0;await assert.rejects(C.runBatches(ids(2001),{lookup:async b=>{calls++;return reply(b)}}));assert.equal(calls,0);
const panel=fs.readFileSync(path.join(__dirname,'../extension/panel.js'),'utf8');
assert(panel.includes('wait:()=>sleep(C.BATCH_DELAY_MS)'));
const start=panel.slice(panel.indexOf('function cleanSearchField(){'),panel.indexOf('function merge(items'));
const elem={input:{value:'',addEventListener(t,fn){this[t]=fn}},inputStatus:{textContent:''},start:{}};
let sent=[],notice='';
const get=new Function('C','$','say','prepare','let busy=false,inputRemoved=0,batches=[],index=0,processed=0,completed=0,duplicates=0,records=new Map();\n'+start+'\nreturn ()=>({duplicates,records,batches});')(C,id=>elem[id],s=>notice=s,async b=>sent.push(b));
elem.input.value=[...list,list[0],list[1]].join('\n');elem.input.input({inputType:'insertFromPaste'});assert.equal(elem.input.value,list.join('\n'));assert(elem.inputStatus.textContent.includes('2 duplicado(s)'));
await elem.start.onclick();assert.equal(sent.length,1);assert.equal(sent[0].length,2000);assert.equal(get().duplicates,2);
elem.input.value=list[0]+'\n'+list[0];await elem.start.onclick();assert.equal(sent.length,2);assert.equal(sent[1].length,1);
elem.input.value=ids(2001).join('\n');await elem.start.onclick();assert.equal(sent.length,2);assert(notice.includes('2.000'));
elem.input.value=list[0]+'\nINVALIDO';await elem.start.onclick();assert.equal(sent.length,2);assert(notice.includes('inválido'));
console.log('Fila, deduplicação do campo, clique direto, limites, cancelamento e recusa: OK.');
})().catch(e=>{console.error(e);process.exitCode=1;});
