// SPX-CIDADES v0.1.0 — janela independente, sem consulta automática.
let panelId;
chrome.action.onClicked.addListener(async tab => {
  if (panelId != null) {
    try { await chrome.windows.update(panelId,{focused:true}); return; } catch { panelId=undefined; }
  }
  const w = await chrome.windows.create({url:chrome.runtime.getURL('panel.html')+'?source='+encodeURIComponent(tab.id ?? ''),type:'popup',width:930,height:760,focused:true});
  panelId=w.id;
});
chrome.windows.onRemoved.addListener(id=>{if(id===panelId)panelId=undefined;});
