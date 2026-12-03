// SPX-CIDADES v0.1.7 — dados sintéticos, nenhuma chamada SPX.
const assert=require('node:assert/strict');const C=require('../extension/core.js');
let count=0;function test(name,fn){fn();count++;console.log('OK',name);}
const a='BR000000000001A',b='BR000000000002B',c='BR000000000003C';
test('entrada preserva ordem e deduplica',()=>{const x=C.parseInput(`${a}\n${b},${a.toLowerCase()};X`);assert.deepEqual(x.ids,[a,b]);assert.equal(x.duplicates,1);assert.deepEqual(x.invalid,['X']);});
test('1001 BRs em seis lotes de até 199',()=>assert.deepEqual(C.chunks(Array.from({length:1001},(_,i)=>i)).map(a=>a.length),[199,199,199,199,199,6]));
test('limite acima de 199 recusado',()=>assert.throws(()=>C.chunks([a],200)));
test('quatro CEPs da região (não associados a BR real)',()=>{for(const [cep,city] of [['88324600','Ilhota'],['88380000','Balneário Piçarras'],['88311500','Itajaí'],['88311107','Itajaí']])assert.equal(C.cityByCep(cep),city);});
test('todos os limites da base e CEP inválido',()=>{for(const [city,lo,hi] of C.ranges){assert.equal(C.cityByCep(lo),city);assert.equal(C.cityByCep(hi),city);}for(const s of ['','123','00000000','abc','99999999'])assert.equal(C.cityByCep(s),'');});
test('Return mostra CEP recebido sem atribuir cidade do comprador',()=>{const r=C.classify({br:a,cep:'88380000',flow:'Return'});assert.equal(r.city,'');assert.equal(r.cep,'88380000');assert.equal(r.flow,'Return');});
test('sentido numérico não comprovado preserva CEP mas não atribui cidade',()=>{const r=C.classify({br:a,cep:'88380000',flow:2});assert.equal(r.flow,'Desconhecido');assert.equal(r.cep,'88380000');assert.equal(r.city,'');});
test('CEP fora da base aparece mesmo sem cidade',()=>{const r=C.classify({br:a,cep:'89132-000',flow:1});assert.equal(r.cep,'89132000');assert.equal(r.city,'');});
test('CEP ausente ou inválido permanece vazio',()=>{for(const cep of ['',null,'1234','00000000'])assert.equal(C.classify({br:a,cep,flow:2}).cep,'');});
test('cópia inclui CEP de Return e de sentido desconhecido',()=>assert.equal(C.tsv([C.classify({br:a,cep:'88380000',flow:'Return'}),C.classify({br:b,cep:'88311500',flow:2})]),a+'\t88380000\t\n'+b+'\t88311500\t'));
test('total_count zero não anula resultados',()=>{const p={retcode:0,data:{scope_denied:false,total_count:0,available_list:[{shipment_id:a,address_name:'88324600',order_flow:1},{shipment_id:b,address_name:'88380000',order_flow:1},{shipment_id:c,address_name:'88311500',order_flow:1}]}};const out=C.parseResponse(p,[a,b]);assert.equal(out.length,2);assert.equal(out[0].city,'Ilhota');assert.equal(out[1].city,'Balneário Piçarras');});
test('scope_denied e retcode não zero recusados',()=>{for(const p of [{retcode:0,data:{scope_denied:true,available_list:[]}},{retcode:9,data:{scope_denied:false,available_list:[]}}])assert.throws(()=>C.parseResponse(p,[a]));});
test('Resposta repetida não produz duas linhas',()=>assert.throws(()=>C.parseResponse({retcode:0,data:{scope_denied:false,available_list:[{shipment_id:a},{shipment_id:a}]}},[a])));
const ring=[[0,0],[2,0],[2,2],[0,2],[0,0]],hole=[[.5,.5],[1,.5],[1,1],[.5,1],[.5,.5]];
const fake={type:'FeatureCollection',features:[{type:'Feature',properties:{CD_MUN:'4208203'},geometry:{type:'Polygon',coordinates:[ring,hole]}}]};const map=C.importMap(fake);
test('GEO dentro de polígono',()=>assert.equal(C.cityByGeo(1.5,1.5,map).city,'Itajaí'));
test('GEO em buraco, limite e fora da malha fica sem cidade',()=>{for(const [lat,lng] of [[.75,.75],[0,1],[5,5],[0,0]])assert.equal(C.cityByGeo(lat,lng,map).city,'');});
test('GeoJSON projetado recusado',()=>assert.throws(()=>C.importMap({...fake,crs:{properties:{name:'EPSG:31982'}}})));
test('exportação preserva todos os BRs, inclusive pendentes, sem cabeçalho',()=>assert.equal(C.tsv([{br:a,cep:'88311500',city:'Itajaí'},{br:b,city:''}]),a+'\t88311500\tItajaí\n'+b+'\t\t'));
test('exportação opcional BR + cidade sem cabeçalho',()=>assert.equal(C.tsv([{br:a,cep:'88311500',city:'Itajaí'},{br:b,city:''}],true),a+'\tItajaí\n'+b+'\t'));
test('exportação vazia não cria linha',()=>assert.equal(C.tsv([]),''));
console.log(`${count} testes aprovados.`);
