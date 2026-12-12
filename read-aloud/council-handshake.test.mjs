import test from 'node:test';
import assert from 'node:assert/strict';
import {execFile} from 'node:child_process';
import {existsSync} from 'node:fs';
import {mkdtemp, readFile, rm} from 'node:fs/promises';
import {createServer} from 'node:http';
import {tmpdir} from 'node:os';
import {dirname, join, resolve} from 'node:path';
import {promisify} from 'node:util';

const chrome=[process.env.CHROME,'C:/Program Files/Google/Chrome/Application/chrome.exe','/usr/bin/chromium',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(path=>path && existsSync(path));
const receiver=`<!doctype html><script>
addEventListener('message',event=>{
    const d=event.data;
    if(event.origin!==location.origin || !d?.phase || d.phase.startsWith('debug'))return;
    if(d.type==='aistudio-tts:story-reading:v1'){
        parent.traffic.push(d);
        if(d.phase==='probe' && parent.response==='ready'){
            event.source.postMessage({type:d.type+':status',id:d.id,message:'ready',startAtAnchor:true},event.origin);
        }
        return;
    }
    if(d.type!=='aistudio-tts:live-meeting:v1')return;
    parent.traffic.push(d);
    if(d.phase==='probe' && parent.response){
        event.source.postMessage({type:d.type+':status',sessionId:d.sessionId,state:parent.response,
            processingModes:['extract'],actorPath:'',resume:true},event.origin);
    }
});
</script>`;

async function exercise(scenario){
    const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
    const check=(value,message)=>{if(!value)throw Error(message);};
    async function until(condition,message,timeout=8000){
        const end=Date.now()+timeout;
        while(!condition() && Date.now()<end)await wait(50);
        check(condition(),message);
    }
    const phases=phase=>window.traffic.filter(packet=>packet.phase===phase);
    if(scenario.startsWith('story-')){
        const floor=document.querySelector('article.reply');
        const click=(selector,label)=>{
            const button=[...floor.querySelectorAll(selector+' button')].find(b=>b.textContent===label && !b.hidden);
            check(button,'未找到可用按钮 '+label);
            button.click();
        };
        const toolbar=label=>click('.aistudio-native-reading',label);
        if(scenario==='story-markdown'){
            window.response='ready';
            floor.innerHTML='<blockquote class="md-quote"><p>风起。</p><p>雨落。</p></blockquote>'+
                '<ol class="md-list"><li>上楼。</li><li>敲门。</li></ol><ul class="md-list"><li>等候。</li></ul>';
            await until(()=>floor.querySelectorAll('.aistudio-paragraph-actions').length===5,'引用和列表没有逐行定位');
            click('ol li:last-child','从本段跟读');
            await until(()=>phases('open').length,'列表无法开始跟读');
            const request=phases('open')[0];
            check(request.mode==='follow' && request.anchor===3 && request.rows.join('/')==='风起。/雨落。/上楼。/敲门。/等候。' &&
                request.formats.join('/')==='quote/quote/ol/ol/ul','引用或列表朗读定位错误');
            return;
        }
        click('p:last-child','从本段开始读');
        await until(()=>phases('probe').length,'从本段开始读没有发起连接');
        await wait(5500);
        check(!phases('open').length,'插件就绪前就提交了正文');
        if(scenario==='story-stop')toolbar('停止');
        if(scenario==='story-swipe')floor.dataset.id='9';
        if(scenario==='story-late'){
            window.response='ready';
            await until(()=>phases('open').length,'插件迟到后丢失正文请求');
            await wait(4500);
            const opens=phases('open');
            check(opens.length===1 && opens[0].floor===4 && opens[0].mode==='all' && opens[0].anchor===1 &&
                opens[0].rows.join('/')==='第一段。/第二段。','没有保留原楼层和起始段，或重复提交');
            return;
        }
        await wait(100);
        const probes=phases('probe').length;
        window.response='ready';
        await wait(5000);
        check(phases('probe').length===probes && !phases('open').length,'停止或换楼后仍然尝试朗读旧正文');
        toolbar('播放已存录音');
        await until(()=>phases('open').length,'无法发起新的存档回放');
        check(phases('open')[0].mode==='stored' && phases('open')[0].floor===Number(floor.dataset.id),'回放错楼或改成重新生成');
        return;
    }
    const first=()=>document.querySelector('[aria-label="朗读第 1 轮商议"]');
    const nextRound=()=>{
        document.querySelector('.tk-roll').insertAdjacentHTML('beforeend',
            '<div class="tk-line me"><div class="tk-note"><span class="tk-me-stamp">我</span><p>新问题</p></div></div>'+
            '<div class="tk-line"><div class="tk-slip"><b class="tk-name">乙</b><p>新回答</p></div></div>');
    };
    await until(first,'历史回合没有挂载');
    check(!window.traffic.length,'历史回合自动开始了探测或播放');
    if(scenario==='replacement'){
        first().click();
        await until(()=>phases('probe').length,'手动回听没有发起探测');
        window.response='ready';
        const old=document.querySelector('iframe');
        old.replaceWith(old.cloneNode(false));
        await until(()=>phases('read').length,'旧回合在换框后未恢复播放');
        await wait(1000);
        check(phases('round').length===1 && phases('round')[0].rows.map(r=>r.text).join('/')==='最初的话',
            '换框后朗读了错误的回合');
        check(phases('read').length===1,'旧回合收到了多余的朗读请求');
        return;
    }
    if(scenario==='resume'){
        const old=document.querySelector('iframe'),replacement=old.cloneNode(false);
        document.querySelectorAll('.tk-bar button')[1].click();
        await until(()=>phases('probe').length,'续读没有发起探测');
        old.remove();
        await until(()=>document.querySelector('.tk-bar [role="status"]').textContent.includes('等待酒馆语音插件'),'没有等待替换窗口');
        window.response='ready';
        document.body.append(replacement);
        await until(()=>phases('round').length,'换框后未恢复续读请求');
        await wait(1000);
        const rounds=phases('round');
        check(rounds.length===1 && rounds[0].resume && !phases('read').length,
            '换框后没有等待接收端返回续读位置');
        return;
    }
    if(scenario==='refusal')window.response='unavailable';
    nextRound();
    await until(()=>phases('probe').length,'新回合没有发起探测');
    if(scenario==='late'){
        await wait(11000);
        check(!phases('round').length,'接收端尚未就绪就提交了回合');
        window.response='ready';
        await until(()=>phases('read').length===2,'接收端迟到后未完整收到自动朗读');
        await wait(5000);
        check(phases('open').length===1 && phases('round').length===1 && phases('read').length===2,
            '同一回合被重复提交');
        check(phases('round')[0].rows.map(r=>r.text).join('/')==='新问题/新回答' &&
            phases('read').map(r=>r.anchor).join('/')==='0/1','旧发言混入或播放顺序错误');
        return;
    }
    if(scenario==='refusal'){
        await until(()=>document.querySelector('.tk-bar [role="status"]').textContent.includes('已响应'),
            '没有显示接收端明确拒绝的状态');
    }else{
        const mode=document.querySelector('[aria-label="商议朗读方式"]');
        mode.value='off';mode.dispatchEvent(new Event('change'));
    }
    const probes=phases('probe').length;
    window.response='ready';
    await wait(13000);
    check(phases('probe').length===probes && !phases('open').length && !phases('round').length && !phases('read').length,
        '明确拒绝或关闭后仍在探测或传送回合');
}

const game=`<!doctype html><meta charset="utf-8">
<article class="reply" data-id="4"><p class="prose">第一段。</p><p class="prose">第二段。</p></article>
<div role="dialog" aria-label="小队商议"><header class="tk-bar"></header><div class="tk-roll">
<div class="tk-line"><div class="tk-slip"><b class="tk-name">甲</b><p>最初的话</p></div></div>
<div class="tk-line me"><div class="tk-note"><span class="tk-me-stamp">我</span><p>旧问题</p></div></div>
<div class="tk-line"><div class="tk-slip"><b class="tk-name">乙</b><p>旧回答</p></div></div>
</div></div><iframe title="酒馆插件" src="/receiver"></iframe>
<script>
window.traffic=[];window.response='';
window.requestAnimationFrame=fn=>setTimeout(fn,5);window.cancelAnimationFrame=clearTimeout;
addEventListener('load',()=>{
    const script=document.createElement('script');
    script.onload=()=>(${exercise})(location.pathname.slice(1)).then(()=>document.body.dataset.result='pass')
        .catch(error=>document.body.dataset.result=error.message);
    script.src='/bridge.js';document.head.append(script);
});
</script>`;

test('story and council receiver handshake', {skip:chrome?false:'Set CHROME to a Chromium executable'},async t=>{
    const script=await readFile(new URL('sifang-read-aloud.user.js',import.meta.url),'utf8');
    const server=createServer((req,res)=>{
        const js=req.url==='/bridge.js';
        res.setHeader('Content-Type',(js?'text/javascript':'text/html')+';charset=utf-8');
        res.end(js?script:req.url==='/receiver'?receiver:game);
    });
    await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
    try{
        for(const scenario of ['late','replacement','resume','refusal','cancel','story-late','story-stop','story-swipe','story-markdown']){
            await t.test(scenario,async()=>{
                const profile=await mkdtemp(join(tmpdir(),'council-handshake-'));
                try{
                    const {stdout}=await promisify(execFile)(chrome,['--headless=new','--no-first-run','--disable-gpu',
                        '--disable-background-networking','--disable-sync','--user-data-dir='+profile,'--virtual-time-budget=32000',
                        '--dump-dom','http://127.0.0.1:'+server.address().port+'/'+scenario],
                        {timeout:45000,maxBuffer:1024*1024,windowsHide:true});
                    assert.equal(/<body[^>]*data-result="([^"]+)"/.exec(stdout)?.[1],'pass');
                }finally{
                    if(dirname(resolve(profile))===resolve(tmpdir()))await rm(profile,{recursive:true,force:true,maxRetries:4,retryDelay:200});
                }
            });
        }
    }finally{server.close();}
});
