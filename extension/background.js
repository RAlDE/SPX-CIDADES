// SPX-CIDADES v0.1.2 — injeta na aba atual, sem janela/aba externa.
chrome.action.onClicked.addListener(async tab=>{
  if(!Number.isInteger(tab.id)||!tab.url||!/^https:\/\/spx\.shopee\.com\.br(?:\/|$)/.test(tab.url))return;
  try{await chrome.scripting.executeScript({target:{tabId:tab.id},files:['core.js','panel.js']});}
  catch(error){console.warn('[CID] Painel não aberto:',String(error?.message||error));}
});
