// SPX-CIDADES v0.1.5 — mock do lookup, sem rede.
const fs=require('node:fs'),assert=require('node:assert/strict');
const src=fs.readFileSync(require('node:path').join(__dirname,'../extension/panel.js'),'utf8');
assert(!/chrome\.tabs\.(create|update)|chrome\.windows\.(create|update)|awbPrint\/index|\$\('read'\)/.test(src));
const lookup=src.slice(src.indexOf('async function lookupBatch(ids){'),src.indexOf('let queryStopped=false;'));
const a='BR000000000001A',b='BR000000000002B';
const payload={retcode:0,data:{scope_denied:false,available_list:[{shipment_id:a,address_name:'88324600',order_flow:1,buyer_address:'omit'},{shipment_id:b,address_name:'88380000',order_flow:1}]}};
let calls=[];
const mock=(p,status=200,host='https://spx.shopee.com.br')=>new Function('location','fetch','AbortController','setTimeout','clearTimeout',lookup+'\nreturn lookupBatch;')({origin:host},async (url,opts)=>{calls.push({url,opts});return {ok:status===200,status,json:async()=>p};},class{signal={};abort(){}},()=>1,()=>{});
(async()=>{let v=await mock(payload)([a]);assert.equal(v.data.available_list.length,1);assert(!JSON.stringify(v).includes('buyer_address'));assert.equal(calls[0].url,'/api/fleet_order/awb/shipping_label/confirm');assert.equal(calls[0].opts.credentials,'same-origin');assert.deepEqual(JSON.parse(calls[0].opts.body),{shipment_ids:[a],is_combine:1});for(const status of [401,403,429]){const n=calls.length;v=await mock(null,status)([a]);assert.equal(v.stop,true);assert.equal(calls.length,n+1);}v=await mock({retcode:0,data:{scope_denied:true,available_list:[]}})([a]);assert.equal(v.stop,true);let n=calls.length;v=await mock(payload,200,'https://example.org')([a]);assert.equal(v.stop,true);assert.equal(calls.length,n);v=await mock(payload)(Array(200).fill(a));assert.equal(v.stop,true);assert.equal(calls.length,n);console.log('8 verificações simuladas OK; sem navegação no painel.');})().catch(e=>{console.error(e);process.exitCode=1;});
