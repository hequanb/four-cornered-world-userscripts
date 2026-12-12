// ==UserScript==
// @name         四方世界 · 现场商议朗读桥接
// @namespace    aistudio-tts-base
// @version      0.5.33
// @license      Aladdin Free Public License v9
// @description  连接正文楼层的朗读按钮，并将现场商议发言交给配套酒馆语音插件。
// @match        https://play.four-cornered.world/*
// @grant        none
// @noframes
// @run-at       document-idle
// ==/UserScript==

/*!
                    Aladdin Free Public License
                    ---------------------------
                              Version 9

     Copyright (C) 1994, 1995, 1997, 1998, 1999, 2000 Aladdin Enterprises, Menlo Park, California, U.S.A. All rights reserved.

     NOTE: This License is not the same as any of the GNU Licenses published by the Free Software Foundation. Its terms are substantially different from those of the GNU Licenses. If you are familiar with the GNU Licenses, please read this license with extra care.

     Aladdin Enterprises hereby grants to anyone the permission to apply this License to their own work, as long as the entire License (including the above notices and this paragraph) is copied with no changes, additions, or deletions except for changing the first paragraph of Section 0 to include a suitable description of the work to which the license is being applied and of the person or entity that holds the copyright in the work, and, if the License is being applied to a work created in a country other than the United States, replacing the first paragraph of Section 6 with an appropriate reference to the laws of the appropriate country.

     This License is not an Open Source license: among other things, it places restrictions on distribution of the Program, specifically including sale of the Program. While Aladdin Enterprises respects and supports the philosophy of the Open Source Definition, and shares the desire of the GNU project to keep licensed software freely redistributable in both source and object form, we feel that Open Source licenses unfairly prevent developers of useful software from being compensated proportionately when others profit financially from their work. This License attempts to ensure that those who receive, redistribute, and contribute to the licensed Program according to the Open Source and Free Software philosophies have the right to do so, while retaining for the developer(s) of the Program the power to make those who use the Program to enhance the value of commercial products pay for the privilege of doing so.

     * 0. Subject Matter *

     This License applies to the computer program known as "aistudio-tts-base" (四方语音 / AI Studio 语音), the text-to-speech plugin for SillyTavern and Four-Cornered World, including its accompanying bridge, build scripts and project-authored workflows. The "Program", below, refers to such program. The Program is a copyrighted work whose copyright is held by bryan, together with the Program's other contributors as to their respective contributions (the "Licensor").

     A "work based on the Program" means either the Program or any derivative work of the Program, as defined in the United States Copyright Act of 1976, such as a translation or a modification.

     * BY MODIFYING OR DISTRIBUTING THE PROGRAM (OR ANY WORK BASED ON THE PROGRAM), YOU INDICATE YOUR ACCEPTANCE OF THIS LICENSE TO DO SO, AND ALL ITS TERMS AND CONDITIONS FOR COPYING, DISTRIBUTING OR MODIFYING THE PROGRAM OR WORKS BASED ON IT. NOTHING OTHER THAN THIS LICENSE GRANTS YOU PERMISSION TO MODIFY OR DISTRIBUTE THE PROGRAM OR ITS DERIVATIVE WORKS. THESE ACTIONS ARE PROHIBITED BY LAW. IF YOU DO NOT ACCEPT THESE TERMS AND CONDITIONS, DO NOT MODIFY OR DISTRIBUTE THE PROGRAM. *

     * 1. Licenses. *

     Licensor hereby grants you the following rights, provided that you comply with all of the restrictions set forth in this License and provided, further, that you distribute an unmodified copy of this License with the Program:

     (a) You may copy and distribute literal (i.e., verbatim) copies of the Program's source code as you receive it throughout the world, in any medium.

     (b) You may modify the Program, create works based on the Program and distribute copies of such throughout the world, in any medium.

     * 2. Restrictions. *

     This license is subject to the following restrictions:

     (a) Distribution of the Program or any work based on the Program by a commercial organization to any third party is prohibited if any payment is made in connection with such distribution, whether directly (as in payment for a copy of the Program) or indirectly (as in payment for some service related to the Program, or payment for some product or service that includes a copy of the Program "without charge"; these are only examples, and not an exhaustive enumeration of prohibited activities). The following methods of distribution involving payment shall not in and of themselves be a violation of this restriction:

     (i) Posting the Program on a public access information storage and retrieval service for which a fee is received for retrieving information (such as an on-line service), provided that the fee is not content-dependent (i.e., the fee would be the same for retrieving the same volume of information consisting of random data) and that access to the service and to the Program is available independent of any other product or service. An example of a service that does not fall under this section is an on-line service that is operated by a company and that is only available to customers of that company. (This is not an exhaustive enumeration.)

     (ii) Distributing the Program on removable computer-readable media, provided that the files containing the Program are reproduced entirely and verbatim on such media, that all information on such media be redistributable for non-commercial purposes without charge, and that such media are distributed by themselves (except for accompanying documentation) independent of any other product or service. Examples of such media include CD-ROM, magnetic tape, and optical storage media. (This is not intended to be an exhaustive list.) An example of a distribution that does not fall under this section is a CD-ROM included in a book or magazine. (This is not an exhaustive enumeration.)

     (b) Activities other than copying, distribution and modification of the Program are not subject to this License and they are outside its scope. Functional use (running) of the Program is not restricted, and any output produced through the use of the Program is subject to this license only if its contents constitute a work based on the Program (independent of having been made by running the Program).

     (c) You must meet all of the following conditions with respect to any work that you distribute or publish that in whole or in part contains or is derived from the Program or any part thereof ("the Work"):

     (i) If you have modified the Program, you must cause the Work to carry prominent notices stating that you have modified the Program's files and the date of any change. In each source file that you have modified, you must include a prominent notice that you have modified the file, including your name, your e-mail address (if any), and the date and purpose of the change;

     (ii) You must cause the Work to be licensed as a whole and at no charge to all third parties under the terms of this License;

     (iii) If the Work normally reads commands interactively when run, you must cause it, at each time the Work commences operation, to print or display an announcement including an appropriate copyright notice and a notice that there is no warranty (or else, saying that you provide a warranty). Such notice must also state that users may redistribute the Work only under the conditions of this License and tell the user how to view the copy of this License included with the Work. (Exceptions: if the Program is interactive but normally prints or displays such an announcement only at the request of a user, such as in an "About box", the Work is required to print or display the notice only under the same circumstances; if the Program itself is interactive but does not normally print such an announcement, the Work is not required to print an announcement.);

     (iv) You must accompany the Work with the complete corresponding machine-readable source code, delivered on a medium customarily used for software interchange. The source code for a work means the preferred form of the work for making modifications to it. For an executable work, complete source code means all the source code for all modules it contains, plus any associated interface definition files, plus the scripts used to control compilation and installation of the executable code. If you distribute with the Work any component that is normally distributed (in either source or binary form) with the major components (compiler, kernel, and so on) of the operating system on which the executable runs, you must also distribute the source code of that component if you have it and are allowed to do so;

     (v) If you distribute any written or printed material at all with the Work, such material must include either a written copy of this License, or a prominent written indication that the Work is covered by this License and written instructions for printing and/or displaying the copy of the License on the distribution medium;

     (vi) You may not impose any further restrictions on the recipient's exercise of the rights granted herein.

     If distribution of executable or object code is made by offering the equivalent ability to copy from a designated place, then offering equivalent ability to copy the source code from the same place counts as distribution of the source code, even though third parties are not compelled to copy the source code along with the object code.

     * 3. Reservation of Rights. *

     No rights are granted to the Program except as expressly set forth herein. You may not copy, modify, sublicense, or distribute the Program except as expressly provided under this License. Any attempt otherwise to copy, modify, sublicense or distribute the Program is void, and will automatically terminate your rights under this License. However, parties who have received copies, or rights, from you under this License will not have their licenses terminated so long as such parties remain in full compliance.

     * 4. Other Restrictions. *

     If the distribution and/or use of the Program is restricted in certain countries for any reason, Licensor may add an explicit geographical distribution limitation excluding those countries, so that distribution is permitted only in or among countries not thus excluded. In such case, this License incorporates the limitation as if written in the body of this License.

     * 5. Limitations.

     THE PROGRAM IS PROVIDED TO YOU "AS IS," WITHOUT WARRANTY. THERE IS NO WARRANTY FOR THE PROGRAM, EITHER EXPRESSED OR IMPLIED, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT OF THIRD PARTY RIGHTS. THE ENTIRE RISK AS TO THE QUALITY AND PERFORMANCE OF THE PROGRAM IS WITH YOU. SHOULD THE PROGRAM PROVE DEFECTIVE, YOU ASSUME THE COST OF ALL NECESSARY SERVICING, REPAIR OR CORRECTION.

     IN NO EVENT UNLESS REQUIRED BY APPLICABLE LAW OR AGREED TO IN WRITING WILL LICENSOR, OR ANY OTHER PARTY WHO MAY MODIFY AND/OR REDISTRIBUTE THE PROGRAM AS PERMITTED ABOVE, BE LIABLE TO YOU FOR DAMAGES, INCLUDING ANY GENERAL, SPECIAL, INCIDENTAL OR CONSEQUENTIAL DAMAGES ARISING OUT OF THE USE OR INABILITY TO USE THE PROGRAM (INCLUDING BUT NOT LIMITED TO LOSS OF DATA OR DATA BEING RENDERED INACCURATE OR LOSSES SUSTAINED BY YOU OR THIRD PARTIES OR A FAILURE OF THE PROGRAM TO OPERATE WITH ANY OTHER PROGRAMS), EVEN IF SUCH HOLDER OR OTHER PARTY HAS BEEN ADVISED OF THE POSSIBILITY OF SUCH DAMAGES.

     6. General. *

     This License is governed by the laws of the People's Republic of China, excluding choice of law rules.

     If any part of this License is found to be in conflict with the law, that part shall be interpreted in its broadest meaning consistent with the law, and no other parts of the License shall be affected.

     For United States Government users, the Program is provided with RESTRICTED RIGHTS. If you are a unit or agency of the United States Government or are acquiring the Program for any such unit or agency, the following apply:

     If the unit or agency is the Department of Defense ("DOD"), the Program and its documentation are classified as "commercial computer software" and "commercial computer software documentation" respectively and, pursuant to DFAR Section 227.7202, the Government is acquiring the Program and its documentation in accordance with the terms of this License. If the unit or agency is other than DOD, the Program and its documentation are classified as "commercial computer software" and "commercial computer software documentation" respectively and, pursuant to FAR Section 12.212, the Government is acquiring the Program and its documentation in accordance with the terms of this License.

*/

(() => {
'use strict';
const replySelector='article.reply[data-id]';
const proseSelector='p.prose, p.md-head, blockquote.md-quote, .md-list';
function readingControlCss(){return `
    :is(.aistudio-story-tts,.aistudio-native-reading,.aistudio-council-tts,.aistudio-paragraph-actions) :is(button,select,[role="status"]) {
        color:#fff9eb;background:rgba(35,28,23,.84);border:1px solid rgba(234,209,169,.52);border-radius:.4em;
        font:inherit;line-height:1.35;padding:.28em .56em;
    }
    :is(.aistudio-story-tts,.aistudio-native-reading,.aistudio-council-tts,.aistudio-paragraph-actions) select {color-scheme:dark}
    :is(.aistudio-story-tts,.aistudio-native-reading,.aistudio-council-tts,.aistudio-paragraph-actions) :is(button,select) {cursor:pointer}
    :is(.aistudio-story-tts,.aistudio-native-reading,.aistudio-council-tts,.aistudio-paragraph-actions) :is(button,select):hover {background:rgba(35,28,23,.98)}
    :is(.aistudio-story-tts,.aistudio-native-reading,.aistudio-council-tts,.aistudio-paragraph-actions) :is(button,select):focus-visible {outline:2px solid #ecbd76;outline-offset:2px}
    :is(.aistudio-story-tts,.aistudio-native-reading,.aistudio-council-tts,.aistudio-paragraph-actions) :is([hidden],[role="status"]:empty) {display:none}
    .aistudio-paragraph-actions {display:flex;justify-content:flex-end;align-items:center;gap:.4em;flex-wrap:wrap;
        margin-block-start:.25em;font-size:.72em;line-height:1.35}
    .aistudio-paragraph-state {opacity:.8}
    .aistudio-paragraph-state:empty {display:none}
    html:not([data-tts-debug-on]) .aistudio-debug-button,html:not([data-tts-debug-on]) .aistudio-debug-view {display:none}
    html[data-tts-debug-on] .aistudio-paragraph-state {display:none}
    .aistudio-debug-view {padding:.55em .8em;margin:.4em 0;background:#29251f;color:#fff9eb;border-radius:.4em;
        font-size:.88em;text-align:start;overflow-wrap:anywhere}
    .aistudio-debug-view p,.aistudio-debug-view pre {white-space:pre-wrap;max-height:18em;overflow:auto}
    [data-aistudio-voice]:not(:has(.aistudio-paragraph-actions))::after {content:attr(data-aistudio-voice);
        font-size:.7em;opacity:.7;margin-inline-start:.5em}
`;}

function storyText(element) {
    const copy=element.cloneNode(true);
    copy.querySelectorAll('rt,rp,script,style,[hidden],[aria-hidden="true"],.aistudio-paragraph-actions').forEach(n=>n.remove());
    copy.querySelectorAll('br,p,li').forEach(n=>n.after(' '));
    return copy.textContent.replace(/\s+/gu,' ').trim();
}

function storyPieces(floor) {
    const pieces=[];
    let speaker='';
    for(const child of floor.children) {
        if(child.matches('.say')){
            const label=child.querySelector(':scope > .sitter > .tab');
            if(label || !child.classList.contains('cont')) speaker=label?.textContent.trim()||'';
            const line=child.querySelector(':scope > .line > .lt');
            if(line) pieces.push({name:speaker,text:storyText(line),element:child,content:line});
        }else if(child.matches(proseSelector)){
            // The game groups adjacent Markdown lines into a single block.
            const lines=child.querySelectorAll(':scope > p,:scope > li');
            if(lines.length && child.matches('blockquote.md-quote,ol.md-list,ul.md-list')){
                const format=child.matches('blockquote')?'quote':child.localName;
                for(const element of lines)pieces.push({name:'',text:storyText(element),element,format});
            }else{
                pieces.push({name:'',text:storyText(child),element:child});
            }
        }
    }
    return pieces.filter(p=>p.text);
}

function storyRequestRows(rows){
    return {rows:rows.map(row=>row.text),formats:rows.map(row=>row.format || '')};
}

function markStoryParagraph(element,state){
    if(state)element.dataset.aistudioVoice=state;
    else delete element.dataset.aistudioVoice;
    const status=element.querySelector('.aistudio-paragraph-state');
    if(status && status.textContent!==(state||''))status.textContent=state||'';
    const inspect=element.querySelector('.aistudio-paragraph-actions .aistudio-debug-button');
    if(inspect && inspect.textContent!==(state||'配音详情'))inspect.textContent=state||'配音详情';
}

function syncParagraphActions(previous,rows,start,debug){
    const next=new Map();
    for(const [index,{element,content=element,name,text}] of rows.entries()){
        let item=previous.get(element);
        if(item && (item.index!==index || item.name!==name || item.text!==text)){
            markStoryParagraph(element);
            closeReadingDebug(element);
        }
        if(!item || item.box.parentElement!==content){
            item?.box.remove();
            const doc=element.ownerDocument,box=doc.createElement("span"),status=doc.createElement("span");
            box.className='aistudio-paragraph-actions';status.className='aistudio-paragraph-state';
            box.setAttribute('role','group');
            status.textContent=element.dataset.aistudioVoice||'';
            box.append(status);
            const inspect=doc.createElement('button');inspect.type='button';inspect.className='aistudio-debug-button';
            inspect.textContent=element.dataset.aistudioVoice||'配音详情';inspect.title='查看本段配音详情';
            inspect.onclick=e=>{e.stopPropagation();debug(element);};box.append(inspect);
            for(const [label,mode] of [['从本段开始读','all'],['从本段跟读','follow']]){
                const button=doc.createElement('button');button.type='button';button.textContent=label;
                button.onclick=event=>{event.stopPropagation();start(mode,element);};
                box.append(button);
            }
            content.append(box);
            item={box};
        }
        item.box.setAttribute('aria-label','第 '+(index+1)+' 段朗读操作');
        item.index=index;item.name=name;item.text=text;
        next.set(element,item);
    }
    for(const [element,{box}] of previous)if(!next.has(element)){
        closeReadingDebug(element);
        box.remove();
    }
    return next;
}

function placeParagraphEnd(reading,element,end){
    const actions=element?.querySelector('.aistudio-paragraph-actions');
    if(!actions){reading.endButton?.remove();return;}
    if(!reading.endButton){
        const button=element.ownerDocument.createElement('button');
        button.type='button';button.textContent='结束朗读';
        button.onclick=event=>{event.stopPropagation();end();};
        reading.endButton=button;
    }
    if(reading.endButton.parentElement!==actions)actions.append(reading.endButton);
}

const nativeReadingEvent='aistudio-tts:story-reading:v1';

// 2026-12-12 · bryan. Query on a private reply port so transcripts never ride the shared event bus.
function readingDebugRequest(page, data) {
    const origin=page.location.origin;
    const target=page.document.querySelector('iframe[title="酒馆插件"]')?.contentWindow;
    if(!target || !page.MessageChannel){
        const bus=sameOriginTavernEvents(target || page,origin);
        if(!bus)return Promise.resolve({enabled:false});
        return new Promise(resolve=>{
            const id=page.crypto.randomUUID(),type=data.type+':status';
            const finish=value=>{page.clearTimeout(timer);bus.removeListener(type,received);resolve(value);};
            const received=d=>{if(d?.id===id && d.state==='debug')finish({enabled:d.debug?.enabled===true,local:d.debug?.enabled===true});};
            const timer=page.setTimeout(()=>finish({enabled:false}),2200);
            bus.on(type,received);
            Promise.resolve(bus.emit(data.type,{...data,id})).catch(()=>finish({enabled:false}));
        });
    }
    return new Promise(resolve=>{
        const {port1,port2}=new page.MessageChannel();
        const finish=value=>{page.clearTimeout(timer);port1.close();port2.close();resolve(value);};
        const timer=page.setTimeout(()=>finish({enabled:false}),2200);
        port1.onmessage=event=>finish(event.data || {enabled:false});
        try{target.postMessage(data,origin,[port2]);}catch{finish({enabled:false});}
    });
}

let readingInspector=null;
function closeReadingDebug(anchor) {
    if(!readingInspector || (anchor && readingInspector.anchor!==anchor))return;
    readingInspector.view.remove();
    readingInspector=null;
}

function installDebugVisibility(page) {
    let active=true,busy=false;
    const doc=page.document;
    async function refresh(){
        if(busy || doc.hidden)return;
        busy=true;
        try {
            const state=await readingDebugRequest(page,{type:nativeReadingEvent,phase:'debug-enabled'});
            if(!active)return;
            doc.documentElement.toggleAttribute('data-tts-debug-on',state.enabled===true);
            if(!state.enabled)closeReadingDebug();
        }catch{doc.documentElement.removeAttribute('data-tts-debug-on');closeReadingDebug();}finally{busy=false;}
    }
    refresh();
    const timer=page.setInterval(refresh,5000);
    page.addEventListener('pagehide',()=>{active=false;page.clearInterval(timer);closeReadingDebug();},{once:true});
}

async function showReadingDebug(element,data) {
    const doc=element.ownerDocument,page=doc.defaultView;
    const wasOpen=readingInspector?.anchor===element && readingInspector.view.isConnected;
    closeReadingDebug();
    if(wasOpen)return;
    // Only one expanded inspector retains a raw request. Keep it outside the source utterance.
    const view=doc.createElement('div');
    view.className='aistudio-debug-view';view.textContent='读取配音记录…';element.after(view);
    readingInspector={anchor:element,view};
    const result=await readingDebugRequest(page,data);
    if(!view.isConnected)return;
    view.replaceChildren();
    if(result.local){view.textContent='请在插件调试面板查看。';return;}
    if(!result.enabled || result.error){view.textContent=result.error || '请在插件设置里开启调试。';return;}
    for(const line of result.lines || []){
        const text=doc.createElement('p');
        text.textContent=[['说话人',line.speaker===''?'旁白':line.speaker],['语言',line.language],['原文',line.sourceText],['TTS 台词',line.ttsText],['当句语气',line.tone],
            ['最终指令',line.instructions],['音色',line.voice],['参考音',line.reference],['状态',line.state]]
            .map(([label,value])=>label+'　'+(value==null||value===''?'未记录':typeof value==='string'?value:JSON.stringify(value))).join('\n');
        view.append(text);
    }
    if(!view.childNodes.length)view.textContent='当前段落没有匹配的请求记录。';
    const records=(result.records || []).filter(item=>Number.isSafeInteger(item.id) && item.id>0);
    if(!records.length)return;
    const raw=doc.createElement('details'),summary=doc.createElement('summary'),pre=doc.createElement('pre');
    const label=doc.createElement('label'),picker=doc.createElement('select');
    summary.textContent='原始日志';label.textContent='选择请求 ';
    for(const item of records){
        const option=doc.createElement('option');option.value=String(item.id);
        option.textContent='#'+item.id+' · '+item.stage+' · '+item.state;
        picker.append(option);
    }
    label.append(picker);raw.append(summary,label,pre);view.append(raw);
    let revision=0,loading=false;
    async function load(){
        revision++;
        if(!raw.open){pre.textContent='';return;}
        pre.textContent='读取中…';
        if(loading)return;
        loading=true;
        try{
            // If the selection changes in flight, only read the last choice when the current read finishes.
            while(raw.open && raw.isConnected){
                const version=revision,requestId=Number(picker.value);
                const detail=await readingDebugRequest(page,{...data,detail:true,requestId});
                if(!raw.isConnected || !raw.open)return;
                if(version!==revision)continue;
                const record=detail.selectedRequestId===requestId && detail.records?.find(item=>item.id===requestId && Array.isArray(item.events));
                pre.textContent=detail.error || (record?JSON.stringify(record,null,2):'当前请求已不可用。');
                return;
            }
        }catch(e){if(raw.isConnected && raw.open)pre.textContent=String(e.message);}
        finally{loading=false;}
    }
    raw.ontoggle=load;picker.onchange=load;
}



// Negotiate once per click. Only probes may travel on both transports.
function connectStoryReader(page,getTarget,type,onStatus,onError){
    const origin=page.location.origin,id=page.crypto.randomUUID(),statusType=type+':status';
    let target=null,bus=null,channel='',closed=false,attempts=0,timer;
    const fromBus=data=>queueMicrotask(()=>accept(data,'tavern'));
    function fromWindow(e){
        if(target && e.source===target && e.origin===origin)accept(e.data,'window');
    }
    function accept(data,incoming){
        if(closed || data?.type!==statusType || data.id!==id)return;
        if(data.message==='ready'){
            if(channel || target!==getTarget())return;
            channel=incoming;
            page.clearTimeout(timer);
        }else if(channel!==incoming)return;
        onStatus(data);
    }
    function detach(){
        closed=true;
        page.clearTimeout(timer);
        page.removeEventListener('message',fromWindow);
        bus?.removeListener(statusType,fromBus);
    }
    function failed(){
        if(closed)return;
        detach();
        onError('正文朗读连接已中断，请重新点朗读。');
    }
    function transmit(via,data){
        try{
            if(via==='tavern'){
                Promise.resolve(bus.emit(type,data)).catch(()=>{if(channel===via && data.phase!=='probe')failed();});
            }else target.postMessage(data,origin);
        }catch{if(channel===via && data.phase!=='probe')failed();}
    }
    function probe(){
        if(channel || closed)return;
        // Keep the selected paragraph pending across slow plugin startup.
        if(++attempts===9)onStatus({waiting:true,message:'等待语音插件连接，连接后将自动朗读。请检查插件是否已启用，或点「停止」取消。'});
        target=getTarget();
        const events=sameOriginTavernEvents(target,origin);
        if(events!==bus){
            bus?.removeListener(statusType,fromBus);
            bus=events;
            bus?.on(statusType,fromBus);
        }
        const data={type,id,phase:'probe'};
        if(bus)transmit('tavern',data);
        if(target)transmit('window',data);
        timer=page.setTimeout(probe,attempts<=8?600:4000);
    }
    function send(phase,fields={}){
        if(!closed && channel)transmit(channel,{type,id,phase,...fields});
    }
    page.addEventListener('message',fromWindow);
    probe();
    return {send,close(switching=false){if(!closed){send('close',switching?{switching:true}:{});detach();}}};
}

// Companion on the game page. The receiver independently verifies the visible
// paragraphs against the public tavern floor before using any original text.
function installStoryBridge(page) {
    const doc=page.document,bars=new Map(),changedFloors=new Set();
    let session=null, timer=0, frame=0, gestureUntil=0;
    function close(switching=false) {
        if(!session)return;
        const previous=session;session=null;
        page.clearTimeout(timer);previous.connection.close(switching===true);
        for(const {element} of previous.rows)if(element.dataset.aistudioVoice==='合成中')markStoryParagraph(element,'已提取');
        showParagraph(previous);
        previous.status.textContent='';previous.play.hidden=true;previous.stop.hidden=true;
    }
    function atLine(s,nearest=false) {
        const container=s.root.closest('.scroll');
        const rect=container?.getBoundingClientRect();
        const top=Math.max(0,rect?.top??0), bottom=Math.min(page.innerHeight,rect?.bottom??page.innerHeight);
        const line=top+(bottom-top)*s.line/100;
        let best=0,distance=Infinity;
        for(const [i,{element}] of s.rows.entries()){
            const box=element.getBoundingClientRect();
            if(!box.height)continue;
            if(box.top<=line && line<=box.bottom)return i;
            const gap=Math.min(Math.abs(box.top-line),Math.abs(box.bottom-line));
            if(gap<distance){best=i;distance=gap;}
        }
        return nearest?best:-1;
    }
    function begin(c,mode,startAnchor=null,rows=storyPieces(c.root)) {
        if(!rows[startAnchor??0] || c.root.querySelector(":scope > .redraft,.ink"))return;
        close(true);
        session={...c,mode,rows,startAnchor,line:50,anchor:-1};
        const s=session;
        s.status.textContent='正在连接语音插件…';s.stop.hidden=false;
        // Ask for the configured line before locating the first paragraph.
        s.connection=connectStoryReader(page,()=>doc.querySelector('iframe[title="酒馆插件"]')?.contentWindow,
            nativeReadingEvent,data=>status(s,data),message=>{
                if(session===s){close();s.status.textContent=message;}
            });
    }
    function status(s,data){
        if(session!==s || s.floorId!==s.root.dataset.id)return;
        if(data.paragraphState){
            const row=s.rows[data.anchor];
            if(row && ['已提取','合成中','已存录音','提取未完成','合成未完成','录音待补齐'].includes(data.paragraphState))
                markStoryParagraph(row.element,data.paragraphState);
            return;
        }
        if(Number.isFinite(data.line))s.line=data.line;
        if(data.message==='ready'){
            if(s.mode==="all" && s.startAnchor>0 && !data.startAtAnchor){
                close();
                s.status.textContent='请更新语音插件至 0.5.59 或更新版本，再从选定段落朗读。';
                return;
            }
            s.opened=true;
            s.anchor=s.startAnchor??(s.mode==='follow'?atLine(s,true):0);
            s.connection.send('open',{mode:s.mode,floor:Number(s.floorId),...storyRequestRows(s.rows),anchor:s.anchor,paragraphMarks:true});
            return;
        }
        s.status.textContent=data.message || '';
        if(data.waiting)return;
        s.play.hidden=!String(data.message).includes('点「播放」');
        showParagraph(s,data.anchor??s.visibleAnchor);
        if(!s.mark){s.stop.hidden=true;s.opened=false;}
    }
    function showParagraph(s,anchor){
        const element=s.rows[anchor]?.element;
        if(s.mark!==element){
            s.mark?.classList.remove('aistudio-reading-anchor');
            element?.classList.add('aistudio-reading-anchor');
            s.mark=element;
        }
        s.visibleAnchor=anchor;
        placeParagraphEnd(s,element,()=>{if(session===s)close();});
    }
    const style=doc.createElement('style');
    style.textContent='.aistudio-native-reading{display:flex;gap:.5em;align-items:center;flex-wrap:wrap;font-size:.86em}.aistudio-reading-anchor{outline:1px dashed currentColor;outline-offset:3px}';
    doc.head.append(style);
    style.textContent+=readingControlCss();
    function sync() {
        frame=0;
        for(const [root,c] of bars)if(!c.bar.isConnected || !root.isConnected || !root.matches(replySelector)){
            for(const [element,{box}] of c.actions){closeReadingDebug(element);box.remove();}
            if(session?.root===root)close();
            c.bar.remove();
            bars.delete(root);
        }
        if(session && changedFloors.has(session.root)){
            const rows=storyPieces(session.root);
            if(session.root.dataset.id!==session.floorId || rows.length!==session.rows.length || rows.some((r,i)=>r.text!==session.rows[i].text || r.name!==session.rows[i].name)){
                for(const row of rows)markStoryParagraph(row.element);
                close();
            }
            else session.rows=rows;
        }
        for(const root of doc.querySelectorAll(replySelector)){
            if(bars.has(root) || root.querySelector(':scope > .aistudio-story-tts,:scope > .redraft,.ink') ||
                !root.querySelector(':scope > p.prose,:scope > .say,:scope > blockquote.md-quote,:scope > .md-list'))continue;
            const bar=doc.createElement('div'),status=doc.createElement('span');
            bar.className='aistudio-native-reading';status.setAttribute('role','status');
            const c={root,bar,status,floorId:root.dataset.id,actions:new Map()};
            function button(label,action){
                const b=doc.createElement('button');b.type='button';b.textContent=label;
                b.onclick=e=>{e.stopPropagation();action();};bar.append(b);return b;
            }
            button('朗读本楼',()=>begin(c,'all'));button('从这里跟读',()=>begin(c,'follow'));
            button('播放已存录音',()=>begin(c,'stored'));
            c.play=button('播放',()=>session?.connection.send('play'));c.play.hidden=true;
            c.stop=button('停止',close);c.stop.hidden=true;
            bar.append(status);
            root.insertBefore(bar,root.querySelector(':scope > p.prose,:scope > .say,:scope > blockquote.md-quote,:scope > .md-list'));
            bars.set(root,c);changedFloors.add(root);
        }
        for(const root of changedFloors){
            const c=bars.get(root);
            if(!c)continue;
            if(c.floorId!==root.dataset.id){
                for(const element of c.actions.keys()){closeReadingDebug(element);markStoryParagraph(element);}
                c.floorId=root.dataset.id;
            }
            const rows=c.root.querySelector(':scope > .redraft,.ink')?[]:storyPieces(c.root);
            c.actions=syncParagraphActions(c.actions,rows,(mode,element)=>{
                const current=storyPieces(c.root),anchor=current.findIndex(row=>row.element===element);
                if(anchor>=0)begin(c,mode,anchor,current);
            },element=>{
                const rows=storyPieces(c.root),anchor=rows.findIndex(row=>row.element===element);
                if(anchor>=0)void showReadingDebug(element,{type:nativeReadingEvent,id:page.crypto.randomUUID(),phase:'debug',
                    floor:Number(c.root.dataset.id),...storyRequestRows(rows),anchor});
            });
            if(session?.root===root)showParagraph(session,session.visibleAnchor);
        }
        changedFloors.clear();
    }
    function gesture(e){
        if(e.isTrusted && (e.type!=='keydown'||['ArrowUp','ArrowDown','PageUp','PageDown',' ','Home','End'].includes(e.key)))gestureUntil=Date.now()+1000;
    }
    function scroll(e){
        const s=session;
        if(!s?.opened || s.mode!=='follow' || Date.now()>gestureUntil || (e.target!==doc && !e.target.contains?.(s.root)))return;
        page.clearTimeout(timer);
        timer=page.setTimeout(()=>{
            if(session!==s)return;
            const anchor=atLine(s);
            if(anchor>=0 && anchor!==s.anchor){s.anchor=anchor;s.connection.send('read',{anchor});}
        },150);
    }
    const observer=new page.MutationObserver(records=>{
        const controls='.aistudio-native-reading,.aistudio-paragraph-actions,.aistudio-debug-view';
        let refresh=false;
        for(const {target,addedNodes,removedNodes} of records){
            const element=target.closest?target:target.parentElement;
            if(element?.closest(controls))continue;
            const root=bars.has(element)?element:element?.closest(replySelector);
            if(root){changedFloors.add(root);refresh=true;}
            else if([...addedNodes,...removedNodes].some(node=>node.matches?.(replySelector)||node.querySelector?.(replySelector)))refresh=true;
        }
        if(refresh && !frame)frame=page.requestAnimationFrame(sync);
    });
    const gestures=['wheel','touchmove','pointerdown','keydown'];
    for(const name of gestures)doc.addEventListener(name,gesture,{passive:true,capture:true});
    doc.addEventListener('scroll',scroll,true);
    observer.observe(doc.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['data-id']});sync();
    page.addEventListener('pagehide',()=>{
        close();observer.disconnect();page.cancelAnimationFrame(frame);
        for(const c of bars.values()){
            c.bar.remove();for(const {box} of c.actions.values())box.remove();
        }
        style.remove();
        for(const name of gestures)doc.removeEventListener(name,gesture,true);
        doc.removeEventListener('scroll',scroll,true);
    },{once:true});
}

const dossierLabels={
    gender:'性别',age:'年龄／人生阶段',species:'种族',identity:'身份',occupation:'职业',origin:'出身',
    background:'身份背景',history:'小简历',appearance:'档案外貌',personality:'性格',relationship:'与主角关系',
    addressTerms:'称呼',language:'常用语言',speechStyle:'说话习惯',accent:'口音／方言',catchphrase:'口头禅',voice:'声线设定'
};

function speakerDossier(source) {
    const fields={};
    for(const key of Object.keys(dossierLabels)){
        let value=source?.[key];
        if(key==='age' && Number.isFinite(value))value=String(value);
        if(typeof value!=='string' || !value.trim() || /^(?:未知|不详|未记录|暂无记录|待初始化)$/u.test(value.trim()))continue;
        const limit={background:1200,history:1200,appearance:600,gender:80}[key] || 320;
        fields[key]=value.trim().slice(0,limit);
    }
    return fields;
}

// Select once per actual speaker, before crossing the bridge and again at the receiver.
function meetingProfiles(rows, profiles) {
    if(!Array.isArray(profiles))return [];
    const result=[], seen=new Set();
    const norm=s=>typeof s==='string'?s.normalize('NFKC').trim().toLowerCase():'';
    for(const row of rows){
        const rawName=row.speaker ?? row.name;
        const speaker=typeof rawName==='string'?rawName.trim():'', id=typeof row.speakerId==='string'?row.speakerId.trim():'';
        const key=JSON.stringify([norm(speaker),id]);
        if(!speaker || seen.has(key))continue;
        seen.add(key);
        let matches=id ? profiles.filter(p=>p?.speakerId===id) : [];
        if(!matches.length){
            matches=profiles.filter(p=>p && norm(p.speaker)===norm(speaker) && (!id || !p.speakerId));
            if(matches.length===1 && rows.some(r=>norm(r.speaker ?? r.name)===norm(speaker) && (r.speakerId || '')!==id))continue;
        }
        if(matches.length!==1)continue;
        const source=matches[0], profile={speaker,...speakerDossier(source)};
        if(typeof source.companion==='boolean')profile.companion=source.companion;
        if(typeof source.currentThought==='string' && source.currentThought.trim())
            profile.currentThought=source.currentThought.trim().slice(0,400);
        if(Object.keys(profile).length===1)continue;
        if(id)profile.speakerId=id;
        result.push(profile);
    }
    return result;
}

function fourCornerSpeakerProfiles(rows, table, hero) {
    const list=Array.isArray(table) ? table.map(p=>[p?.姓名 || p?.name,p]) : Object.entries(table || {});
    const names=s=>typeof s==='string'?s.split('/').map(n=>n.normalize('NFKC').trim().toLowerCase()).filter(Boolean):[];
    const result=[];
    for(const speaker of new Set(rows.map(r=>r.speaker ?? r.name).filter(Boolean))){
        const name=speaker.normalize('NFKC').trim().toLowerCase();
        const player=names(hero?.姓名 || hero?.名字).includes(name);
        const matches=list.filter(([key,p])=>p && (names(key).includes(name) || names(p.姓名 || p.name).includes(name)));
        const profile=player ? hero : matches.length===1 ? matches[0][1] : null;
        if(!profile || profile.屏蔽===true)continue;
        const tags=profile.性格标签;
        const traits=typeof tags==='string'?tags:Array.isArray(tags)?tags.filter(s=>typeof s==='string').join('、'):
            Object.keys(tags || {}).filter(k=>tags[k]===true).join('、');
        const jobs=profile.职业,history=profile.小简历;
        const occupation=typeof jobs==='string'?jobs:Object.keys(jobs||{}).join('、');
        const biography=typeof history==='string'?history:Object.entries(history||{}).filter(([,v])=>typeof v==='string' && v.trim()).map(([when,what])=>when+'：'+what).join('\n');
        result.push({speaker,identity:player?'主角':profile.身份,background:profile.身份背景 || profile.简介,
            relationship:profile.与主角关系,personality:traits || profile.性格,
            speechStyle:profile.说话风格 || profile.说话习惯 || profile.口吻,gender:profile.性别,
            age:profile.年龄 ?? profile.年龄段,species:profile.种族,occupation,origin:profile.出身,
            history:biography,appearance:profile.外貌,addressTerms:profile.称呼,
            accent:profile.口音 || profile.方言,catchphrase:profile.口头禅,voice:profile.声线描述 || profile.声线,
            language:profile.语言,companion:player?true:profile.是否同行});
    }
    return meetingProfiles(rows,result);
}

function sameOriginTavernEvents(target,origin){
    try{
        if(target?.location.origin!==origin)return null;
        const events=target.SillyTavern?.getContext()?.eventSource;
        if(events?.on && events.removeListener && events.emit)return events;
    }catch{ /* The public event source may be unavailable while the frame loads. */ }
    return null;
}
// Host-side API. Pass the installed tavern frame from the game's own page.
function openMeetingTTS(frame, {onStatus=()=>{},readProfiles}={}) {
    const page=frame.ownerDocument.defaultView;
    const target=frame.contentWindow, origin=page.location.origin;
    if(!target || target===page)throw new Error('酒馆插件页面尚未就绪。');
    const type='aistudio-tts:live-meeting:v1', sessionId=page.crypto.randomUUID();
    const pending=[];
    let ready=false,closed=false,probe=0,attempts=0;
    let supported=[];
    let canResume=false;
    let canMix=false;
    let profilePath=null;
    const resumes=new Map();
    const failed=new Set();
    let bus=null, transport='';
    const fromBus=data=>queueMicrotask(()=>status(data,'tavern'));
    function discoverBus(){
        const events=sameOriginTavernEvents(target,origin);
        if(events===bus)return;
        bus?.removeListener(type+':status',fromBus);
        bus=events;
        bus?.on(type+':status',fromBus);
    }
    function emitOnBus(data){
        Promise.resolve(bus.emit(type,data)).catch(()=>{
            if(!closed && transport==='tavern'){
                close();onStatus('error','酒馆事件连接已断开，请重新点「朗读本轮」。');
            }
        });
    }
    function send(phase,fields={}){
        const data={type,sessionId,phase,...fields};
        if(transport==='tavern')emitOnBus(data);
        else target.postMessage(data,origin);
    }
    function deliver(phase,fields){
        if(phase==='round' && fields.wholeRound && !canMix){
            failed.add(fields.roundId);onStatus('round-error','请在新版插件选择 ComfyUI 工作流并导入「整轮多人」工作流，或选择逐句朗读。',{roundId:fields.roundId});return;
        }
        if(phase==='round' && ((fields.processing && !supported.includes(fields.processing)) || (fields.resume && !canResume))){
            failed.add(fields.roundId);
            onStatus('round-error',fields.processing==='extract' && !supported.includes('extract')
                ? '请在语音插件开启「人物与语气提取」，并配置插件的文本模型。' : '接收端未声明支持所选处理方式或续读。',{roundId:fields.roundId});
            return;
        }
        if(failed.has(fields.roundId))return;
        if(phase==='round' && fields.processing==='extract' && (readProfiles || fields.profiles?.length)){
            if(profilePath===null){
                failed.add(fields.roundId);
                onStatus('round-error','请更新语音插件以接收发言者档案。',{roundId:fields.roundId});return;
            }
            let profiles=fields.profiles;
            if(!profiles?.length && readProfiles){
                try{profiles=readProfiles(fields.rows,profilePath);}catch{profiles=[];}
            }
            fields={...fields,profiles:meetingProfiles(fields.rows,profiles)};
        }
        send(phase,fields);
    }
    function publish(phase,fields){
        if(closed)return;
        if(ready)deliver(phase,fields);
        else pending.push({phase,fields});
    }
    function fromWindow(e){
        if(e.source===target && e.origin===origin)status(e.data,'window');
    }
    function status(data,channel){
        if(closed || data?.type!==type+':status' || data.sessionId!==sessionId || (transport && channel!==transport))return;
        const state=data.state;
        const line=Number(data.line);
        const message=data.message || (state==='unavailable'?'语音插件已响应。请进入正式存档，并开启「现场商议 → 接收现场商议发言」。':'');
        const report=()=>onStatus(state,message,{line:Number.isFinite(line)&&line>0&&line<100?line:50,
            processingModes:[...supported],wholeRound:canMix,roundId:data.roundId,anchor:data.anchor});
        if(state==='ready' && !ready){
            transport=channel;
            supported=Array.isArray(data.processingModes) ? data.processingModes.filter(m=>['provided','extract'].includes(m)) : [];
            canResume=data.resume===true;
            canMix=data.wholeRound===true;
            profilePath=typeof data.actorPath==='string'?data.actorPath:null;
            page.clearTimeout(probe);
            report();
            if(closed)return;
            ready=true;
            send('open');
            for(const item of pending)deliver(item.phase,item.fields);
            pending.length=0;
            return;
        }
        if(state==='position' && resumes.has(data.roundId)){
            const {length,autoplay,wholeRound}=resumes.get(data.roundId);
            resumes.delete(data.roundId);
            const start=data.anchor;
            if(!Number.isSafeInteger(start)||start<0||start>length)return;
            report();
            if(autoplay && wholeRound && start<length)publish('read',{roundId:data.roundId,anchor:0});
            else if(autoplay && !wholeRound)for(let i=start;i<length;i++)publish('read',{roundId:data.roundId,anchor:i});
            return;
        }
        if(state==='error' || state==='unavailable')close();
        report();
    }
    function close(){
        if(closed)return;
        closed=true;
        if(ready)send('close');
        pending.length=0;
        page.clearTimeout(probe);
        bus?.removeListener(type+':status',fromBus);
        page.removeEventListener('message',fromWindow);
        page.removeEventListener('pagehide',close);
    }
    page.addEventListener('message',fromWindow);
    page.addEventListener('pagehide',close);
    function probeReceiver(){
        if(closed || ready)return;
        discoverBus();
        const probeData={type,sessionId,phase:'probe'};
        if(bus)emitOnBus(probeData);
        if(!bus || attempts>0)target.postMessage(probeData,origin);
        attempts++;
        if(attempts===12)onStatus('waiting','等待酒馆语音插件就绪，连接后将继续朗读。');
        probe=page.setTimeout(probeReceiver,attempts<12?800:4000);
    }
    probeReceiver();
    return {
        sessionId,
        submitRound(roundId,rows,{autoplay=true,processing='extract',archiveId,resume=false,profiles,wholeRound=false}={}){
            if(!['provided','extract'].includes(processing))throw new TypeError('不支持的商议处理方式。');
            if(typeof roundId!=='string' || !roundId || roundId.length>200 || !Array.isArray(rows) || !rows.length ||
                rows.some(r=>typeof r?.text!=='string' || !r.text.trim() || (processing!=='extract' && (typeof r.speaker!=='string'||!r.speaker.trim())))){
                throw new TypeError('需要有效的轮次编号和非空发言，直接配音还需提供署名。');
            }
            const speech=rows.map(({speaker,speakerId,text,language,tone,tts})=>({
                speaker,text,
                ...(typeof speakerId==='string' && {speakerId}),
                ...(typeof language==='string' && {language}),
                ...(typeof tone==='string' && {tone}),
                ...(tts && {tts:{...(typeof tts.text==='string' && {text:tts.text.slice(0,text.length+1300)}),
                    ...(typeof tts.instructions==='string' && {instructions:tts.instructions.slice(0,1000)})}})
            }));
            if(archiveId!==undefined && (typeof archiveId!=='string' || !archiveId || archiveId.length>200))throw new TypeError('存档轮次编号无效。');
            if(resume)resumes.set(roundId,{length:speech.length,autoplay,wholeRound});
            publish('round',{roundId,rows:speech,processing,...(wholeRound && {wholeRound:true}),...(archiveId && {archiveId}),...(resume && {resume:true}),
                ...(processing==='extract' && profiles && {profiles:meetingProfiles(speech,profiles)})});
            if(autoplay && !resume){if(wholeRound)publish('read',{roundId,anchor:0});else speech.forEach((_,anchor)=>publish('read',{roundId,anchor}));}
        },
        readAnchor(roundId,anchor){publish('read',{roundId,anchor});},
        close
    };
}

// Runs on the game page, not in the tavern iframe. Only visible speech bubbles
// under the native council dialog are used. No model requests run here.
const councilSpeechSelector='.tk-slip > p,.tk-note > p,.tk-said > span';
function councilRounds(roll,turnStarts=new Set()) {
    const groups=[];
    let index=0,previousSpeaker='';
    for(const line of roll.querySelectorAll('.tk-line')){
        const label=line.querySelector('.tk-slip > .tk-name,.tk-note > .tk-me-stamp,.tk-said > b')?.textContent.trim();
        const speaker=label || (line.classList.contains('cont') ? previousSpeaker : '');
        previousSpeaker=speaker;
        const text=Array.from(line.querySelectorAll(councilSpeechSelector)).map(p=>p.textContent.trim()).filter(Boolean).join('\n');
        if(!speaker || !text)continue;
        const user=line.classList.contains('me');
        if(user || turnStarts.has(index) || !groups.length)groups.push({number:groups.length+1,rows:[]});
        groups.at(-1).rows.push({speaker,text,user,element:line});
        index++;
    }
    return groups;
}

function currentCouncilRound(roll) {
    return councilRounds(roll).at(-1) || {number:0,rows:[]};
}

// The scene card renders the 🌀 line of the selected reply's StatusBlock as 心声.
// Read only the named speakers in that block. A missing or ambiguous thought stays absent.
function councilThoughts(raw,speakers){
    const thoughts=new Map();
    if(typeof raw!=='string')return thoughts;
    const published=raw.replace(/<(think|thinking|judge_think|小队商议)(?:\s[^>]*)?>[\s\S]*?(?:<\/\1\s*>|$)/giu,'');
    const block=/<StatusBlock\b[^>]*>([\s\S]*?)<\/StatusBlock\s*>/iu.exec(published)?.[1];
    if(!block)return thoughts;
    const body=block.replace(/<br\s*\/?>|<\/(?:p|div|details|summary|li)>/giu,'\n')
        .replace(/<[^>]*>/gu,'').replace(/&nbsp;/giu,' ').replace(/&lt;/gu,'<').replace(/&gt;/gu,'>').replace(/&amp;/gu,'&');
    let speaker;
    const seen=new Set();
    for(const line of body.split(/\r?\n/u).map(s=>s.trim())){
        const header=/^【([^】]+)】/u.exec(line);
        if(header){
            const name=header[1].replace(/\s*[（(][^）)]*[）)]\s*$/u,'').trim();
            speaker=speakers.has(name) && !seen.has(name) ? name : null;
            if(seen.has(name))thoughts.delete(name);
            seen.add(name);
        }else if(speaker && line.startsWith('🌀')){
            const thought=line.slice('🌀'.length).replace(/^\s*(?:内心话|心声)?\s*[:：]?\s*/u,'')
                .trim().replace(/^["“「]|["”」]$/gu,'').trim();
            if(thought)thoughts.set(speaker,thought.slice(0,400));
        }
    }
    return thoughts;
}

function councilSpeakerProfiles(room,rows,path){
    let vars;
    let raw;
    try{
        const ctx=room.contentWindow.SillyTavern?.getContext();
        const msg=ctx?.chat?.findLast(m=>m && !m.is_user && !m.is_system);
        vars=msg?.variables?.[msg.swipe_id || 0];
        raw=msg?.mes;
    }catch{ /* Public floor variables can also be read by the receiver. */ }
    const table=path && path.split('.').reduce((v,k)=>v && Object.hasOwn(v,k)?v[k]:undefined,vars);
    const profiles=fourCornerSpeakerProfiles(rows,table,vars?.stat_data?.主角);
    const plaques=Array.from(room.ownerDocument.querySelectorAll('.cast .who[data-key]'));
    const speakers=new Set(rows.map(row=>row.speaker));
    const thoughts=councilThoughts(raw,speakers);
    for(const speaker of speakers){
        const matches=plaques.filter(el=>el.querySelector('.tab .name')?.textContent.trim()===speaker);
        const role=matches.length===1 && matches[0].querySelector('.tab .role')?.textContent.trim();
        const currentThought=thoughts.get(speaker);
        if(!role && !currentThought)continue;
        if(new Set(rows.filter(row=>row.speaker===speaker).map(row=>row.speakerId || '')).size>1)continue;
        let profile=profiles.find(p=>p.speaker===speaker);
        if(!profile){profile={speaker};profiles.push(profile);}
        if(role)profile.identity ||= role;
        if(currentThought)profile.currentThought=currentThought;
    }
    return profiles;
}

function installMeetingBridge(page) {
    const doc=page.document, selector='[role="dialog"][aria-label="小队商议"]';
    const style=doc.createElement('style');
    style.textContent=readingControlCss();
    doc.head.append(style);
    const roomSelector='iframe[title="酒馆插件"]';
    const rememberedTurns=new WeakMap();
    let active, observedDialog, frame=0;
    function mount(dialog,roll){
        let connectedRoom,connectedDocument,waitingReplay;
        let client, current, first=true, lastSignature='', sequence=0, gesture=0, linePercent=50, stopped=false, retryRound,undoLength=0;
        const entries=new Map();
        const turnStarts=new Set();
        const marks=rememberedTurns.get(roll);
        if(marks){
            const rows=councilRounds(roll).flatMap(group=>group.rows);
            rows.forEach((row,i)=>{
                const old=marks.get(row.element);
                if(old && old.speaker===row.speaker && old.text===row.text)turnStarts.add(i);
            });
            rememberedTurns.delete(roll);
        }
        const controls=doc.createElement('div');
        controls.className='aistudio-council-tts';
        controls.style.cssText='display:flex;gap:.5em;align-items:center;flex-wrap:wrap;font-size:.86em';
        const mode=doc.createElement('select');mode.setAttribute('aria-label','商议朗读方式');
        for(const [label,value] of [['按发言顺序朗读','auto'],['整轮多人连播','round'],['按阅读线跟读','follow'],['关闭朗读','off']]){
            const option=doc.createElement('option');option.textContent=label;option.value=value;mode.append(option);
        }
        const replay=doc.createElement('button');replay.type='button';replay.textContent='朗读本轮';
        const resume=doc.createElement('button');resume.type='button';resume.textContent='继续上次';
        const preference='aistudio-tts-council-controls';
        try {
            const saved=JSON.parse(page.localStorage.getItem(preference));
            if(['auto','round','follow','off'].includes(saved?.mode))mode.value=saved.mode;
        } catch { /* The controls also work when site storage is unavailable. */ }
        function saveSelection(){
            try {page.localStorage.setItem(preference,JSON.stringify({mode:mode.value}));} catch {}
        }
        const status=doc.createElement('span');status.setAttribute('role','status');
        controls.append(mode,replay,resume,status);
        const header=dialog.querySelector('.tk-bar,.tk-head');
        (header||dialog).append(controls);
        function show(text){
            if(status.textContent!==text)status.textContent=text;
            const note=current?.manual && current.entry.note;
            if(note && note.textContent!==text)note.textContent=text;
        }
        function endManual(){
            if(!current?.manual)return;
            const entry=current.entry;
            entry.button.textContent='🔊';
            entry.button.setAttribute('aria-label',entry.label);
            entry.button.title=entry.label;
            current.manual=false;
        }
        function cancel(message='已停止。'){
            if(current?.manual)show(message);
            endManual();
            client?.close();client=null;current=null;connectedRoom=null;connectedDocument=null;waitingReplay=null;
        }
        function roomChanged(){
            return !!client && (!connectedRoom.isConnected || (connectedDocument && connectedDocument!==connectedRoom.contentDocument));
        }
        function connect(){
            if(client)return true;
            const room=doc.querySelector(roomSelector);
            if(!room){show('等待酒馆语音插件');return false;}
            connectedRoom=room;
            client=openMeetingTTS(room,{readProfiles:(rows,path)=>councilSpeakerProfiles(room,rows,path),onStatus(state,message,options){
                if(state==='ready'){connectedDocument=room.contentDocument;linePercent=options.line||50;show('现场朗读已连接');}
                else if(state==='waiting')show(message);
                else if(state==='extracting' && current?.id===options.roundId)show(message);
                else if(state==='round-error' && current?.id===options.roundId){show(message);endManual();}
                else if(state==='playing' && current?.id===options.roundId)show(current.whole?'正在播放整轮商议':'正在读 · '+current.rows[options.anchor].speaker);
                else if(state==='played' && current?.id===options.roundId && options.anchor===current.rows.length-1){show('本轮已读完');endManual();}
                else if(state==='position' && current?.id===options.roundId){
                    if(options.anchor===current.rows.length)show('本轮已读完');
                    else if(mode.value==='follow'){
                        current.rows[options.anchor].element.scrollIntoView({block:'center'});
                        current.triggered.add(options.anchor);client.readAnchor(current.id,options.anchor);
                    }
                }
                else if(state==='error'||state==='unavailable'){const reason=message||'语音插件未就绪';cancel(reason);show(reason);}
            }});
            return true;
        }
        function busy(){
            const retry=dialog.querySelector('.tk-foot button[title*="重说"]') ||
                [...dialog.querySelectorAll('button')].find(b=>b.textContent.trim()==='让他们重说');
            return Boolean(retry?.disabled || dialog.querySelector('[aria-busy="true"],.tk-tray textarea:disabled'));
        }
        function speakAtLine(){
            if(!current || !client || !current.follow)return;
            const r=roll.getBoundingClientRect(),top=Math.max(0,r.top),bottom=Math.min(page.innerHeight,r.bottom);
            if(bottom<=top)return;
            const y=top+(bottom-top)*linePercent/100;
            const i=current.rows.findIndex(row=>{
                const box=row.element.getBoundingClientRect();return box.height>0 && box.top<=y && y<=box.bottom;
            });
            if(i>=0 && !current.triggered.has(i)){current.triggered.add(i);client.readAnchor(current.id,i);}
        }
        function submit(entry,manual=false,restore=false){
            if(!connect()){
                if(manual){
                    waitingReplay={entry,manual,restore};
                    if(entry.note.textContent!=='等待酒馆语音插件')entry.note.textContent='等待酒馆语音插件';
                }
                return false;
            }
            waitingReplay=null;
            const options=manual && entry.options || {wholeRound:mode.value==='round'};
            const follow=!manual && mode.value==='follow';
            entry.options=options;
            current={id:'round-'+entry.number+'-'+(++sequence),entry,rows:entry.rows,manual,restore,follow,whole:options.wholeRound,triggered:new Set()};
            if(manual){
                entry.button.textContent='⏹';
                entry.button.setAttribute('aria-label','停止第 '+entry.number+' 轮商议');
                entry.button.title='停止播放这一轮';
                show('正在准备第 '+entry.number+' 轮商议…');
            }
            const floor=doc.querySelector('article.reply[data-id]:last-of-type')?.dataset.id || '';
            entry.archiveId='council-'+floor+'-'+entry.number;
            entry.sessionId=client.sessionId;
            entry.roundId=current.id;
            client.submitRound(current.id,entry.rows,{...options,processing:'extract',autoplay:!follow,
                archiveId:entry.archiveId,resume:restore});
            return true;
        }
        function addEntry(group,signature){
            const wrap=doc.createElement('div'),button=doc.createElement('button'),note=doc.createElement('small');
            wrap.className='aistudio-council-tts';
            const label='朗读第 '+group.number+' 轮商议';
            wrap.style.cssText='display:flex;align-items:center;gap:.4em';
            button.type='button';button.textContent='🔊';button.title=label;button.setAttribute('aria-label',label);
            note.setAttribute('role','status');wrap.append(button,note);
            const entry={...group,signature,label,wrap,button,note};
            button.onclick=e=>{
                e.stopPropagation();
                if(current?.manual && current.entry===entry){cancel();return;}
                cancel();submit(entry,true);
            };
            entries.set(group.number,entry);
            return entry;
        }
        function removeEntry(entry){
            for(const row of entry.rows)closeReadingDebug(row.element);
            entry.wrap.remove();
            entries.delete(entry.number);
        }
        function npcSpeech(group){
            const speech=new Map();
            for(const row of group.rows){
                if(row.user)continue;
                for(const p of row.element.querySelectorAll(councilSpeechSelector)){
                    speech.set(p.firstChild || p,JSON.stringify([row.speaker,p.textContent.trim()]));
                }
            }
            return speech;
        }
        function refresh(force=false,restore=false){
            if(stopped)return;
            if(roomChanged()){
                // A replacement before the handshake never received its queued round.
                const unsent=!connectedDocument && current && {entry:current.entry,manual:current.manual,restore:current.restore};
                cancel('语音插件已重启。');
                if(unsent?.manual || unsent?.restore)waitingReplay=unsent;
                else if(unsent)lastSignature='';
            }
            const groups=councilRounds(roll,turnStarts),latest=groups.at(-1);
            const working=busy();
            for(const group of groups){
                const signature=JSON.stringify(group.rows.map(r=>[r.speaker,r.text,r.user]));
                let entry=entries.get(group.number);
                if(entry && entry.signature!==signature){removeEntry(entry);entry=null;}
                if(!group.rows.some(r=>!r.user) || (working && group===latest && !entry))continue;
                entry??=addEntry(group,signature);
                if(readingInspector)for(const [i,row] of entry.rows.entries()){
                    if(row.element!==group.rows[i]?.element)closeReadingDebug(row.element);
                }
                entry.rows=group.rows;
                // Keep our controls outside the span used to extract the original utterance.
                const anchor=group.rows.at(-1).element.querySelector('.tk-slip,.tk-said');
                if(entry.wrap.parentElement!==anchor)anchor.append(entry.wrap);
                for(const [i,row] of group.rows.entries()){
                    const holder=row.element.querySelector('.tk-slip,.tk-note,.tk-said');
                    let inspect=holder.querySelector(':scope > .aistudio-debug-button');
                    if(!inspect){
                        inspect=doc.createElement('button');inspect.type='button';inspect.className='aistudio-debug-button';
                        inspect.textContent='配音详情';holder.append(inspect);
                    }
                    inspect.onclick=e=>{
                        e.stopPropagation();
                        const floor=doc.querySelector('article.reply[data-id]:last-of-type')?.dataset.id || '';
                        void showReadingDebug(row.element,{type:'aistudio-tts:live-meeting:v1',phase:'debug',anchor:i,
                            sessionId:entry.sessionId || page.crypto.randomUUID(),roundId:entry.roundId || 'round-'+entry.number,
                            archiveId:entry.archiveId || 'council-'+floor+'-'+entry.number,
                            rows:entry.rows.map(({speaker,text})=>({speaker,text}))});
                    };
                }
                if(current?.entry===entry)current.rows=entry.rows;
            }
            for(const [number,entry] of entries)if(number>groups.length)removeEntry(entry);
            if(current && entries.get(current.entry.number)!==current.entry)cancel();
            if(waitingReplay){
                const {entry,manual,restore}=waitingReplay;
                if(entries.get(entry.number)===entry){
                    if(submit(entry,manual,restore) && !manual)lastSignature=entry.number+'-'+entry.signature;
                    return;
                }
                waitingReplay=null;
            }
            const entry=latest && entries.get(latest.number);
            const signature=entry ? entry.number+'-'+entry.signature : '';
            if(undoLength){
                const length=groups.reduce((n,g)=>n+g.rows.length,0);
                if(length<undoLength){
                    for(const at of turnStarts)if(at>=length)turnStarts.delete(at);
                    lastSignature=signature;undoLength=0;
                }
                return;
            }
            if(first){first=false;if(!working)lastSignature=signature;}
            if(working)return;
            if(!entry || mode.value==='off' || current?.manual)return;
            if(retryRound && !force){
                if(entry.number<retryRound.number)return;
                // Old lines can disappear one by one. Only new NPC speech completes a retry.
                if(entry.number===retryRound.number &&
                    [...npcSpeech(entry)].every(([node,words])=>retryRound.speech.get(node)===words))return;
                force=true;
            }
            if(!force && lastSignature===signature)return;
            retryRound=null;
            if(!submit(entry,false,restore)){
                if(force)waitingReplay={entry,manual:false,restore};
                return;
            }
            lastSignature=signature;
            if(force && !restore)speakAtLine();
        }
        mode.onchange=()=>{saveSelection();cancel();if(mode.value==='off')show('商议静音');else refresh(true);};
        replay.onclick=()=>{cancel();if(mode.value==='off')mode.value='auto';refresh(true);};
        resume.onclick=()=>{cancel();if(mode.value==='off')mode.value='auto';refresh(true,true);};
        function restart(e){
            const b=e.target.closest?.('button');
            if(!b || b.disabled)return;
            if(b.closest('.tk-foot') && b.title.includes('撤回')){
                retryRound=null;
                undoLength=councilRounds(roll,turnStarts).reduce((n,g)=>n+g.rows.length,0);
                cancel();return;
            }
            undoLength=0;
            if(b.closest('.tk-foot') && /接着|先说/.test(b.textContent)){
                retryRound=null;
                const count=councilRounds(roll,turnStarts).reduce((n,g)=>n+g.rows.length,0);
                if(count)turnStarts.add(count);
                return;
            }
            const retry=b.textContent.trim()==='让他们重说' || b.title.includes('重说');
            const discard=b.textContent.trim()==='放弃这段商议' || b.title.includes('放弃');
            if(!retry && !discard)return;
            cancel();
            const target=retry && councilRounds(roll,turnStarts).at(-1);
            retryRound=target && {number:target.number,speech:npcSpeech(target)};
        }
        function gestureStart(e){
            if(!e.isTrusted || (e.type==='keydown'&&!['ArrowUp','ArrowDown','PageUp','PageDown',' ','Home','End'].includes(e.key)))return;
            gesture=Date.now()+1000;
        }
        function scroll(){if(Date.now()<=gesture)speakAtLine();}
        const inputs=['wheel','pointerdown','touchmove','keydown'];
        for(const name of inputs)roll.addEventListener(name,gestureStart,{capture:true,passive:true});
        roll.addEventListener('scroll',scroll,{passive:true});dialog.addEventListener('click',restart,true);
        refresh();
        return {dialog,roll,refresh,roomChanged,dispose(){
            if(roll.isConnected && turnStarts.size){
                const marks=new WeakMap();
                const rows=councilRounds(roll).flatMap(group=>group.rows);
                for(const i of turnStarts){const row=rows[i];if(row)marks.set(row.element,{speaker:row.speaker,text:row.text});}
                rememberedTurns.set(roll,marks);
            }
            stopped=true;cancel();controls.remove();dialog.removeEventListener('click',restart,true);
            for(const entry of entries.values())removeEntry(entry);
            for(const control of roll.querySelectorAll('.aistudio-debug-button,.aistudio-debug-view'))control.remove();
            for(const name of inputs)roll.removeEventListener(name,gestureStart,true);
            roll.removeEventListener('scroll',scroll);
        }};
    }
    const visible=d=>d.isConnected && !d.closest('[hidden],[aria-hidden="true"]') && d.getClientRects().length>0;
    function sync(){
        frame=0;
        const dialogs=[...doc.querySelectorAll(selector)],dialog=dialogs.find(visible),roll=dialog?.querySelector('.tk-roll');
        observedDialog=dialog||dialogs[0];
        if(active && (active.dialog!==dialog||active.roll!==roll)){active.dispose();active=null;}
        if(dialog && roll){if(!active)active=mount(dialog,roll);else active.refresh();}
    }
    function roomLoaded(e){
        if(active && e.target?.matches?.(roomSelector) && !frame)frame=page.requestAnimationFrame(sync);
    }
    doc.addEventListener('load',roomLoaded,true);
    const observer=new page.MutationObserver(records=>{
        if(active && (!active.roll.isConnected || records.some(r=>r.type==='attributes' &&
            r.target.contains(active.dialog)) && !visible(active.dialog))){active.dispose();active=null;}
        if(!observedDialog?.isConnected)observedDialog=null;
        if(frame)return;
        if(active?.roomChanged() || records.some(r=>active?.dialog.contains(r.target) || (r.type==='attributes' &&
            (r.target.matches(selector) || (!active && observedDialog && r.target.contains(observedDialog)))) || [...r.addedNodes].some(n=>
            n.nodeType===1 && (n.matches(selector+',.tk-roll,'+roomSelector) || n.querySelector(selector+',.tk-roll,'+roomSelector))))){
            frame=page.requestAnimationFrame(sync);
        }
    });
    observer.observe(doc.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['disabled','aria-busy','aria-hidden','hidden','class','style']});
    sync();
    const cleanup=()=>{
        observer.disconnect();page.cancelAnimationFrame(frame);active?.dispose();active=null;
        doc.removeEventListener('load',roomLoaded,true);
        style.remove();
        page.removeEventListener('pagehide',cleanup);
    };
    page.addEventListener('pagehide',cleanup);
    return cleanup;
}

installDebugVisibility(window);
installMeetingBridge(window);
installStoryBridge(window);
})();
