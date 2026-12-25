const $=s=>document.querySelector(s), by=id=>document.getElementById(id)
const paths={
book:'M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20',
quiz:'M13 5H4v16h16v-9M9 15l1-4L19 2l3 3-9 9z',
stats:'M4 20V12h4v8zM10 20V4h4v16zM16 20V8h4v12z',
grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
prev:'M20 12H4l7-7M4 12l7 7', next:'M4 12h16l-7-7M20 12l-7 7',
star:'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',
bolt:'M14 2L4 14h7l-1 8 10-13h-7z',
check:'M4 12l5 5L20 6',dice:'M3 3h18v18H3zM7 7h.1M17 7h.1M12 12h.1M7 17h.1M17 17h.1'
}
const icon=k=>`<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[k]}"/></svg>`
const num=n=>('0'+n).slice(-2), type=n=>n<=30?'单选':n<=46?'填空':n<=66?'判断':bank[n-1].kind||'简答'
const sourceArt=i=>"art/"+i+".webp"
const pane=(i,alt)=>`<div class="pic" role="img" aria-label="${alt}" style="background-image:url(${sourceArt(1+Math.floor(i/12))});background-position:${i%4*100/3}% ${Math.floor(i%12/4)*50}%"></div>`
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const root=by('main'), modal=by('popup'), modes=['漫画课堂','随堂自测','蒙题研究所']
let state={stars:{},history:{},last:1}, mode=0, n=1, answer='', show=false, note='',filter='全部'
try{Object.assign(state,JSON.parse(localStorage.getItem('comic51_v1')))}catch{}
function save(){try{localStorage.setItem('comic51_v1',JSON.stringify(state))}catch{}}
function openBox(title,html){
 by('popupTitle').textContent=title;by('body').innerHTML=html;modal.showModal();modal.scrollTop=0
}
by('face').innerHTML=pane(140,'芯仔')
by('menu').innerHTML=icon('grid')+'题目目录'
by('menu').onclick=()=>directory()
by('close').onclick=()=>modal.close()
modal.onclick=e=>{if(e.target===modal && (e.clientX<modal.getBoundingClientRect().left||e.clientX>modal.getBoundingClientRect().right))modal.close()}
const diagram='art/serial.png'
function promptExtra(q){
 return (q.hint?'<p class="tip">'+esc(q.hint)+'</p>':'')+(q.program?'<pre class="listing">'+esc(q.program)+'</pre>':'')+(q.n===74?'<button data-diagram aria-label="放大双机接线图"><img class="diagram" src="'+diagram+'" alt="两机串口交叉，P1 接开关、P0 接灯"></button><small>点图放大查看接线</small>':'')
}
function comicStrip(n){
 const [title,a,b,memo]=stories[n-1]
 const first=n<71?2*n-2:n===74?152:144+2*(n-71)
 const lines=n===73?['时钟怎么调？先把 T1 设成方式 2，让它自动重装。','P1 先写全 1，再读开关。八个开关刚好装进一个字节。','我把字节写进 SBUF，等 TI 举旗，再清掉这面旗。','乙机等 RI 举旗，读 SBUF，送到 P1 显示，最后清 RI。']:[a,b]
 const comic=`<section class="story"><div class="strip">${lines.map((line,i)=>`<figure><div class="frame">${pane(first+i,title+' · 第'+(i+1)+'格')}</div><figcaption><b>${i%2?'芯仔':'小闪'}</b>${esc(line)}</figcaption></figure>`).join('')}</div>
 <div class="memo">${icon('bolt')}<strong>速记</strong><span>${esc(memo)}</span></div></section>`
 return comic
}
function go(q=n,m=mode){
 modal.close();n=+q;mode=+m;show=false;answer='';note='';state.last=n;save()
 try{history.replaceState(null,'','#'+['read','test','tips'][mode]+'-'+n)}catch{}
 render();scrollTo(0,0)
}
function start(){
 if(location.hash==='#exam'){enterExam();return}
 const match=location.hash.match(/^#(read|test|tips)-(\d+)$/)
 go(match&&bank[+match[2]-1]?+match[2]:state.last,match?['read','test','tips'].indexOf(match[1]):0)
}
window.onhashchange=start
function render(){
 $('nav').innerHTML=modes.map((m,i)=>`<button data-mode="${i}" aria-pressed="${(mode===3?1:mode)===i}">${icon(['book','quiz','stats'][i])}${m}</button>`).join('')
 by('menu').innerHTML=icon('grid')+(mode===3&&paper?'答题卡':'题目目录')
 by('menu').onclick=mode===3&&paper?sheet:directory
 by('refs').hidden=mode===3&&paper&&!paper.done
 if(mode===3){renderExam();return}
 if(mode===2){root.innerHTML=stats();return}
 const q=bank[n-1], [title,,,,why,related]=stories[n-1], opened=mode===0||show
 const comic=comicStrip(n)
 const result=answer?answer===q.a?'答对啦！':'再看一遍这道题':show?'对照答案':'题库答案'
 const buttons=q.o.map((o,i)=>{
 const l='ABCD'[i], mark=opened?(q.a===l?'right':answer===l?'wrong':''):''
 return `<button class="option ${mark}" data-pick="${l}" ${opened?'disabled':''}><b>${l}</b><span>${esc(o)}</span>${mark==='right'?icon('check'):mark?'×':''}</button>`}).join('')
 const warn=[15,31,41,57,58].includes(n)
 const feedback=`<div class="solution" aria-live="polite"><b>${result}　${q.o.length?q.a+' · '+esc(q.o['ABCD'.indexOf(q.a)]):''}</b>${!q.o.length?`<p class="key">${esc(q.a)}</p>`:''}
 ${warn?`<button class="warning" data-ref>题库辨析 ↗</button>`:''}
 <p>${esc(why)}</p>
 ${mode===1&&!answer?`<div class="row"><button class="plain" data-grade="0">还要练</button><button class="plain" data-grade="1">我答对了</button><small>${state.history[n]===true?'已记为答对':state.history[n]===false?'已加入错题':''}</small></div>`:''}</div>`
 const card=`<article class="card"><div class="bar"><b class="tag">${type(n)}题</b><button id="star" aria-label="收藏本题" aria-pressed="${!!state.stars[n]}">${icon('star')}${state.stars[n]?'已收藏':'收藏'}</button></div>
 ${q.red?'<p class="redLabel">标红原题 · '+q.red.join(' / ')+'</p>':''}<h2>${esc(q.q).replaceAll('______','<span class="blank">　　　</span>')}</h2>${promptExtra(q)}
 <div class="options">${buttons}</div>
 ${!q.o.length&&mode?`<textarea aria-label="我的答案" placeholder="先默背，或在这里写下答案…" ${opened?'readonly':''}>${esc(note)}</textarea>`:''}
 ${opened?feedback:'<button id="reveal" class="raised yellow">查看答案与漫画</button>'}
 </article>`
 root.innerHTML=`${mode===1?testNav(false):""}<div class="heading"><div class="ep">NO. ${num(n)}</div><h1>${opened?title:'先试着自己答'}</h1>
 <div class="meter"><label>${mode?'已自测':'题目进度'}　<b>${mode?Object.keys(state.history).length:num(n)}</b> / ${bank.length}</label><progress value="${mode?Object.keys(state.history).length:n}" max="${bank.length}"></progress></div></div>
 <div class="spread ${mode?'test':''}">${mode?card+(opened?comic:''):comic+card}</div>
 <div class="pager"><button class="raised" id="prev" ${n===1?'disabled':''}>${icon('prev')}上一题</button>
 <div class="row">${opened?`<button data-q="${related}" class="link">关联题 #${num(related)}</button>`:''}<button id="mix">${icon('dice')}随机一题</button></div>
 <button class="raised yellow" id="next">${n===bank.length?'回到开头':'下一题'}${icon('next')}</button></div>`
 by('star').onclick=()=>{if(state.stars[n])delete state.stars[n];else state.stars[n]=1;save();by('star').setAttribute('aria-pressed',!!state.stars[n]);by('star').innerHTML=icon('star')+(state.stars[n]?'已收藏':'收藏')}
 by('prev').onclick=()=>go(n-1)
 by('next').onclick=()=>go(n%bank.length+1)
 by('mix').onclick=()=>go((n+Math.floor(Math.random()*(bank.length-1)))%bank.length+1)
 if($('textarea'))$('textarea').oninput=e=>note=e.target.value
 if(by('reveal'))by('reveal').onclick=()=>{show=true;render()}
}
document.addEventListener('click',e=>{
 const el=e.target.closest('button');if(!el||el.disabled)return
 const d=el.dataset
 if(d.diagram!==undefined){openBox('双机接线 · 可左右滑动','<div style="overflow:auto"><img src="'+diagram+'" alt="双机接线图"></div>');return}
 if(d.mode!==undefined){go(n,d.mode);return}
 if(d.exam!==undefined){enterExam();return}
 if(d.q)go(d.q,mode===2||mode===3?0:mode)
 if(d.pick){answer=d.pick;show=true;state.history[n]=answer===bank[n-1].a;save();render()}
 if(d.grade){state.history[n]=d.grade==='1';save();render()}
 if(d.ref!==undefined)refs()
})
document.addEventListener('keydown',e=>{
 if(modal.open||e.target.matches('input,textarea')||mode===2||e.altKey||e.metaKey||e.ctrlKey)return
 if(mode===3){examKey(e);return}
 if(e.key==='ArrowRight')go(n%bank.length+1)
 if(e.key==='ArrowLeft'&&n>1)go(n-1)
 if(mode&&!show&&/^[a-d]$/i.test(e.key))$(`[data-pick="${e.key.toUpperCase()}"]`)?.click()
})
function directory(){
 filter='全部'
 openBox('题目目录',`<input type="search" id="search" placeholder="搜站内题号、原题号或关键词" aria-label="搜索题目"><div class="filters"></div><div id="catalog"></div>`)
 const list=()=>{
 let kw=by('search').value.trim().toLowerCase()
 $('.filters').innerHTML=['全部','标红','新增','综合','单选','填空','判断','简答','收藏','错题','未测'].map(k=>`<button data-f="${k}" aria-pressed="${filter===k}">${k}</button>`).join('')
 const items=bank.filter(q=>(filter==='全部'||filter==='标红'&&q.red||filter==='新增'&&q.n>70||type(q.n)===filter||filter==='收藏'&&state.stars[q.n]||filter==='错题'&&state.history[q.n]===false||filter==='未测'&&state.history[q.n]===undefined)&&(!kw||(/^\d{1,2}$/.test(kw)?q.n===+kw||q.red?.includes(kw):JSON.stringify([q,stories[q.n-1]]).toLowerCase().includes(kw))))
 by('catalog').innerHTML=items.map(({n:i,q})=>`<button data-q="${i}" class="${i===n?'current':''}"><b>${num(i)}</b><span>${bank[i-1].red?'<em class="redLabel">红 '+bank[i-1].red.join('/')+' </em>':''}${mode===1?esc(q):stories[i-1][0]}</span><small>${state.stars[i]?'★ ':''}${state.history[i]===true?'✓ ':state.history[i]===false?'× ':''}${type(i)}</small></button>`).join('')||'<p>没有匹配的题目，换个筛选条件试试。</p>'
 }
 by('search').oninput=list;$('.filters').onclick=e=>{if(e.target.dataset.f){filter=e.target.dataset.f;list()}};list()
}
const manual='https://community.nxp.com/pwmxy87654/attachments/pwmxy87654/52136tkb-board/130/1/80C51%20Family%20Hardware%20Description.pdf'
function refs(){
 openBox('资料与勘误',`<p>题号、选项和判分沿用题库。默认讨论经典 12T 8051，具体芯片请查相应手册。点题号可以回看原题。</p>
 ${[15,31,41,57,58].map(i=>`<p>${jump([i])} ${stories[i-1][4]}</p>`).join('')}
 <p>核对资料</p><p><a target="_blank" rel="noopener" href="${manual}">Philips《80C51 系列硬件说明》</a><br>查 Timer/Counter Mode 0、Baud Rates、Serial Interface。</p><p><a target="_blank" rel="noopener" href="https://ww1.microchip.com/downloads/en/devicedoc/doc2487.pdf#page=12">Microchip《AT89S51 数据手册》</a><br>参看第 11 节振荡器特性和图 11-1。</p>`)
}
by('refs').onclick=refs
const jump=arr=>arr.map(i=>`<button class="jump" data-q="${i}">${num(i)}</button>`).join('')
