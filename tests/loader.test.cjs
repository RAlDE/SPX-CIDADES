// Teste simulado de carregador. Não envia rede nem credenciais reais.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..'),bg=fs.readFileSync(path.join(root,'extension/background.js'),'utf8');
const catalog=fs.readFileSync(path.join(root,'catalog.json'),'utf8'),code=fs.readFileSync(path.join(root,'modules/cidades/module.js'),'utf8');
const fakeSha='a'.repeat(40),calls=[],injections=[],badges=[],store={cidGithubReadToken:'FAKE_ONLY'},listeners={};let status=200;
const noOp={addListener(){}};
const chrome={storage:{local:{setAccessLevel:async x=>assert.equal(x.accessLevel,'TRUSTED_CONTEXTS'),get:async()=>store,set:async x=>Object.assign(store,x),remove:async()=>{}}},action:{onClicked:{addListener:f=>listeners.click=f},setBadgeText:async x=>badges.push(x.text),setBadgeBackgroundColor:async()=>{},setTitle:async()=>{}},runtime:{id:'mock',getURL:p=>'chrome-extension://mock/'+p,onInstalled:noOp,onStartup:noOp,onMessage:{addListener:f=>listeners.message=f}},userScripts:{execute:async x=>{injections.push(x);return [{result:'ok'}]}}};
const fetch=async(url,opts)=>{calls.push({url,opts});return {ok:status===200,status,json:async()=>({sha:fakeSha}),text:async()=>url.includes('catalog.json')?catalog:code};};
new Function('chrome','fetch','AbortController','setTimeout','clearTimeout',bg)(chrome,fetch,AbortController,()=>1,()=>{});
(async()=>{
await listeners.click({id:7,url:'https://spx.shopee.com.br/#/order'});assert.equal(calls.length,3);assert.equal(injections.length,1);assert.equal(injections[0].target.tabId,7);assert.equal(injections[0].world,'USER_SCRIPT');
assert(calls.slice(1).every(x=>x.url.endsWith('?ref='+fakeSha)));assert(calls.every(x=>x.opts.credentials==='omit'&&x.opts.redirect==='error'&&x.opts.method==='GET'));assert(!injections[0].js[0].code.includes('FAKE_ONLY'));assert(!injections[0].js[0].code.includes('Authorization:'));
await listeners.click({id:8,url:'https://example.org/'});assert.equal(calls.length,3);
status=403;await listeners.click({id:7,url:'https://spx.shopee.com.br/#/order'});assert.equal(injections.length,1);assert.equal(badges.at(-1),'ERR');assert.equal(listeners.message({type:'CID_STATUS'},{id:'mock',url:'https://spx.shopee.com.br/'},()=>{}),false);
console.log('Loader: revisão consistente, origem, isolamento da credencial e bloqueio sem fallback OK');
})().catch(e=>{console.error(e);process.exitCode=1;});
