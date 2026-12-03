// SPX-CIDADES-MODULE:0.1.7
/* SPX-CIDADES v0.1.7 — funções puras, sem rede nem armazenamento. */
(() => {
  'use strict';
  const ranges = [
    ['Itajaí','88300001','88319999','4208203'],
    ['Ilhota','88320000','88329999','4207106'],
    ['Navegantes','88370001','88379999','4211306'],
    ['Balneário Piçarras','88380000','88384999','4212809'],
    ['Penha','88385000','88389999','4212502'],
    ['Barra Velha','88390000','88394999','4202107'],
    ['São João do Itaperiú','88395000','88399999','4216354'],
    ['Luiz Alves','89128000','89129999','4210001']
  ];
  const norm = x=>String(x??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase();
  const br = x=>String(x??'').trim().toUpperCase();
  const isBR = x=>/^BR[A-Z0-9]{10,18}$/.test(br(x));
  function parseInput(text) {
    const tokens=String(text).trim().split(/[\s,;]+/).filter(Boolean); const ids=[],invalid=[]; const seen=new Set(); let duplicates=0;
    for(const t of tokens){const id=br(t); if(!isBR(id)){invalid.push(t);continue;}if(seen.has(id)){duplicates++;continue;}seen.add(id);ids.push(id);}
    return {ids,invalid,duplicates};
  }
  const MAX_SEARCH_IDS=2000, BATCH_SIZE=199, BATCH_DELAY_MS=300;
  // Keep invalid tokens visible for correction. Remove only duplicated valid BRs.
  function cleanInput(text){
    const parsed=parseInput(text);
    return {...parsed,text:[...parsed.ids,...parsed.invalid].join('\n')};
  }
  function chunks(ids,size=BATCH_SIZE){if(!Number.isInteger(size)||size<1||size>BATCH_SIZE)throw Error('Limite de 1 a 199'); const out=[];for(let i=0;i<ids.length;i+=size)out.push(ids.slice(i,i+size));return out;}
  function zip(x){const s=String(x??'').trim();if(!/^\d{5}-?\d{3}$/.test(s))return '';const n=s.replace('-','');return n==='00000000'?'':n;}
  function cityByCep(x){const z=zip(x);if(!z)return '';const found=ranges.filter(r=>z>=r[1]&&z<=r[2]);return found.length===1?found[0][0]:'';}
  function flow(x){const n=norm(x);if(['forward','1'].includes(n))return 'Forward';if(['return','retorno','reverse','reverso'].includes(n))return 'Return';return 'Desconhecido';}
  function classify(row){const id=br(row.br);const direction=flow(row.flow);const postal=zip(row.cep);const city=direction==='Forward'?cityByCep(postal):'';return {br:id,flow:direction,cep:postal,city,source:city?'CEP / faixa local':'',status:city?'A conferir (faixa CEP)':direction==='Return'?'CEP do retorno; GEO comprador necessário':direction==='Desconhecido'?'Sentido não validado; CEP informado pelo SPX':'CEP ausente/fora da base; GEO necessário'};}
  function parseResponse(raw,expected){const o=typeof raw==='string'?JSON.parse(raw):raw;if(o?.retcode!==0||o?.data?.scope_denied!==false||!Array.isArray(o?.data?.available_list))throw Error('Resposta sem autorização/estrutura confirmada. Não processada.');const wanted=new Set(expected);const out=new Map();for(const item of o.data.available_list){const id=br(item.shipment_id);if(!wanted.has(id))continue;const value=classify({br:id,cep:item.address_name,flow:item.order_flow});if(out.has(id))throw Error('Resposta ambígua: BR repetido.');out.set(id,value);}return [...out.values()];}
  // Fila sequencial: limite por requisição, sem retry ou contorno de recusa.
  async function runBatches(ids,{lookup,shouldStop=()=>false,onStart=()=>{},onBatch=()=>{},wait=async()=>{}}){
    if(!Array.isArray(ids)||ids.length<1||ids.length>MAX_SEARCH_IDS||new Set(ids).size!==ids.length||!ids.every(isBR))throw Error('Lista inválida: use até 2000 BRs únicos.');
    const queue=chunks(ids,BATCH_SIZE);let processed=0,completed=0;
    for(let i=0;i<queue.length;i++){
      if(shouldStop())return {status:'cancelled',processed,completed,total:queue.length};
      const batch=queue[i];
      onStart({index:i,total:queue.length,batch,processed});
      let rows;
      try{
        const response=await lookup(batch);
        if(response?.error)throw Error(response.error);
        rows=parseResponse(response,batch);
      }catch(e){return {status:'error',processed,completed,total:queue.length,index:i,error:String(e?.message||'Consulta falhou')};}
      processed+=batch.length;completed++;
      onBatch({index:i,total:queue.length,batch,rows,processed,completed});
      if(shouldStop())return {status:'cancelled',processed,completed,total:queue.length};
      if(i<queue.length-1)await wait();
    }
    return {status:'complete',processed,completed,total:queue.length};
  }
  // Polígonos GeoJSON em WGS84; [longitude, latitude]. Nunca escolher município por proximidade.
  function ringStatus(x,y,ring){let inside=false;for(let i=0,j=ring.length-1;i<ring.length;j=i++){const a=ring[j],b=ring[i];const ax=a[0],ay=a[1],bx=b[0],by=b[1];const dx=bx-ax,dy=by-ay;const cross=(x-ax)*dy-(y-ay)*dx;const len=Math.hypot(dx,dy);if(len>0&&Math.abs(cross)/len<1e-8&&x>=Math.min(ax,bx)-1e-8&&x<=Math.max(ax,bx)+1e-8&&y>=Math.min(ay,by)-1e-8&&y<=Math.max(ay,by)+1e-8)return 0;if((ay>y)!==(by>y)&&x<(bx-ax)*(y-ay)/(by-ay)+ax)inside=!inside;}return inside?1:-1;}
  function polygonStatus(x,y,p){const exterior=ringStatus(x,y,p[0]);if(exterior!==1)return exterior;for(const hole of p.slice(1)){const h=ringStatus(x,y,hole);if(h===0)return 0;if(h===1)return -1;}return 1;}
  function validRing(r){return Array.isArray(r)&&r.length>=4&&r.every(p=>Array.isArray(p)&&typeof p[0]==='number'&&typeof p[1]==='number'&&Number.isFinite(p[0])&&Number.isFinite(p[1])&&Math.abs(p[0])<=180&&Math.abs(p[1])<=90);}
  function importMap(obj){if(obj?.type!=='FeatureCollection'||!Array.isArray(obj.features))throw Error('GeoJSON FeatureCollection necessário.');if(obj.crs&&!/4326|CRS84/i.test(JSON.stringify(obj.crs)))throw Error('Malha precisa de WGS84 (EPSG:4326).');const result=[];for(const f of obj.features){const props=f.properties||{};const code=String(props.CD_MUN??props.codarea??props.CD_GEOCMU??props.geocodigo??'');const name=String(props.NM_MUN??props.nome??props.name??'');const known=ranges.find(r=>r[3]===code||norm(r[0])===norm(name));if(!known)continue;const g=f.geometry;const polys=g?.type==='Polygon'?[g.coordinates]:g?.type==='MultiPolygon'?g.coordinates:null;if(!Array.isArray(polys)||!polys.length||!polys.every(p=>Array.isArray(p)&&p.length&&p.every(validRing)))throw Error('Geometria municipal inválida: '+known[0]);result.push({city:known[0],polys});}if(!result.length)throw Error('Nenhum dos oito municípios foi reconhecido.');return result;}
  function cityByGeo(lat,lng,map){if(!Number.isFinite(lat)||!Number.isFinite(lng)||Math.abs(lat)>90||Math.abs(lng)>180||(lat===0&&lng===0))return {city:'',status:'GEO inválido'};const hits=new Set();let border=false;for(const f of map){for(const p of f.polys){const s=polygonStatus(lng,lat,p);if(s===0)border=true;if(s===1)hits.add(f.city);}}return border||hits.size>1?{city:'',status:'Limite municipal ambíguo'}:hits.size===1?{city:[...hits][0],status:'GEO / malha importada'}:{city:'',status:'Fora da malha carregada'};}
  function tsv(rows,two=false){return rows.map(r=>(two?[r.br,r.city]:[r.br,r.cep,r.city]).map(x=>String(x??'').replace(/[\r\n\t]/g,' ')).join('\t')).join('\n');}
  const api={ranges,norm,br,isBR,parseInput,cleanInput,MAX_SEARCH_IDS,BATCH_SIZE,BATCH_DELAY_MS,chunks,zip,cityByCep,flow,classify,parseResponse,runBatches,importMap,cityByGeo,tsv};
  if(typeof module!=='undefined')module.exports=api;else globalThis.CidadesCore=api;
})();

(() => {
'use strict';
if(location.origin!=='https://spx.shopee.com.br')return;
const key='__SPX_CIDADES_PANEL__';
const previous=globalThis[key];
if(previous?.host?.isConnected){previous.toggle();return;}
const host=document.createElement('div');
host.id='spx-cidades-overlay-v017';
for(const [k,v] of Object.entries({position:'fixed',top:'80px',right:'18px',width:'min(880px, calc(100vw - 24px))','max-width':'calc(100vw - 24px)','z-index':'2147483647',margin:'0',padding:'0',border:'0',background:'transparent'}))host.style.setProperty(k,v,'important');
const root=host.attachShadow({mode:'closed'});
const style=document.createElement('style');
style.textContent="/* SPX-CIDADES v0.1.7 */\n*{box-sizing:border-box}.cid-shell{margin:0;color:#edf1f7;background:#12151c;font:14px/1.45 system-ui,Segoe UI,sans-serif}header{display:flex;align-items:center;gap:13px;padding:18px 22px;border-bottom:1px solid #353943;background:#181d26}.logo{background:#ee591d;color:#fff;border-radius:10px;font-weight:900;font-size:18px;padding:12px}h1{font-size:21px;line-height:1.2;margin:0}h1 small{font-size:12px;color:#f6ab83;font-weight:500}header p{margin:4px 0 0;color:#a8b1bf}main{padding:16px 20px;display:grid;gap:14px}section,details{background:#1b202a;border:1px solid #3b4250;border-radius:9px;padding:14px}label{font-weight:600}textarea,input,select{background:#11161e;color:#fff;border:1px solid #4a5362;border-radius:6px;padding:9px;font:inherit}textarea{display:block;width:100%;resize:vertical;margin:7px 0 10px}.actions,.filters,.section-head{display:flex;align-items:center;flex-wrap:wrap;gap:8px}.section-head h2{margin:0 auto 0 0;font-size:16px}button{background:#303946;border:1px solid #566172;color:#fff;padding:9px 12px;border-radius:6px;font:600 13px system-ui;cursor:pointer}button:hover:not(:disabled){filter:brightness(1.18)}button.primary{background:#e85b21;border-color:#ef6b35}button:disabled{opacity:.4;cursor:not-allowed}#notice{white-space:pre-wrap;color:#e9b88e;margin:10px 0 6px}.stats{font-weight:600;color:#fff;background:#252e3d;border-radius:6px;padding:9px}.filters{margin:10px 0}.filters input[type=text],#filter{flex:1;min-width:160px}.table-wrap{max-height:330px;overflow:auto}table{width:100%;border-collapse:collapse;text-align:left;font-size:13px}th,td{padding:9px 7px;border-bottom:1px solid #373e4c}th{position:sticky;top:0;background:#242d3a;color:#ffbf91}td:first-child{font-family:ui-monospace,monospace}td:nth-child(3){font-weight:650}.pending{color:#f5c28b}.ok{color:#8bd4b3}details summary{cursor:pointer;font-weight:650}details p{color:#c4ccd8}#mapState{display:block;margin:8px 0}footer{padding:3px 20px 18px;color:#a6aebb;font-size:12px}button:focus-visible,input:focus-visible,textarea:focus-visible,select:focus-visible{outline:2px solid #ff9f67;outline-offset:2px}\n\n:host{all:initial;display:block;box-sizing:border-box;pointer-events:auto}\n:host([hidden]){display:none!important}\n.cid-shell{position:relative;display:flex;flex-direction:column;max-height:min(82vh,820px);min-width:0;border:1px solid #566172;border-radius:12px;overflow:hidden;box-shadow:0 12px 42px #0008;text-align:left;color-scheme:dark}\nheader{cursor:move;touch-action:none;flex-shrink:0;padding:12px 14px;user-select:none}header .heading{flex:1;min-width:0}header p{font-size:12px}.win-controls{display:flex;gap:6px;align-self:flex-start}.win-controls button{font-size:18px;line-height:18px;padding:5px 8px;cursor:pointer}\nmain{overflow:auto;overscroll-behavior:contain;min-height:0;padding:12px 14px}footer{flex-shrink:0;padding:5px 14px 10px}.cid-shell.minimized main,.cid-shell.minimized footer{display:none}.cid-shell.minimized header{border:0}.table-wrap{max-height:270px}.cid-question{position:absolute;inset:0;background:#000a;display:grid;place-items:center;padding:16px;z-index:3}.cid-question[hidden]{display:none}.cid-question article{background:#242d3a;border:1px solid #64748b;border-radius:10px;padding:18px;width:min(470px,100%);box-shadow:0 8px 22px #0008}.cid-question p{margin:0 0 14px;white-space:pre-wrap;line-height:1.45}.cid-question .actions{justify-content:flex-end}\n";
const shell=document.createElement('div');
shell.className='cid-shell';
shell.setAttribute('role','region');
shell.setAttribute('aria-label','SPX-CIDADES');
shell.innerHTML="<header id=\"drag\"><span class=\"logo\">CID</span><div class=\"heading\"><h1>SPX-CIDADES <small>v0.1.7 · teste</small></h1><p>Município do comprador • reporte EH / volumosos</p></div><div class=\"win-controls\"><button id=\"minimize\" title=\"Minimizar\" aria-label=\"Minimizar\">−</button><button id=\"close\" title=\"Ocultar painel\" aria-label=\"Ocultar painel\">×</button></div></header><main><section><label for=\"input\">Cole os BRs (um por linha, espaço ou vírgula)</label><textarea id=\"input\" rows=\"5\" spellcheck=\"false\" placeholder=\"BR...&#10;BR...\"></textarea><p id=\"inputStatus\" role=\"status\" style=\"font-size:12px;margin:0 0 8px;color:#a8b1bf\">Duplicados serão removidos automaticamente.</p><p style=\"font-size:11px;margin:0 0 8px;color:#a8b1bf\">Use apenas para consultas e volumes autorizados pelo SPX. Nova pesquisa substitui os resultados anteriores.</p><div class=\"actions\"><button id=\"start\" class=\"primary\">Pesquisar cidades</button><button id=\"next\" disabled>Parar pesquisa</button><button id=\"reset\">Limpar</button></div><p id=\"notice\" role=\"status\">Cole até 2.000 BRs únicos. Pesquisa automática em lotes de 199, nesta página SPX.</p><div id=\"stats\" class=\"stats\">0 BRs</div></section><section><div class=\"section-head\"><h2>Resultados</h2><button id=\"copy\">Copiar BR + CEP + cidade</button><button id=\"copy2\">Copiar BR + cidade</button></div><div class=\"filters\"><input id=\"filter\" placeholder=\"Filtrar BR, CEP ou cidade\"><select id=\"city\"><option value=\"\">Todas as cidades</option></select><label><input type=\"checkbox\" id=\"onlyPending\"> Apenas pendentes</label></div><div class=\"table-wrap\"><table><thead><tr><th>BR</th><th>CEP (SPX)</th><th>Cidade do comprador</th><th>Sentido</th><th>Fonte / situação</th></tr></thead><tbody id=\"rows\"></tbody></table></div></section><details><summary>Geolocalização e diagnóstico (testes)</summary><p>Carregue uma malha municipal GeoJSON WGS84 oficial do IBGE. A localização é resolvida no navegador; não enviamos coordenadas para terceiros. CEP do retorno pode ser do vendedor; não é usado para identificar a cidade do comprador.</p><label>Malha GeoJSON <input id=\"map\" type=\"file\" accept=\".geojson,.json,application/json\"></label><span id=\"mapState\">Malha não carregada</span><div class=\"actions\"><button id=\"geo\" disabled>Resolver pendentes por GEO</button><button id=\"stop\" disabled>Parar GEO</button></div><p>Opcional: cole o Response já obtido pela consulta autorizada (sem endereços, cookies ou outros dados pessoais). Somente BR, CEP e sentido serão usados; nenhum POST é disparado.</p><textarea id=\"response\" rows=\"3\" placeholder='{\"retcode\":0,\"data\":{\"scope_denied\":false,\"available_list\":[...]}}'></textarea><button id=\"importResponse\">Ler Response do lote atual</button></details></main><footer>Piloto • Sem navegação ou impressão. Consulta AWB sujeita à validação de autorização e efeitos.</footer><div id=\"question\" class=\"cid-question\" hidden role=\"alertdialog\" aria-label=\"Confirmar operação\"><article><p id=\"questionText\"></p><div class=\"actions\"><button id=\"questionNo\">Cancelar</button><button id=\"questionYes\" class=\"primary\">Continuar</button></div></article></div>";
root.append(style,shell);document.documentElement.append(host);
const control=id=>root.getElementById(id);
const minimize=control('minimize');
function position(x,y){host.style.setProperty('left',x+'px','important');host.style.setProperty('top',y+'px','important');host.style.setProperty('right','auto','important');}
function clamp(){if(host.hidden)return;const r=host.getBoundingClientRect();position(Math.max(6,Math.min(r.left,innerWidth-r.width-6)),Math.max(6,Math.min(r.top,innerHeight-r.height-6)));}
function setMinimized(value){shell.classList.toggle('minimized',value);minimize.textContent=value?'□':'−';minimize.title=value?'Restaurar':'Minimizar';minimize.setAttribute('aria-label',minimize.title);clamp();}
function toggle(){if(host.hidden){host.hidden=false;setMinimized(false);}else if(shell.classList.contains('minimized'))setMinimized(false);else host.hidden=true;}
globalThis[key]={host,toggle,version:'0.1.7',notifyUpdate(next){host.hidden=false;setMinimized(false);control('notice').textContent='Versão '+next+' disponível. Copie os resultados e recarregue esta página SPX (F5) antes de abrir o CID novamente. Nenhuma consulta foi reiniciada.';}};
control('close').onclick=()=>{host.hidden=true;};
minimize.onclick=()=>setMinimized(!shell.classList.contains('minimized'));
window.addEventListener('resize',clamp,{passive:true});
let drag=null;
control('drag').addEventListener('pointerdown',e=>{if(e.button!==0||e.target.closest('button'))return;const r=host.getBoundingClientRect();drag={x:e.clientX-r.left,y:e.clientY-r.top,id:e.pointerId};control('drag').setPointerCapture(e.pointerId);e.preventDefault();});
control('drag').addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;position(e.clientX-drag.x,e.clientY-drag.y);clamp();});
for(const event of ['pointerup','pointercancel','lostpointercapture'])control('drag').addEventListener(event,()=>{drag=null;});
for(const event of ['keydown','keyup','keypress','input','change','paste','click','pointerdown'])root.addEventListener(event,e=>e.stopPropagation());
let pendingQuestion=null;
function answer(value){const done=pendingQuestion;if(!done)return;pendingQuestion=null;control('question').hidden=true;done(value);}
control('questionNo').onclick=()=>answer(false);
control('questionYes').onclick=()=>answer(true);
function ask(message){if(pendingQuestion)return Promise.resolve(false);control('questionText').textContent=message;control('question').hidden=false;control('questionNo').focus();return new Promise(resolve=>{pendingQuestion=resolve;});}
clamp();
/* SPX-CIDADES v0.1.7 — painel flutuante no SPX. */
'use strict';
const C=globalThis.CidadesCore,$=id=>root.getElementById(id);
const origin='https://spx.shopee.com.br';
let batches=[],index=0,records=new Map(),map=[],busy=false,geoStop=false,batchRunning=false,batchStop=false,processed=0,completed=0,duplicates=0,inputRemoved=0;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const say=s=>{$('notice').textContent=s;};
function current(){return batches[index]||[];}
function display(){
  const all=[...records.values()],selected=$('city').value;
  const cities=[...new Set(all.map(r=>r.city).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'pt-BR'));
  $('city').replaceChildren(new Option('Todas as cidades',''),...cities.map(c=>new Option(c,c)));if(cities.includes(selected))$('city').value=selected;
  const q=C.norm($('filter').value);const only=$('onlyPending').checked;const c=$('city').value;
  const shown=all.filter(r=>(!q||(C.norm(r.br+' '+r.city+' '+(r.cep||'')).includes(q)||(/^\d{5}-?\d{3}$/.test(q)&&r.cep===q.replace('-',''))))&&(!c||r.city===c)&&(!only||!r.city));
  $('rows').replaceChildren(...shown.map(r=>{const tr=document.createElement('tr');for(const v of [r.br,r.cep?`${r.cep.slice(0,5)}-${r.cep.slice(5)}`:'—',r.city||'—',r.flow||'—',r.status]){const td=document.createElement('td');td.textContent=v;tr.append(td);}tr.lastChild.className=r.city?'ok':'pending';return tr;}));
  const found=all.filter(r=>r.city).length,seen=all.filter(r=>r.seen).length,missing=all.filter(r=>r.status==='Não retornado pelo SPX').length;
  $('stats').textContent=all.length+' BRs únicos | '+processed+' consultados | '+seen+' retornados | '+found+' com cidade | '+missing+' não retornados | '+(all.length-found)+' sem cidade'+(duplicates?' | '+duplicates+' repetidos na entrada':'')+(batches.length?' | Lotes concluídos '+completed+'/'+batches.length:'');
  $('next').disabled=!batchRunning||batchStop;$('geo').disabled=busy||queryStopped||!map.length||!all.some(r=>r.seen&&!r.city);$('input').disabled=busy;$('start').disabled=busy;$('reset').disabled=busy;$('importResponse').disabled=busy||!current().length;$('stop').disabled=!busy||batchRunning;
}
async function execTab(fn,args=[]){
  if(location.origin!==origin)throw Error('O painel só funciona no SPX.');
  return await fn(...args);
}
// Executada na aba original. Não abre, navega, imprime ou acessa outra página.
async function lookupBatch(ids){
  if(location.origin!=='https://spx.shopee.com.br')return {error:'A aba original não está no SPX.',stop:true};
  if(!Array.isArray(ids)||ids.length<1||ids.length>199||!ids.every(x=>/^BR[A-Z0-9]{10,18}$/.test(x)))return {error:'Lote inválido.',stop:true};
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),20000);
  try{
    const response=await fetch('/api/fleet_order/awb/shipping_label/confirm',{
      method:'POST',credentials:'same-origin',cache:'no-store',
      headers:{accept:'application/json, text/plain, */*',app:'FMS Portal','content-type':'application/json;charset=UTF-8'},
      body:JSON.stringify({shipment_ids:ids,is_combine:1}),signal:controller.signal
    });
    if(!response.ok)return {error:'SPX respondeu HTTP '+response.status+'. Consulta interrompida; não houve reenvio automático.',stop:true};
    const raw=await response.json();
    if(raw?.retcode!==0||raw?.data?.scope_denied!==false||!Array.isArray(raw?.data?.available_list))return {error:'Consulta recusada ou resposta não reconhecida pelo SPX.',stop:true};
    const wanted=new Set(ids);
    const available=raw.data.available_list.filter(x=>wanted.has(String(x.shipment_id||'').toUpperCase())).map(x=>({shipment_id:String(x.shipment_id).toUpperCase(),address_name:String(x.address_name??''),order_flow:x.order_flow}));
    return {retcode:0,data:{scope_denied:false,available_list:available}};
  }catch{return {error:'Consulta falhou ou expirou. Verifique o SPX antes de tentar novamente.',stop:true};}
  finally{clearTimeout(timer);}
}
let queryStopped=false;
async function prepare(ids){
  busy=true;batchRunning=true;batchStop=false;queryStopped=false;display();
  try{
    const outcome=await C.runBatches(ids,{
      lookup:batch=>execTab(lookupBatch,[batch]),
      shouldStop:()=>batchStop,
      wait:()=>sleep(C.BATCH_DELAY_MS),
      onStart:({index:i,total,batch,processed:done})=>{
        index=i;for(const id of batch)records.get(id).status='Consultando';
        say('Consultando lote '+(i+1)+'/'+total+' • '+done+'/'+ids.length+' BRs consultados...');
        display();
      },
      onBatch:({index:i,batch,rows,processed:done,completed:finished,total})=>{
        index=i;processed=done;completed=finished;merge(rows,false);
        for(const id of batch){const r=records.get(id);if(!r.seen)r.status='Não retornado pelo SPX';}
        say('Lote '+finished+'/'+total+' concluído: '+rows.length+'/'+batch.length+' BRs retornados. Total consultado: '+done+'/'+ids.length+'.');
        display();
      }
    });
    if(outcome.status==='error'){
      queryStopped=true;index=outcome.index;
      for(const id of current()){const r=records.get(id);if(!r.seen)r.status='Consulta interrompida; resposta não confirmada';}
      say('Consulta interrompida no lote '+(index+1)+'/'+batches.length+': '+outcome.error+' Resultados anteriores preservados. Nenhum reenvio automático.');
    }else if(outcome.status==='cancelled'){
      say('Pesquisa parada. '+processed+'/'+ids.length+' BRs consultados. Resultados preservados; demais BRs não consultados.');
    }else{
      const seen=[...records.values()].filter(r=>r.seen).length;
      say('Pesquisa concluída: '+processed+'/'+ids.length+' consultados, '+seen+' retornados, '+(ids.length-seen)+' não retornados. Confira os pendentes.');
    }
  }catch(e){queryStopped=true;say('Consulta interrompida: '+e.message+' Resultados anteriores preservados.');}
  finally{for(const r of records.values())if(r.status==='Consultando')r.status='Consulta interrompida; resposta não confirmada';busy=false;batchRunning=false;display();}
}
function cleanSearchField(){
  const p=C.cleanInput($('input').value);
  if($('input').value!==p.text)$('input').value=p.text;
  inputRemoved+=p.duplicates;
  const parts=[p.ids.length+' BRs únicos'];
  if(inputRemoved)parts.push(inputRemoved+' duplicado(s) removido(s)');
  if(p.invalid.length)parts.push(p.invalid.length+' item(ns) inválido(s) — corrija antes de pesquisar');
  if(p.ids.length>C.MAX_SEARCH_IDS)parts.push('limite: 2.000 únicos');
  $('inputStatus').textContent=parts.join(' | ');
  return p;
}
// Normalize after paste/drop and when editing is finished, not at every keypress.
$('input').addEventListener('input',event=>{
  if(busy)return;
  if(!$('input').value.trim()){inputRemoved=0;$('inputStatus').textContent='Duplicados serão removidos automaticamente.';return;}
  if(event.inputType==='insertFromPaste'||event.inputType==='insertFromDrop')cleanSearchField();
});
$('input').addEventListener('change',()=>{if(!busy)cleanSearchField();});
$('start').onclick=async()=>{
  if(busy)return;
  const p=cleanSearchField();
  if(!p.ids.length){say('Cole BRs válidos.');return;}
  if(p.invalid.length){say(p.invalid.length+' item(ns) inválido(s). Corrija a lista antes de pesquisar.');return;}
  if(p.ids.length>C.MAX_SEARCH_IDS){say('Limite desta versão: 2.000 BRs únicos por pesquisa. Nenhuma consulta foi enviada.');return;}
  batches=C.chunks(p.ids);index=0;processed=0;completed=0;duplicates=inputRemoved;inputRemoved=0;
  records=new Map(p.ids.map(br=>[br,{br,city:'',cep:'',flow:'',source:'',status:'Ainda não consultado',seen:false}]));
  await prepare(p.ids);
};
function merge(items,render=true){for(const r of items){if(!current().includes(r.br))continue;const old=records.get(r.br);if(old?.seen&&(old.flow!==r.flow||old.cep!==r.cep)){records.set(r.br,{...r,city:'',source:'',status:'Respostas divergentes; conferir manualmente',seen:true,flow:'Desconhecido'});continue;}if(old?.source==='GEO / malha importada')continue;records.set(r.br,{...r,seen:true});}if(render)display();}
$('next').onclick=()=>{if(!batchRunning)return;batchStop=true;say('Parando após a consulta atual. Nenhum novo lote será iniciado.');display();};
$('importResponse').onclick=()=>{try{const raw=$('response').value;const items=C.parseResponse(raw,current());merge(items);$('response').value='';say(`${items.length} BRs do lote lidos do Response; sentidos desconhecidos permanecem pendentes.`);}catch(e){say('Response não processado: '+e.message);}};
$('map').onchange=async()=>{try{const file=$('map').files[0];if(!file)return;if(file.size>100*1024*1024)throw Error('Arquivo acima de 100 MB; use uma malha regional.');map=C.importMap(JSON.parse(await file.text()));$('mapState').textContent=`${new Set(map.map(x=>x.city)).size}/8 municípios carregados. Confirme que a fonte é oficial e a projeção WGS84.`;}catch(e){map=[];$('mapState').textContent='Malha recusada: '+e.message;}display();};
$('geo').onclick=async()=>{if(!await ask('Consultar somente coordenadas do comprador que sua conta pode acessar normalmente pelo trade_info? Use apenas se autorizado pela SPX. Nenhuma coordenada será enviada a terceiros.'))return;busy=true;geoStop=false;display();const pending=[...records.values()].filter(r=>r.seen&&!r.city);let done=0;try{for(const r of pending){if(geoStop)break;try{const response=await execTab(async id=>{
  if(location.origin!=='https://spx.shopee.com.br')return {error:'Fora do SPX',stop:true};const a=new AbortController();const timer=setTimeout(()=>a.abort(),12000);try{const res=await fetch('/api/fleet_order/order/detail/trade_info?shipment_id='+encodeURIComponent(id),{method:'GET',credentials:'same-origin',cache:'no-store',headers:{accept:'application/json'},signal:a.signal});if([401,403,429].includes(res.status))return {error:'Acesso limitado ou rate limit: '+res.status,stop:true};if(!res.ok)return {error:'Falha HTTP '+res.status};const j=await res.json();if(j?.retcode!==0||j?.data?.scope_denied===true)return {error:'Consulta recusada pelo SPX',stop:true};const d=j.data||{};const perm=d.sensitive_permission||j.sensitive_permission||{};if([...(Array.isArray(perm.blocked_field_list)?perm.blocked_field_list:[]),...(Array.isArray(perm.click_to_view_field_list)?perm.click_to_view_field_list:[])].some(x=>/buyer.*(?:geo|lat|lng|lon|location|coordinate)/i.test(String(x))))return {error:'GEO protegido pela permissão',stop:true};const roots=[d.buyer_info,d.trade_info?.buyer_info,d.order_info?.buyer_info].filter(Boolean);const read=(o,ks)=>{for(const k of ks){const v=o?.[k];if(v!==null&&v!==undefined&&String(v).trim()!=='')return Number(v);}return NaN;};for(const root of roots){for(const p of [root,root.geo,root.location,root.geo_location,root.coordinates].filter(Boolean)){const lat=read(p,['buyer_geo_lat','buyer_latitude','geo_lat','latitude','lat']),lng=read(p,['buyer_geo_lng','buyer_geo_lon','buyer_longitude','geo_lng','geo_lon','longitude','lng','lon']);if(Number.isFinite(lat)&&Number.isFinite(lng)&&Math.abs(lat)<=90&&Math.abs(lng)<=180&&(lat!==0||lng!==0))return {lat,lng};}}return {error:'GEO comprador indisponível'};}catch{return {error:'Consulta falhou ou expirou'};}finally{clearTimeout(timer);}
},[r.br]);if(response?.error){r.status=response.error;if(response.stop){say('GEO interrompido: '+response.error);break;}}else{const value=C.cityByGeo(response?.lat,response?.lng,map);r.city=value.city;r.source=value.city?'GEO / malha importada':'';r.status=value.status;}done++;say(`GEO: ${done}/${pending.length}.`);display();await sleep(650);}catch(e){r.status='Consulta não realizada';say('GEO interrompido: '+e.message);break;}}}finally{busy=false;display();}};
$('stop').onclick=()=>{geoStop=true;};
$('reset').onclick=async()=>{if(records.size&&!await ask('Limpar lista e resultados?'))return;batches=[];index=0;queryStopped=false;processed=0;completed=0;duplicates=0;inputRemoved=0;records.clear();$('input').value='';$('inputStatus').textContent='Duplicados serão removidos automaticamente.';$('response').value='';say('Lista limpa.');display();};
async function copy(two){const all=[...records.values()];if(!all.length){say('Nenhum resultado para copiar.');return;}const result=C.tsv(all,two);try{await navigator.clipboard.writeText(result);say(`${all.length} linhas copiadas (incluindo pendentes identificados).`);}catch(e){say('Não foi possível acessar a área de transferência.');}}
$('copy').onclick=()=>copy(false);$('copy2').onclick=()=>copy(true);$('filter').oninput=display;$('city').onchange=display;$('onlyPending').onchange=display;display();

})();
