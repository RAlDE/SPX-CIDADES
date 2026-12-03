const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const dir=path.join(__dirname,'../extension');
const bg=fs.readFileSync(path.join(dir,'background.js'),'utf8'),panel=fs.readFileSync(path.join(dir,'panel.js'),'utf8');
assert(!/chrome\.(tabs|windows)\.(create|update)|awbPrint\/index|window\.open/.test(bg+panel));
assert(panel.includes('attachShadow'));let handler;const calls=[];
const chrome={action:{onClicked:{addListener:f=>{handler=f;}}},scripting:{executeScript:async x=>calls.push(x)}};
new Function('chrome','console',bg)(chrome,console);
(async()=>{await handler({id:8,url:'https://spx.shopee.com.br/#/generalReceiveTaskMgt'});await handler({id:9,url:'https://example.org/'});assert.equal(calls.length,1);assert.equal(calls[0].target.tabId,8);assert.deepEqual(calls[0].files,['core.js','panel.js']);console.log('Acionamento do painel interno OK');})().catch(e=>{console.error(e);process.exitCode=1;});
