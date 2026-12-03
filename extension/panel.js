/* SPX-CIDADES v0.1.1 — consulta explícita na aba SPX atual. */
'use strict';
const C=CidadesCore,$=id=>document.getElementById(id);
const origin='https://spx.shopee.com.br';
let batches=[],index=0,records=new Map(),tabId=null,map=[],busy=false,geoStop=false;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const say=s=>{$('notice').textContent=s;};
function current(){return batches[index]||[];}
function display(){
  const all=[...records.values()],selected=$('city').value;
  const cities=[...new Set(all.map(r=>r.city).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'pt-BR'));
  $('city').replaceChildren(new Option('Todas as cidades',''),...cities.map(c=>new Option(c,c)));if(cities.includes(selected))$('city').value=selected;
  const q=C.norm($('filter').value);const only=$('onlyPending').checked;const c=$('city').value;
  const shown=all.filter(r=>(!q||C.norm(r.br+' '+r.city).includes(q))&&(!c||r.city===c)&&(!only||!r.city));
  $('rows').replaceChildren(...shown.map(r=>{const tr=document.createElement('tr');for(const v of [r.br,r.city||'—',r.cep?`${r.cep.slice(0,5)}-${r.cep.slice(5)}`:'—',r.flow||'—',r.status]){const td=document.createElement('td');td.textContent=v;tr.append(td);}tr.lastChild.className=r.city?'ok':'pending';return tr;}));
  const found=all.filter(r=>r.city).length,seen=all.filter(r=>r.seen).length, batchSeen=current().filter(id=>records.get(id)?.seen).length;
  $('stats').textContent=`${all.length} BRs | ${seen} lidos | ${found} cidades | ${all.length-found} pendentes`+(batches.length?` | Lote ${index+1}/${batches.length}: ${batchSeen}/${current().length}`:'');
  $('next').disabled=busy||queryStopped||index>=batches.length-1;$('geo').disabled=busy||!map.length||tabId==null||!all.some(r=>r.seen&&!r.city);$('start').disabled=busy;$('reset').disabled=busy;$('importResponse').disabled=busy||!current().length;$('stop').disabled=!busy;
}
async function execTab(fn,args=[]){const result=await chrome.scripting.executeScript({target:{tabId},func:fn,args});return result[0]?.result;}
async function sourceTab(){
  const source=new URLSearchParams(location.search).get('source');
  if(!source||!/^\d+$/.test(source))throw Error('Abra o CID pelo ícone em uma aba do SPX.');
  const tab=await chrome.tabs.get(Number(source));
  if(!tab.url||new URL(tab.url).origin!==origin)throw Error('Abra o CID pelo ícone em uma aba autenticada do SPX.');
  tabId=tab.id;
  return tab;
}
// Executada na aba original. Não abre, navega, imprime ou acessa outra página.
async function lookupBatch(ids){
  if(location.origin!=='https://spx.shopee.com.br')return {error:'A aba original não está no SPX.',stop:true};
  if(!Array.isArray(ids)||ids.length<1||ids.length>200||!ids.every(x=>/^BR[A-Z0-9]{10,18}$/.test(x)))return {error:'Lote inválido.',stop:true};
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
async function prepare(){
  if(!current().length)return;busy=true;queryStopped=false;display();
  try{
    await sourceTab();
    say('Consultando lote '+(index+1)+'/'+batches.length+' na aba SPX atual...');
    const result=await execTab(lookupBatch,[current()]);
    if(result?.error)throw Error(result.error);
    const rows=C.parseResponse(result,current());
    merge(rows);
    for(const id of current()){const r=records.get(id);if(!r.seen)r.status='Não retornado pelo SPX';}
    say(rows.length+'/'+current().length+' BRs retornados. '+(index<batches.length-1?'Use Próximo lote para continuar.':'Consulta concluída.')+' Nenhuma página foi aberta.');
  }catch(e){queryStopped=true;say('Consulta interrompida: '+e.message+' Não tente contornar bloqueios.');}
  finally{busy=false;display();}
}
$('start').onclick=async()=>{
  const p=C.parseInput($('input').value);
  if(!p.ids.length){say('Cole BRs válidos.');return;}
  if(p.invalid.length){say(p.invalid.length+' item(ns) inválido(s). Corrija a lista antes de pesquisar.');return;}
  if(records.size&&!confirm('Iniciar nova lista? Copie os resultados anteriores se necessário.'))return;
  if(!confirm('Teste de consulta AWB na sessão atual. O POST Confirmar ainda não teve seus efeitos verificados de forma independente. Continue somente se o uso for autorizado pela SPX e se você confirmou que a ação é apenas de consulta. Não será aberta página de etiquetas nem executada impressão.'))return;
  batches=C.chunks(p.ids);index=0;records=new Map(p.ids.map(br=>[br,{br,city:'',cep:'',flow:'',source:'',status:'Aguardando consulta',seen:false}]));
  await prepare();
};
function merge(items){for(const r of items){if(!current().includes(r.br))continue;const old=records.get(r.br);if(old?.seen&&(old.flow!==r.flow||old.cep!==r.cep)){records.set(r.br,{...r,city:'',source:'',status:'Respostas divergentes; conferir manualmente',seen:true,flow:'Desconhecido'});continue;}if(old?.source==='GEO / malha importada')continue;records.set(r.br,{...r,seen:true});}display();}
$('next').onclick=async()=>{if(current().some(id=>!records.get(id)?.seen)&&!confirm('Há BRs não lidos neste lote. Avançar e mantê-los pendentes?'))return;index++;await prepare();};
$('importResponse').onclick=()=>{try{const raw=$('response').value;const items=C.parseResponse(raw,current());merge(items);$('response').value='';say(`${items.length} BRs do lote lidos do Response; sentidos desconhecidos permanecem pendentes.`);}catch(e){say('Response não processado: '+e.message);}};
$('map').onchange=async()=>{try{const file=$('map').files[0];if(!file)return;if(file.size>100*1024*1024)throw Error('Arquivo acima de 100 MB; use uma malha regional.');map=C.importMap(JSON.parse(await file.text()));$('mapState').textContent=`${new Set(map.map(x=>x.city)).size}/8 municípios carregados. Confirme que a fonte é oficial e a projeção WGS84.`;}catch(e){map=[];$('mapState').textContent='Malha recusada: '+e.message;}display();};
$('geo').onclick=async()=>{if(!confirm('Consultar somente coordenadas do comprador que sua conta pode acessar normalmente pelo trade_info? Use apenas se autorizado pela SPX. Nenhuma coordenada será enviada a terceiros.'))return;busy=true;geoStop=false;display();const pending=[...records.values()].filter(r=>r.seen&&!r.city);let done=0;try{for(const r of pending){if(geoStop)break;try{const response=await execTab(async id=>{
  if(location.origin!=='https://spx.shopee.com.br')return {error:'Fora do SPX',stop:true};const a=new AbortController();const timer=setTimeout(()=>a.abort(),12000);try{const res=await fetch('/api/fleet_order/order/detail/trade_info?shipment_id='+encodeURIComponent(id),{method:'GET',credentials:'same-origin',cache:'no-store',headers:{accept:'application/json'},signal:a.signal});if([401,403,429].includes(res.status))return {error:'Acesso limitado ou rate limit: '+res.status,stop:true};if(!res.ok)return {error:'Falha HTTP '+res.status};const j=await res.json();if(j?.retcode!==0||j?.data?.scope_denied===true)return {error:'Consulta recusada pelo SPX',stop:true};const d=j.data||{};const perm=d.sensitive_permission||j.sensitive_permission||{};if([...(Array.isArray(perm.blocked_field_list)?perm.blocked_field_list:[]),...(Array.isArray(perm.click_to_view_field_list)?perm.click_to_view_field_list:[])].some(x=>/buyer.*(?:geo|lat|lng|lon|location|coordinate)/i.test(String(x))))return {error:'GEO protegido pela permissão',stop:true};const roots=[d.buyer_info,d.trade_info?.buyer_info,d.order_info?.buyer_info].filter(Boolean);const read=(o,ks)=>{for(const k of ks){const v=o?.[k];if(v!==null&&v!==undefined&&String(v).trim()!=='')return Number(v);}return NaN;};for(const root of roots){for(const p of [root,root.geo,root.location,root.geo_location,root.coordinates].filter(Boolean)){const lat=read(p,['buyer_geo_lat','buyer_latitude','geo_lat','latitude','lat']),lng=read(p,['buyer_geo_lng','buyer_geo_lon','buyer_longitude','geo_lng','geo_lon','longitude','lng','lon']);if(Number.isFinite(lat)&&Number.isFinite(lng)&&Math.abs(lat)<=90&&Math.abs(lng)<=180&&(lat!==0||lng!==0))return {lat,lng};}}return {error:'GEO comprador indisponível'};}catch{return {error:'Consulta falhou ou expirou'};}finally{clearTimeout(timer);}
},[r.br]);if(response?.error){r.status=response.error;if(response.stop){say('GEO interrompido: '+response.error);break;}}else{const value=C.cityByGeo(response?.lat,response?.lng,map);r.city=value.city;r.source=value.city?'GEO / malha importada':'';r.status=value.status;}done++;say(`GEO: ${done}/${pending.length}.`);display();await sleep(650);}catch(e){r.status='Consulta não realizada';say('GEO interrompido: '+e.message);break;}}}finally{busy=false;display();}};
$('stop').onclick=()=>{geoStop=true;};
$('reset').onclick=()=>{if(records.size&&!confirm('Limpar lista e resultados?'))return;batches=[];index=0;records.clear();$('input').value='';$('response').value='';say('Lista limpa.');display();};
async function copy(two){const all=[...records.values()];if(!all.length){say('Nenhum resultado para copiar.');return;}const result=two?['BR\tCidade',...all.map(r=>`${r.br}\t${r.city||'Não identificada'}`)].join('\n'):C.tsv(all);try{await navigator.clipboard.writeText(result);say(`${all.length} linhas copiadas (incluindo pendentes identificados).`);}catch(e){say('Não foi possível acessar a área de transferência.');}}
$('copy').onclick=()=>copy(false);$('copy2').onclick=()=>copy(true);$('filter').oninput=display;$('city').onchange=display;$('onlyPending').onchange=display;display();
