'use strict';
const $=id=>document.getElementById(id);
const request=(type,extra={})=>chrome.runtime.sendMessage({type,...extra});
let busy=false;
async function execute(type,extra={}){
  if(busy)return;busy=true;
  for(const id of ['save','check','clear'])$(id).disabled=true;
  $('status').textContent='Conferindo...';
  try{
    const r=await request(type,extra);
    if(!r?.ok)throw Error(r?.error||'Falha no carregador.');
    const state=await request('CID_STATUS');
    $('configured').textContent=state?.configured?'Acesso local configurado.':'Acesso privado ainda não configurado.';
    $('status').textContent=r.version?'Versão remota: '+r.version+'. Acesso conferido.':state?.status?.message||'Pronto para configurar.';
  }catch(e){$('status').textContent=e.message||'Falha no carregador.';}
  finally{busy=false;$('token').value='';for(const id of ['save','check','clear'])$(id).disabled=false;}
}
$('save').onclick=()=>execute('CID_SAVE_TOKEN',{token:$('token').value});
$('check').onclick=()=>execute('CID_CHECK');
$('clear').onclick=()=>execute('CID_CLEAR_TOKEN');
execute('CID_STATUS');
