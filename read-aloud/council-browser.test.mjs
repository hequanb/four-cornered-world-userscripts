import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {existsSync} from 'node:fs';
import {mkdtemp,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {resolve,join,dirname} from 'node:path';

const browser=[process.env.CHROME,'C:/Program Files/Google/Chrome/Application/chrome.exe','/usr/bin/chromium','/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(p=>p && existsSync(p));
const game=`<!doctype html><meta charset="utf-8">
<article data-id="4" class="reply"><p class="prose">夜幕落下。</p></article>
<div role="dialog" aria-label="小队商议"><header class="tk-bar"></header>
<div class="tk-roll"><div class="tk-line"><div class="tk-slip"><b class="tk-name">巡夜人</b><p>早安。</p></div></div></div>
<div class="tk-tray"><textarea></textarea><div class="tk-foot"><button title="让他们把上一轮重说一遍">再重说</button>
<button title="不插话，让他们顺着议题接着商量">續接着聊</button><button title="撤回上轮">撤回上轮</button></div></div></div>
<iframe title="酒馆插件" src="/receiver"></iframe>
<script>
window.rounds=[];window.details=[];
window.requestAnimationFrame=fn=>setTimeout(fn,5);
window.cancelAnimationFrame=clearTimeout;
async function run(){
  const wait=ms=>new Promise(r=>setTimeout(r,ms));
  async function until(check,label){for(let i=0;i<150;i++){if(check())return;await wait(20)}throw Error(label)}
  function check(ok,label){if(!ok)throw Error(label)}
  const q=s=>document.querySelector(s),roll=q('.tk-roll');
  await until(()=>q('[aria-label="朗读第 1 轮商议"]'),'新版工具栏未挂载');
  check(!window.rounds.length,'打开历史会话不应自动播放');
  const room=q('iframe[title="酒馆插件"]');room.remove();
  q('button[title*="顺着"]').click();
  const retry=q('button[title*="重说"]');retry.disabled=true;
  roll.insertAdjacentHTML('beforeend','<div class="tk-line cont"><div class="tk-slip"><p>第一句。</p></div></div>');
  await wait(60);check(!window.rounds.length,'等待整轮定稿');
  roll.insertAdjacentHTML('beforeend','<div class="tk-line cont"><div class="tk-slip"><p>第二句。</p></div></div>');
  retry.disabled=false;
  await until(()=>q('.tk-bar').textContent.includes('等待酒馆语音插件'),'定稿时接收端还没到');
  document.body.append(room);
  await until(()=>window.rounds.length,'插件延迟挂载后未重新提交定稿的发言');
  const [first]=window.rounds;
  check(first.rows.length===2 && first.rows.every(r=>r.speaker==='巡夜人') && first.rows[1].text==='第二句。','续聊分轮或署名不匹配');
  const nextRoom=room.cloneNode(false);room.replaceWith(nextRoom);
  await new Promise(r=>nextRoom.addEventListener('load',r,{once:true}));
  roll.insertAdjacentHTML('beforeend','<div class="tk-line me"><div class="tk-note"><span class="tk-me-stamp">何</span><p>谁？</p></div></div><div class="tk-line"><div class="tk-slip"><b class="tk-name">信使</b><p>是我。</p></div></div>');
  await until(()=>window.rounds.length===2,'玩家插话后未派发');
  check(window.rounds[1].rows.map(r=>r.speaker).join('/')==='何/信使','玩家署名或顺序不符');
  const inspect=q('.tk-note > .aistudio-debug-button');
  inspect.click();
  await until(()=>q('.aistudio-debug-view')?.textContent.includes('这是最终指令'),'详情缺少实际演绎指令');
  check(window.details.at(-1).anchor===0 && window.details.at(-1).rows.length===2,'详情关联到了错误的台词');
  check(!window.details.some(d=>d.detail),'打开气泡就加载了详细数据');
  q('.aistudio-debug-view details').open=true;
  await until(()=>q('.aistudio-debug-view pre')?.textContent.includes('RAW_TTS_REQUEST'),'默认没有单独加载最新请求');
  const picker=q('.aistudio-debug-view select');check(picker?.options.length===3,'没有提供跨步骤与重试的选择器');
  picker.value='21';picker.dispatchEvent(new Event('change'));
  await until(()=>q('.aistudio-debug-view pre')?.textContent.includes('RAW_MODEL_TEXT'),'未按需读取所选模型请求');
  check(!q('.aistudio-debug-view pre').textContent.includes('RAW_TTS_REQUEST'),'保留了上一份详细原文');
  picker.value='18';picker.dispatchEvent(new Event('change'));
  await until(()=>q('.aistudio-debug-view pre')?.textContent.includes('RAW_PARSE_ERROR'),'无法查看之前失败的尝试');
  check(window.details.filter(d=>d.detail).map(d=>d.requestId).join(',')==='24,21,18','批量拉取了原始请求');
  q('.aistudio-debug-view details').open=false;
  await until(()=>q('.aistudio-debug-view pre').textContent==='','收起后仍占用原文');
  check(window.rounds.length===2,'查看详情意外触发合成');
  q('article .aistudio-debug-button').click();
  await until(()=>window.details.at(-1).floor===4,'正文详情未关联楼层');
  check(window.details.at(-1).rows.join('')==='夜幕落下。','按钮或历史详情被当作原文');
  q('article').dataset.id='8';
  await until(()=>!q('article .aistudio-debug-view'),'复用楼层容器时遗留旧楼层详情');
  q('article .aistudio-debug-button').click();
  await until(()=>window.details.at(-1).floor===8,'复用后未读取新楼层的详情');
  q('article').removeAttribute('data-id');
  await until(()=>!q('article .aistudio-debug-view') && !q('article .aistudio-native-reading'),'清空楼层身份时遗留旧详情或按钮');
  q('article').dataset.id='9';
  await until(()=>q('article .aistudio-debug-button'),'新楼层没有恢复段落按钮');
  q('article .aistudio-debug-button').click();
  await until(()=>window.details.at(-1).floor===9,'恢复后的段落详情引用旧楼层');
  q('article p.prose').remove();
  await until(()=>!q('article .aistudio-debug-view'),'删除原文后遗留调试详情');
  const dialog=q('[role="dialog"]');const cover=document.createElement('section');dialog.before(cover);cover.append(dialog);
  cover.hidden=true;
  await until(()=>!dialog.querySelector('.aistudio-council-tts'),'商议隐藏后遗留控件');
  cover.hidden=false;
  await until(()=>dialog.querySelector('[aria-label="朗读第 3 轮商议"]'),'商议再显示后丢失朗读控件或已见的续聊分轮');
  check(window.rounds.length===2,'商议重新显示时重复合成历史发言');
  const old=roll.querySelector('.tk-line');
  old.querySelector('.aistudio-debug-button').click();
  await until(()=>q('.aistudio-debug-view')?.textContent.includes('这是最终指令'),'测试气泡详情未展开');
  old.innerHTML='<div class="tk-said"><b>旧版角色</b><span>旧版台词</span></div>';
  await until(()=>old.querySelector('.aistudio-debug-button'),'旧版气泡回归');
  await until(()=>!q('.aistudio-debug-view'),'商议重写后遗留旧发言的详情');
  const beforeRetry=window.rounds.length;
  const last=roll.querySelector('.tk-line:last-child');
  retry.click();
  retry.disabled=true;
  last.querySelector('.tk-slip > p').replaceWith(last.querySelector('.tk-slip > p').cloneNode(true));
  retry.disabled=false;
  await until(()=>window.rounds.length===beforeRetry+1,'同一帧内完成的同文重说未提交');
  check(window.rounds.at(-1).rows.map(r=>r.speaker+'/'+r.text).join('|')==='何/谁？|信使/是我。','同文重说丢失玩家发言或混入历史');
  retry.click();retry.disabled=true;await wait(80);retry.disabled=false;await wait(80);
  check(window.rounds.length===beforeRetry+1,'只有忙碌开关、没有新发言时重播了旧轮');
  q('button[title*="顺着"]').click();
  const npcMarkup='<div class="tk-line"><div class="tk-slip"><b class="tk-name">信使</b><p>是我。</p></div></div>';
  roll.insertAdjacentHTML('beforeend',npcMarkup+npcMarkup);
  await until(()=>window.rounds.length===beforeRetry+2,'两轮 NPC 说相同台词时未识别续聊');
  check(window.rounds.at(-1).rows.length===2,'NPC 单独续聊时重复了玩家上一轮的台词');
  retry.click();roll.lastElementChild.remove();await wait(80);
  check(window.rounds.length===beforeRetry+2,'重说时部分旧发言暂留却被当作新答复');
  roll.lastElementChild.remove();await wait(80);
  check(window.rounds.length===beforeRetry+2,'重说时移除末轮却播放了前一轮');
  roll.insertAdjacentHTML('beforeend',npcMarkup);
  await until(()=>window.rounds.length===beforeRetry+3,'末轮重说后没有提交新气泡');
  check(window.rounds.at(-1).rows.length===1,'重说时包含了前一轮');
  q('button[title="撤回上轮"]').click();roll.lastElementChild.remove();await wait(80);
  check(window.rounds.length===beforeRetry+3 && !q('[aria-label="朗读第 4 轮商议"]'),'撤回 NPC 轮后重播历史或残留回放控件');
  q('button[title*="顺着"]').click();roll.insertAdjacentHTML('beforeend',npcMarkup);
  await until(()=>window.rounds.length===beforeRetry+4,'撤回后重新续聊相同台词未派发');
  check(window.rounds.at(-1).archiveId.endsWith('-4') && window.rounds.at(-1).rows.length===1,'撤回后的新轮编号或发言范围错误');
  document.body.dataset.result='pass';
}
window.addEventListener('load',()=>{const s=document.createElement('script');s.src='/bridge.js';s.onload=()=>run().catch(err=>{document.body.dataset.result='fail: '+err.message});document.head.append(s)});
</script>`;
const receiver=`<!doctype html><script>
window.addEventListener('message',e=>{
 if(e.origin!==location.origin)return;
 const d=e.data;
 if(d.phase==='debug-enabled')e.ports[0].postMessage({enabled:true});
 if(d.phase==='debug'){
   parent.details.push(d);
   const ops=[{id:24,stage:'tts.api',state:'response'},{id:21,stage:'llm.meeting',state:'parsed'},{id:18,stage:'llm.meeting',state:'error'}];
   const raw={24:'RAW_TTS_REQUEST',21:'RAW_MODEL_TEXT',18:'RAW_PARSE_ERROR'};
   const selectedRequestId=d.detail && ops.find(op=>op.id===d.requestId)?.id || null;
   const records=ops.map(op=>op.id===selectedRequestId?{...op,events:[raw[op.id]]}:op);
   e.ports[0].postMessage({enabled:true,lines:[{instructions:'这是最终指令'}],records,selectedRequestId});
 }
 if(d.phase==='probe')e.source.postMessage({type:d.type+':status',sessionId:d.sessionId,state:'ready',processingModes:['extract'],actorPath:''},e.origin);
 if(d.phase==='round')parent.rounds.push(d);
});
</script>`;

test('live council markup, automatic dispatch, old markup and private per-line debug', {skip:browser?false:'Set CHROME to a Chromium binary'},async()=>{
  const script=await readFile(new URL('sifang-read-aloud.user.js',import.meta.url),'utf8');
  const server=createServer((req,res)=>{
    const js=req.url==='/bridge.js';
    res.setHeader('Content-Type',js?'text/javascript;charset=utf-8':'text/html;charset=utf-8');
    res.end(js?script:req.url==='/receiver'?receiver:game);
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const dir=await mkdtemp(join(tmpdir(),'council-bridge-test-'));
  try{
    const {stdout}=await promisify(execFile)(browser,['--headless=new','--disable-gpu','--no-first-run','--disable-background-networking',
      '--disable-sync','--user-data-dir='+dir,'--virtual-time-budget=13000','--dump-dom','http://127.0.0.1:'+server.address().port],
      {timeout:45000,maxBuffer:2*1024*1024,windowsHide:true});
    assert.equal(/<body[^>]*data-result="([^"]+)"/.exec(stdout)?.[1],'pass');
  }finally{
    server.close();
    if(dirname(resolve(dir))===resolve(tmpdir()))await rm(dir,{recursive:true,force:true,maxRetries:4,retryDelay:200});
  }
});
