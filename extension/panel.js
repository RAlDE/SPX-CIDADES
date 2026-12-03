/* SPX-CIDADES v0.1.0 — piloto assistido, sem POST ou impressão. */
'use strict';
const C=CidadesCore,$=id=>document.getElementById(id);
const origin='https://spx.shopee.com.br',awb=origin+'/#/awbPrint/index';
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
  $('read').disabled=busy||tabId==null||!current().length;$('next').disabled=busy||index>=batches.length-1;$('geo').disabled=busy||!map.length||tabId==null||!all.some(r=>r.seen&&!r.city&&r.flow!=='Desconhecido');$('start').disabled=busy;$('reset').disabled=busy;$('importResponse').disabled=busy||!current().length;$('stop').disabled=!busy;
}
async function execTab(fn,args=[]){const result=await chrome.scripting.executeScript({target:{tabId},func:fn,args});return result[0]?.result;}
async function prepare(){
  if(!current().length)return;busy=true;display();
  try{
    let t;try{if(tabId!=null)t=await chrome.tabs.get(tabId);}catch{};
    if(!t||!String(t.url||'').startsWith(awb)){
      const sourceId=Number(new URLSearchParams(location.search).get('source'));
      let sourceWindow;try{const source=await chrome.tabs.get(sourceId);const win=await chrome.windows.get(source.windowId);if(win.type==='normal')sourceWindow=win.id;}catch{}
      if(sourceWindow==null){const normal=(await chrome.windows.getAll({windowTypes:['normal']}))[0];sourceWindow=normal?.id;}
      if(sourceWindow==null){const win=await chrome.windows.create({url:awb,type:'normal',focused:true});t=win.tabs?.[0];if(!t)throw Error('Aba não encontrada');}else{t=await chrome.tabs.create({windowId:sourceWindow,url:awb,active:true});await chrome.windows.update(sourceWindow,{focused:true});}tabId=t.id;
    }else {await chrome.tabs.update(tabId,{active:true});await chrome.windows.update(t.windowId,{focused:true});}
    const value=current().join('\n');let success=false;
    for(let i=0;i<30;i++){try{success=await execTab((val)=>{
      if(location.origin!=='https://spx.shopee.com.br'||location.hash!=='#/awbPrint/index')return false;
      const visible=[...document.querySelectorAll('textarea')].filter(x=>x.getBoundingClientRect().width>0&&x.getBoundingClientRect().height>0&&!x.disabled&&!x.readOnly);
      if(visible.length!==1)return false;const el=visible[0];const set=Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set;set.call(el,val);el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));return el.value===val;
    },[value]);if(success)break;}catch{}await sleep(400);}
    say(success?`Lote ${index+1} preparado (${current().length} BRs). Na aba SPX, confira a lista e clique em Confirmar. Depois volte aqui e clique em Ler resultados visíveis. Se houver paginação, leia cada página antes de avançar.`:`A aba foi aberta, mas o campo não foi identificado. Confirme sua sessão e cole manualmente os BRs deste lote. Não houve consulta automática.`);
  }catch(e){say('Não foi possível abrir a consulta: '+e.message);}finally{busy=false;display();}
}
$('start').onclick=async()=>{const p=C.parseInput($('input').value);if(!p.ids.length){say('Cole BRs válidos.');return;}if(p.invalid.length){say(`${p.invalid.length} item(ns) inválido(s). Corrija a lista antes de pesquisar.`);return;}if(records.size&&!confirm('Iniciar nova lista? Copie os resultados anteriores se necessário.'))return;batches=C.chunks(p.ids);index=0;records=new Map(p.ids.map(br=>[br,{br,city:'',cep:'',flow:'',source:'',status:'Aguardando consulta',seen:false}]));await prepare();};
function merge(items){for(const r of items){if(!current().includes(r.br))continue;const old=records.get(r.br);if(old?.seen&&(old.flow!==r.flow||old.cep!==r.cep)){records.set(r.br,{...r,city:'',source:'',status:'Respostas divergentes; conferir manualmente',seen:true,flow:'Desconhecido'});continue;}if(old?.source==='GEO / malha importada')continue;records.set(r.br,{...r,seen:true});}display();}
$('read').onclick=async()=>{busy=true;display();try{const result=await execTab(ids=>{
  if(location.origin!=='https://spx.shopee.com.br'||location.hash!=='#/awbPrint/index')return {error:'A aba não está na consulta de etiquetas.'};
  const n=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase();
  const wanted=new Set(ids);const visible=e=>e.getBoundingClientRect().width>0&&e.getBoundingClientRect().height>0;
  const heads=[...document.querySelectorAll('tr')].filter(r=>visible(r)&&r.querySelector('th')).map(r=>{const cells=[...r.cells].map(c=>n(c.innerText));return {r,cells,z:cells.findIndex(s=>s==='zipcode'||s==='zip code'||s==='cep'),f:cells.findIndex(s=>s==='sentido'||s==='direction')};}).filter(h=>h.z>=0&&h.f>=0);
  if(!heads.length)return {error:'Cabeçalhos Zipcode/Sentido não encontrados; use o Response sanitizado ou confira a tela.'};
  const out=[];for(const h of heads){const root=h.r.closest('.ant-table')||h.r.closest('table');for(const row of root.querySelectorAll('tr')){if(!visible(row)||row.querySelector('th'))continue;const cells=[...row.cells];const id=String(cells[0]?.innerText||'').trim().toUpperCase();if(!wanted.has(id)||cells.length<=Math.max(h.z,h.f))continue;out.push({br:id,cep:String(cells[h.z].innerText||'').trim(),flow:String(cells[h.f].innerText||'').trim()});}}
  const unique=new Map();for(const r of out){if(unique.has(r.br)&&JSON.stringify(unique.get(r.br))!==JSON.stringify(r))return {error:'Resultados divergentes para o mesmo BR.'};unique.set(r.br,r);}return {rows:[...unique.values()]};
},[current()]);if(result?.error)throw Error(result.error);const rows=(result?.rows||[]).map(C.classify);merge(rows);say(rows.length?`${rows.length} resultado(s) desta página lido(s). Leia as demais páginas se necessário. BRs ausentes continuam pendentes.`:'Nenhum BR do lote encontrado na tabela visível. Confira se a consulta foi confirmada.');}catch(e){say('Leitura não realizada: '+e.message);}finally{busy=false;display();}};
$('next').onclick=async()=>{if(current().some(id=>!records.get(id)?.seen)&&!confirm('Há BRs não lidos neste lote. Avançar e mantê-los pendentes?'))return;index++;await prepare();};
$('importResponse').onclick=()=>{try{const raw=$('response').value;const items=C.parseResponse(raw,current());merge(items);$('response').value='';say(`${items.length} BRs do lote lidos do Response; sentidos desconhecidos permanecem pendentes.`);}catch(e){say('Response não processado: '+e.message);}};
$('map').onchange=async()=>{try{const file=$('map').files[0];if(!file)return;if(file.size>100*1024*1024)throw Error('Arquivo acima de 100 MB; use uma malha regional.');map=C.importMap(JSON.parse(await file.text()));$('mapState').textContent=`${new Set(map.map(x=>x.city)).size}/8 municípios carregados. Confirme que a fonte é oficial e a projeção WGS84.`;}catch(e){map=[];$('mapState').textContent='Malha recusada: '+e.message;}display();};
$('geo').onclick=async()=>{if(!confirm('Consultar somente coordenadas do comprador que sua conta pode acessar normalmente pelo trade_info? Use apenas se autorizado pela SPX. Nenhuma coordenada será enviada a terceiros.'))return;busy=true;geoStop=false;display();const pending=[...records.values()].filter(r=>r.seen&&!r.city&&r.flow!=='Desconhecido');let done=0;try{for(const r of pending){if(geoStop)break;try{const response=await execTab(async id=>{
  if(location.origin!=='https://spx.shopee.com.br')return {error:'Fora do SPX',stop:true};const a=new AbortController();const timer=setTimeout(()=>a.abort(),12000);try{const res=await fetch('/api/fleet_order/order/detail/trade_info?shipment_id='+encodeURIComponent(id),{method:'GET',credentials:'same-origin',cache:'no-store',headers:{accept:'application/json'},signal:a.signal});if([401,403,429].includes(res.status))return {error:'Acesso limitado ou rate limit: '+res.status,stop:true};if(!res.ok)return {error:'Falha HTTP '+res.status};const j=await res.json();if(j?.retcode!==0||j?.data?.scope_denied===true)return {error:'Consulta recusada pelo SPX',stop:true};const d=j.data||{};const perm=d.sensitive_permission||j.sensitive_permission||{};if([...(Array.isArray(perm.blocked_field_list)?perm.blocked_field_list:[]),...(Array.isArray(perm.click_to_view_field_list)?perm.click_to_view_field_list:[])].some(x=>/buyer.*(?:geo|lat|lng|lon|location|coordinate)/i.test(String(x))))return {error:'GEO protegido pela permissão',stop:true};const roots=[d.buyer_info,d.trade_info?.buyer_info,d.order_info?.buyer_info].filter(Boolean);const read=(o,ks)=>{for(const k of ks){const v=o?.[k];if(v!==null&&v!==undefined&&String(v).trim()!=='')return Number(v);}return NaN;};for(const root of roots){for(const p of [root,root.geo,root.location,root.geo_location,root.coordinates].filter(Boolean)){const lat=read(p,['buyer_geo_lat','buyer_latitude','geo_lat','latitude','lat']),lng=read(p,['buyer_geo_lng','buyer_geo_lon','buyer_longitude','geo_lng','geo_lon','longitude','lng','lon']);if(Number.isFinite(lat)&&Number.isFinite(lng)&&Math.abs(lat)<=90&&Math.abs(lng)<=180&&(lat!==0||lng!==0))return {lat,lng};}}return {error:'GEO comprador indisponível'};}catch{return {error:'Consulta falhou ou expirou'};}finally{clearTimeout(timer);}
},[r.br]);if(response?.error){r.status=response.error;if(response.stop){say('GEO interrompido: '+response.error);break;}}else{const value=C.cityByGeo(response?.lat,response?.lng,map);r.city=value.city;r.source=value.city?'GEO / malha importada':'';r.status=value.status;}done++;say(`GEO: ${done}/${pending.length}.`);display();await sleep(650);}catch(e){r.status='Consulta não realizada';say('GEO interrompido: '+e.message);break;}}}finally{busy=false;display();}};
$('stop').onclick=()=>{geoStop=true;};
$('reset').onclick=()=>{if(records.size&&!confirm('Limpar lista e resultados?'))return;batches=[];index=0;records.clear();$('input').value='';$('response').value='';say('Lista limpa.');display();};
async function copy(two){const all=[...records.values()];if(!all.length){say('Nenhum resultado para copiar.');return;}const result=two?['BR\tCidade',...all.map(r=>`${r.br}\t${r.city||'Não identificada'}`)].join('\n'):C.tsv(all);try{await navigator.clipboard.writeText(result);say(`${all.length} linhas copiadas (incluindo pendentes identificados).`);}catch(e){say('Não foi possível acessar a área de transferência.');}}
$('copy').onclick=()=>copy(false);$('copy2').onclick=()=>copy(true);$('filter').oninput=display;$('city').onchange=display;$('onlyPending').onchange=display;display();
