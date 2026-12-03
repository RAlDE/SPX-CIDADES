const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..');
const bg=fs.readFileSync(path.join(root,'extension/background.js'),'utf8'),panel=fs.readFileSync(path.join(root,'extension/panel.js'),'utf8');
assert(!/chrome\.(tabs|windows)\.(create|update|reload)|awbPrint\/index|window\.open/.test(bg+panel));
assert(panel.includes('attachShadow'));assert(bg.includes("world:'USER_SCRIPT'"));assert(bg.includes("chrome.userScripts.execute"));console.log('Estrutura do painel interno OK');
