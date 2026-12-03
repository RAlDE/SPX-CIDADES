/* SPX-CIDADES v0.1.5 — funções puras, sem rede nem armazenamento. */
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
  function classify(row){const id=br(row.br);const direction=flow(row.flow);const postal=zip(row.cep);const city=direction==='Forward'?cityByCep(postal):'';return {br:id,flow:direction,cep:direction==='Forward'?postal:'',city,source:city?'CEP / faixa local':'',status:city?'A conferir (faixa CEP)':direction==='Return'?'GEO comprador necessário':direction==='Desconhecido'?'Sentido não validado':'CEP ausente/fora da base; GEO necessário'};}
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
  function tsv(rows){return ['BR\tCidade\tCEP comprador\tSentido\tFonte\tSituação',...rows.map(r=>[r.br,r.city,r.cep,r.flow,r.source,r.status].map(x=>String(x??'').replace(/[\r\n\t]/g,' ')).join('\t'))].join('\n');}
  const api={ranges,norm,br,isBR,parseInput,cleanInput,MAX_SEARCH_IDS,BATCH_SIZE,BATCH_DELAY_MS,chunks,zip,cityByCep,flow,classify,parseResponse,runBatches,importMap,cityByGeo,tsv};
  if(typeof module!=='undefined')module.exports=api;else globalThis.CidadesCore=api;
})();
