// 试卷存原题 ID 和选项原下标。显示字母只代表这张卷子上的位置。
const paperKey='comic51_exam_v1'
let paper=null, temporary=false
try{
 const saved=JSON.parse(localStorage.getItem(paperKey))
 if(saved?.ids?.length && saved.ids[saved.pos] && saved.ids.every(id=>{
   const o=bank[id-1]?.o
   return o&&saved.orders[id]?.slice().sort().join()===o.map((_,i)=>i).join()
 }))paper=saved
}catch{}
function persist(){
 try{localStorage.setItem(paperKey,JSON.stringify(paper));temporary=false}catch{temporary=true}
 if(by('storage'))by('storage').hidden=!temporary
}
function shuffled(items,enabled){
 const result=items.slice()
 if(enabled)for(let i=result.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1))
  ;[result[i],result[j]]=[result[j],result[i]]
 }
 return result
}
const letters='ABCD'
const answered=id=>paper.answers[id]!==undefined&&String(paper.answers[id]).trim()!==''
const countDone=()=>paper.ids.filter(answered).length
const correctIndex=id=>letters.indexOf(bank[id-1].a)
const objective=id=>bank[id-1].o.length>0
function statusOf(id){
 if(!answered(id))return 'empty'
 if(!paper.done)return 'filled'
 if(!objective(id)&&paper.grades[id]===undefined)return 'pending'
 const pass=objective(id)?paper.answers[id]===correctIndex(id):paper.grades[id]
 return pass?'pass':'miss'
}
function testNav(isExam){
 return `<div class="testNav"><button data-mode="1" aria-pressed="${!isExam}">${icon('quiz')}逐题练习</button><button data-exam aria-pressed="${isExam}">${icon('dice')}乱序模考</button></div>`
}
function enterExam(){
 modal.close();mode=3
 try{history.replaceState(null,'','#exam')}catch{}
 render();scrollTo(0,0)
}
function settings(){
 return `<div class="settings">
 <fieldset><legend>选一套卷子</legend>
 <label><input type="radio" name="scope" value="all" ${!paper||paper.scope==='all'?'checked':''}>整套 74 题 <small>含综合编程</small></label>
 <label><input type="radio" name="scope" value="choice" ${paper?.scope==='choice'?'checked':''}>客观题 50 题 <small>单选和判断</small></label>
 <label><input type="radio" name="scope" value="red" ${paper?.scope==='red'?'checked':''}>标红专练 68 题 <small>已去重</small></label>
 <label><input type="radio" name="scope" value="new" ${paper?.scope==='new'?'checked':''}>新增 4 题 <small>两填空、两编程</small></label></fieldset>
 <fieldset><legend>怎么打乱？</legend>
 <label><input type="checkbox" id="shuffleQ" ${paper?.mixQ===false?'':'checked'}>打乱题目顺序</label>
 <label><input type="checkbox" id="shuffleO" ${paper?.mixO===false?'':'checked'}>打乱选项顺序 <small>含判断题</small></label></fieldset>
 <p>同一套卷子翻页、刷新都保持原排列。交卷前可改答案，交卷后再看漫画。客观题自动判分，填空、简答和综合题对照答案自评。</p>
 ${paper?'<p class="tip">开始新卷会替换本次试卷，错题记录和收藏会保留。</p>':''}
 <button data-act="begin" class="raised yellow">${paper?'确认开始新卷':'开始模考'}${icon('next')}</button></div>`
}
function beginExam(){
 const scope=$('[name=scope]:checked').value
 const mixQ=by('shuffleQ').checked,mixO=by('shuffleO').checked
 const ids=shuffled(bank.filter(q=>scope==='all'||scope==='choice'&&q.o.length||scope==='red'&&q.red||scope==='new'&&q.n>70).map(q=>q.n),mixQ)
 const orders={}
 for(const id of ids)orders[id]=shuffled(bank[id-1].o.map((_,i)=>i),mixO)
 paper={ids,orders,scope,mixQ,mixO,pos:0,answers:{},grades:{},done:false}
 persist();enterExam()
}
function openAt(pos){
 if(!paper||!paper.ids[pos])return
 paper.pos=pos;persist();modal.close();renderExam();scrollTo(0,0)
}
function questionGrid(){
 const descriptions={empty:'未答',filled:'已答',pass:'答对',miss:'答错',pending:'待自评'}
 return `<p class="legend">${paper.done?'✓ 答对　× 答错　? 待自评　空白未答':'绿色已答，白色未答。点题号可以跳转。'}</p><div class="sheet">${paper.ids.map((id,i)=>{
  const k=statusOf(id),symbol=({pass:'✓',miss:'×',pending:'?'})[k]||''
  return `<button data-at="${i}" class="${k}" aria-current="${paper.pos===i}" aria-label="第 ${i+1} 题 ${type(id)} ${descriptions[k]}">${i+1}<small>${symbol}</small></button>`
 }).join('')}</div>`
}
function sheet(){
 openBox(paper.done?'查看答卷':`答题卡 · 已答 ${countDone()}/${paper.ids.length}`,
  questionGrid()+`<div class="actions"><button class="plain" data-act="seek">${paper.done?'找错题或漏题':'找未答题'}</button><button class="raised yellow" data-act="finish">${paper.done?'查看成绩':'交卷'}</button></div>`)
}
function seek(status){
 const total=paper.ids.length
 for(let i=1;i<=total;i++){
  const p=(paper.pos+i)%total
  if(status.includes(statusOf(paper.ids[p]))){openAt(p);return}
 }
 openBox('检查完成',`<p>${paper.done?'没有错题或漏题。':'每道题都填写了，可以交卷啦。'}</p><div class="actions"><button class="raised yellow" data-act="finish">${paper.done?'查看成绩':'交卷'}</button></div>`)
}
function finish(){
 if(paper.done){report();return}
 const left=paper.ids.length-countDone()
 openBox('确认交卷',`<p>${left?`还有 <b>${left} 题</b> 没答。未答的客观题会计为未得分。`:'所有题都已作答。'}交卷后就不能修改答案了。</p>
 <div class="actions"><button class="plain" data-act="${left?'seek':'cancel'}">${left?'先补漏题':'继续检查'}</button><button class="raised yellow" data-act="submit">确认交卷</button></div>`)
}
function submit(){
 if(paper.done)return
 paper.done=true
 for(const id of paper.ids)if(objective(id)&&answered(id))state.history[id]=statusOf(id)==='pass'
 save();persist();render();report()
}
function report(){
 const ids=paper.ids, obj=ids.filter(objective),text=ids.filter(id=>!objective(id))
 const count=(list,s)=>list.filter(id=>statusOf(id)===s).length
 const hits=count(obj,'pass'),pending=count(text,'pending')
 const summary=list=>`答对 ${count(list,'pass')}　答错 ${count(list,'miss')}　未答 ${count(list,'empty')}`
 openBox('本次模考成绩',`${obj.length?`<div class="score"><b>${hits} / ${obj.length}</b> 客观题答对率 ${Math.round(hits/obj.length*100)}%</div>
 <p>单选　${summary(obj.filter(id=>type(id)==='单选'))}</p>
 <p>判断　${summary(obj.filter(id=>type(id)==='判断'))}</p>`:'<div class="score">本卷全部为自评题，按参考答案逐题核对。</div>'}
 ${text.length?`<p>自评题另计，待自评 ${pending} 题。</p><p>${summary(text)}</p>`:''}
 <div class="actions">${pending?'<button class="raised yellow" data-act="pending">去自评</button>':''}
 ${ids.some(id=>['miss','empty'].includes(statusOf(id)))?'<button class="plain" data-act="seek">看错题和漏题</button>':''}
 <button class="plain" data-act="reset">再考一次</button></div>${questionGrid()}`)
}
function renderExam(){
 if(!paper){
  root.innerHTML=testNav(true)+`<section class="card setup"><h1>组一套模拟卷</h1>${settings()}</section>`
  return
 }
 const {ids,pos,orders,answers,done}=paper,id=ids[pos],q=bank[id-1],order=orders[id]
 const mine=answers[id], key=correctIndex(id),total=ids.length
 const choices=order.map((original,i)=>{
  const selected=original===mine
  const mark=done?(original===key?'right':selected?'wrong':''):selected?'selected':''
  return `<button class="option ${mark}" data-choice="${i}" aria-pressed="${selected}" ${done?'disabled':''}><b>${letters[i]}</b><span>${esc(q.o[original])}</span>${mark==='right'?icon('check'):mark==='wrong'?'×':selected?'●':''}</button>`
 }).join('')
 const optText=j=>letters[order.indexOf(j)]+' · '+esc(q.o[j])
 const feedback=done?`<div class="solution">
 <b>${q.o.length?'正确答案　'+optText(key):'参考答案　'+esc(q.a)}</b>
 <p>你的答案　${!answered(id)?'未作答':q.o.length?optText(mine):esc(mine)}</p>
 ${!q.o.length&&answered(id)?`<div class="actions">${['还要练','我答对了'].map((label,i)=>`<button class="plain" data-assess="${i}" aria-pressed="${paper.grades[id]===!!i}">${label}</button>`).join('')}<button class="link" data-act="pending">下个待评</button></div>`:''}
 <p>${esc(stories[id-1][4])}</p><small>题库原题 #${num(id)}</small></div>`:''
 const counter=`<span id="answered">${countDone()}</span> / ${total}`
 root.innerHTML=testNav(true)+`<div class="examBar"><b>第 ${pos+1} / ${total} 题</b><span>${paper.mixQ?'题目随机':'原题顺序'} · ${paper.mixO?'选项随机':'原选项顺序'}</span><button class="link" data-act="reset">重新组卷</button></div>
 <div class="spread test"><article class="card">
 <div class="bar"><b class="tag">${type(id)}题</b><button data-act="sheet">${icon('grid')}已答 ${counter}</button></div>
 <h2>${esc(q.q).replaceAll('______','<span class="blank">　　　</span>')}</h2>${promptExtra(q)}
 ${q.o.length?`<div class="options">${choices}</div>`:done?'':`<textarea id="draft" aria-label="我的答案" placeholder="在这里写下答案，交卷后对照自评。">${esc(mine||'')}</textarea>`}
 ${feedback}
 <div class="examPager"><button class="plain" data-at="${pos-1}" ${pos===0?'disabled':''}>上一题</button>
 <button data-act="finish" class="${pos===total-1?'raised yellow':'link'}">${done?'查看成绩':'交卷'}</button>
 ${pos<total-1?`<button class="raised yellow" data-at="${pos+1}">下一题 ${icon('next')}</button>`:''}</div>
 ${done?'<button class="link" data-act="seek">下一道错题或漏题</button>':'<small>可改选，交卷后统一看讲解。用左右键翻题，用 A～D 选答案。</small>'}
 </article>${done?comicStrip(id):''}</div><p id="storage" class="tip" ${temporary?'':'hidden'}>浏览器无法保存进度，刷新后会丢失本次答卷。</p>`
 if(by('draft'))by('draft').oninput=e=>{answers[id]=e.target.value;by('answered').textContent=countDone();persist()}
}
function examKey(e){
 if(!paper||e.repeat)return
 if(e.key==='ArrowRight')openAt(paper.pos+1)
 if(e.key==='ArrowLeft')openAt(paper.pos-1)
 if(!paper.done&&/^[a-d]$/i.test(e.key))$(`[data-choice="${letters.indexOf(e.key.toUpperCase())}"]`)?.click()
}
document.addEventListener('click',e=>{
 const el=e.target.closest('button')
 if(mode!==3||!el||el.disabled)return
 const {act,at,choice,assess}=el.dataset
 if(act==='begin'){beginExam();return}
 if(!paper)return
 const id=paper.ids[paper.pos]
 if(at!==undefined)openAt(+at)
 if(choice!==undefined&&!paper.done){
  paper.answers[id]=paper.orders[id][+choice];persist();renderExam()
  $(`[data-choice="${choice}"]`).focus({preventScroll:true})
 }
 if(assess!==undefined&&paper.done){
  state.history[id]=paper.grades[id]=assess==='1'
  save();persist();renderExam()
 }
 if(act==='reset')openBox('重新组卷',settings())
 if(act==='sheet')sheet()
 if(act==='seek')seek(paper.done?['miss','empty']:['empty'])
 if(act==='pending'){
  if(paper.ids.some(q=>statusOf(q)==='pending'))seek(['pending'])
  else report()
 }
 if(act==='finish')finish()
 if(act==='submit')submit()
 if(act==='cancel')modal.close()
})
