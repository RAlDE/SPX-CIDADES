// SPX-CIDADES Loader 1.0.0. Remote user-script only, never extension-page eval.
// GitHub credential stays in trusted extension storage. No SPX data goes to GitHub.
'use strict';
const API='https://api.github.com/repos/RAlDE/SPX-CIDADES';
const MODULE_PATH='modules/cidades/module.js';
const TOKEN_KEY='cidGithubReadToken';
const STATUS_KEY='cidLoaderStatus';
const WORLD='cid-modular';
const SPX=/^https:\/\/spx\.shopee\.com\.br(?:\/|$)/;
const running=new Set();
let cached=null;
async function secureStorage(){await chrome.storage.local.setAccessLevel({accessLevel:'TRUSTED_CONTEXTS'});}
async function setStatus(message,version=''){await chrome.storage.local.set({[STATUS_KEY]:{message,version,at:new Date().toISOString()}});}
function header(token,raw){return {Accept:raw?'application/vnd.github.raw+json':'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28',...(token?{Authorization:'Bearer '+token}:{})};}
async function github(path,token,raw=false){
  if(!/^\/(?:commits\/main|contents\/(?:catalog\.json|modules\/cidades\/module\.js)\?ref=[a-f0-9]{40})$/.test(path))throw Error('Caminho GitHub não autorizado.');
  const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),15000);
  try{
    const response=await fetch(API+path,{method:'GET',headers:header(token,raw),credentials:'omit',redirect:'error',cache:'no-store',signal:ctrl.signal});
    if(!response.ok){
      if([401,403,404].includes(response.status))throw Error('GitHub: acesso de leitura não autorizado ou expirado (HTTP '+response.status+'). Configure o acesso nas opções do CID.');
      throw Error('GitHub: falha HTTP '+response.status+'.');
    }
    return raw?await response.text():await response.json();
  }catch(e){if(e?.name==='AbortError')throw Error('GitHub: tempo de consulta esgotado.');throw e;}
  finally{clearTimeout(timer);}
}
async function latest(token,force=false){
  const head=await github('/commits/main',token);
  const sha=String(head?.sha||'');
  if(!/^[a-f0-9]{40}$/.test(sha))throw Error('GitHub: revisão inválida.');
  if(!force&&cached?.sha===sha)return cached;
  const cat=JSON.parse(await github('/contents/catalog.json?ref='+sha,token,true));
  const m=cat?.module;
  if(cat?.schemaVersion!==1||cat.name!=='SPX-CIDADES'||m?.id!=='cidades'||m.enabled!==true||m.path!==MODULE_PATH||!Array.isArray(m.matches)||m.matches.length!==1||m.matches[0]!=='https://spx.shopee.com.br/*'||!/^\d+\.\d+\.\d+$/.test(m.version))throw Error('Catálogo CID inválido ou desativado.');
  const code=await github('/contents/'+MODULE_PATH+'?ref='+sha,token,true);
  if(typeof code!=='string'||code.length>500000||!code.startsWith('// SPX-CIDADES-MODULE:'+m.version+'\n'))throw Error('Módulo incompleto ou versão divergente.');
  cached={sha,version:m.version,code};
  return cached;
}
function wrap(module){
  const v=JSON.stringify(module.version);
  // Existing version may have a query running. Do not destroy it or reload SPX automatically.
  return '(()=>{if(location.origin!=="https://spx.shopee.com.br")return "outside";const prior=globalThis.__SPX_CIDADES_PANEL__;if(prior?.host?.isConnected&&prior.version!=='+v+'){prior.notifyUpdate?.('+v+');return "reload";}if(!prior?.host?.isConnected&&document.querySelector("[id^=spx-cidades-overlay-]"))return "reload";\n'+module.code+'\nreturn "ok";})()';
}
async function badge(tabId,text,title){
  await chrome.action.setBadgeText({tabId,text});
  await chrome.action.setBadgeBackgroundColor({tabId,color:text==='ERR'?'#b91c1c':text==='F5'?'#b45309':'#475569'});
  await chrome.action.setTitle({tabId,title});
}
async function openPanel(tab){
  if(!Number.isInteger(tab?.id)||!SPX.test(tab.url||'')||running.has(tab.id))return;
  running.add(tab.id);
  try{
    await secureStorage();
    if(!chrome.userScripts?.execute)throw Error('Ative Permitir scripts de usuário nos detalhes do CID e use Chrome 138+.');
    const state=await chrome.storage.local.get(TOKEN_KEY);
    await badge(tab.id,'…','CID: consultando versão no GitHub');
    const module=await latest(state[TOKEN_KEY]||'');
    const result=await chrome.userScripts.execute({target:{tabId:tab.id},world:'USER_SCRIPT',worldId:WORLD,js:[{code:wrap(module)}]});
    if(!Array.isArray(result)||result.length!==1||result[0]?.error)throw Error('Não foi possível executar o módulo nesta página.');
    if(result[0].result==='reload'){
      await badge(tab.id,'F5','CID '+module.version+' disponível: copie resultados e recarregue o SPX (F5)');
      await setStatus('Nova versão disponível. Recarregue a página SPX após copiar os resultados.',module.version);
    }else if(result[0].result==='ok'){
      await badge(tab.id,'','CID '+module.version+' — abrir / ocultar painel');
      await setStatus('Módulo atualizado e executado na aba SPX.',module.version);
    }else throw Error('A aba mudou ou o módulo não confirmou execução.');
  }catch(e){
    const message=String(e?.message||'Falha ao abrir CID');
    // Only controlled error text; no credential, response body, URL or customer data in status.
    const safe=/^GitHub:|^Catálogo CID|^Módulo incompleto|^Ative Permitir|^Não foi possível|^A aba mudou/.test(message)?message:'Falha no carregador. Confira acesso GitHub e Permitir scripts de usuário nas opções do CID.';
    await badge(tab.id,'ERR',safe).catch(()=>{});
    await setStatus(safe).catch(()=>{});
  }finally{running.delete(tab.id);}
}
chrome.action.onClicked.addListener(openPanel);
chrome.runtime.onInstalled.addListener(()=>{secureStorage().catch(()=>{});});
chrome.runtime.onStartup.addListener(()=>{secureStorage().catch(()=>{});});
chrome.runtime.onMessage.addListener((message,sender,reply)=>{
  // Only the local options page may read/write loader configuration.
  if(sender?.id!==chrome.runtime.id||sender?.url!==chrome.runtime.getURL('options.html'))return false;
  if(!['CID_STATUS','CID_SAVE_TOKEN','CID_CLEAR_TOKEN','CID_CHECK'].includes(message?.type))return false;
  (async()=>{
    await secureStorage();
    const state=await chrome.storage.local.get([TOKEN_KEY,STATUS_KEY]);
    if(message.type==='CID_STATUS')return {ok:true,configured:!!state[TOKEN_KEY],status:state[STATUS_KEY]||null};
    if(message.type==='CID_CLEAR_TOKEN'){
      cached=null;await chrome.storage.local.remove([TOKEN_KEY,STATUS_KEY]);return {ok:true,configured:false};
    }
    if(message.type==='CID_SAVE_TOKEN'){
      const token=String(message.token||'').trim();
      if(!/^github_pat_[A-Za-z0-9_]{20,300}$/.test(token))return {ok:false,error:'Use um fine-grained personal access token do GitHub, restrito a este repositório e Contents: Read-only.'};
      const module=await latest(token,true);
      await chrome.storage.local.set({[TOKEN_KEY]:token});
      await setStatus('Acesso de leitura validado.',module.version);
      return {ok:true,configured:true,version:module.version};
    }
    const module=await latest(state[TOKEN_KEY]||'',true);
    await setStatus('Catálogo e módulo conferidos no GitHub.',module.version);
    return {ok:true,configured:!!state[TOKEN_KEY],version:module.version};
  })().then(reply).catch(e=>{
    const m=String(e?.message||'');
    reply({ok:false,error:/^GitHub:|^Catálogo CID|^Módulo incompleto/.test(m)?m:'Não foi possível conferir o acesso. Verifique a conexão e as permissões.'});
  });
  return true;
});
