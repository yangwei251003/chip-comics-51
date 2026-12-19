// 先算候选，最后才对照题库。题号仅供查例题。
function guess(q,options=q.o){
 if(options.length===2){
  const clue=q.q.match(/才|中都|而不是/)
  return {kept:[clue?'错误':'正确'],reason:clue?`看见“${clue[0]}”，按这条规律选“错误”。`:'三个提示词都没出现，按口诀选“正确”。'}
 }
 if(options.every(s=>/^\d/.test(s))){
  const hex=options.every(s=>/^0x/i.test(s)),zero=options.every(s=>s.endsWith('0'))
  const value=s=>hex?Number(s):parseFloat(s)*(/ms/.test(s)?1000:/^\d+s/.test(s)?1000000:1)
  const sorted=options.slice().sort((a,b)=>value(a)-value(b))
  const [at,reason]=q.q.includes('不包括')?[3,'题目问“不包括”，先试最大值。']:
   hex?(zero?[3,'十六进制末位全是 0，试最大值。']:[0,'十六进制末位不全是 0，试最小值。']):
   options.every(s=>/^\d+$/.test(s))?[0,'四项全是整数，试最小值。']:[1,'带单位或说明，换成同一单位后试第二小。']
  return {kept:[sorted[at]],reason,order:sorted}
 }
 const overlap=s=>options.reduce((sum,t)=>sum+(t===s?0:[...new Set(s)].filter(c=>t.includes(c)).length),0)
 const steps=[
  ['汉字多',s=>(s.match(/[一-鿿]/g)||[]).length],
  ['字母多',s=>(s.match(/[a-zA-Z]/g)||[]).length],
  ['数字少',s=>-(s.match(/\d/g)||[]).length],
  ['0 多',s=>(s.match(/0/g)||[]).length],
  ['重字少',s=>-overlap(s)]]
 let kept=options.slice(),reasons=[]
 for(const [name,metric] of steps){
  const best=Math.max(...kept.map(metric)),next=kept.filter(s=>metric(s)===best)
  if(next.length<kept.length)reasons.push(name+' → 剩 '+next.length+' 项')
  kept=next
  if(kept.length===1)break
 }
 return {kept,reason:reasons.join('，')+(kept.length>1?'。仍然平手，在剩下的选项里随机挑。':'。')}
}
const keyText=q=>q.o[correctIndex(q.n)]
const expected=q=>{const a=guess(q).kept;return a.includes(keyText(q))?1/a.length:0}
const tipsData=[
 {title:'文字题',rule:'先数汉字，平手才往下比',intro:'只要有一项不是数字开头，就走这条路。别数选项前面的 A、B、C、D。每轮只比较上一轮留下的选项。已经选出唯一一项，就停手。',list:[
 [7,'① 留汉字多的','“CPU 暂停当前程序……”有 20 个汉字，讲全了暂停、处理、返回。CPU 三个字母不算汉字。'],
 [8,'② 再留英文字母多的','四项都只有一个汉字“与”。XTAL1 与 XTAL2 合起来有 8 个英文字母，最多。'],
 [2,'③ 再留数字少的','两组寄存器都有 12 个英文字母。带 TH0、TL0 的那组有两个数字，IE、IP、TCON、SCON 没有数字，留下它。'],
 [12,'④ 再留 0 多的','四项各有两个数字。RS=0、R/W=0 有两个 0。分开想，指令让 RS 取 0，写入让 R/W 取 0。'],
 [24,'⑤ 再留跟别人重字少的','TMOD 和 TCON 共有 T、O，和 SCON 共有 O，和 IE 没有重字。合计 3，比 TCON 的 5、SCON 的 4 少。每两项之间同一个字只算一次。'],
 [19,'⑥ 还是平手就在剩下的里面猜','RI 和 TI 都留下了。随机挑只有一半机会。记住 T 是发送，R 是接收，就能选 TI。'],
 [26,'反例 · 字多也会错','“时钟脉冲”比“高电平”多一个字，但共阴数码管要让段线拉高才能亮。认得接法，就别数字。']]},
 {title:'数字题',rule:'四项都以数字开头？先看单位',intro:'从上到下找第一条符合的规则。比如 0x80 的开头也是数字 0。0x 表示十六进制，9 往后数是 A、B、C、D、E、F。',list:[
 [4,'① 问“不包括”，试最大的','6、11.0592、12 MHz 都是常见值。100 最大，正好是例外。原选项 100MH 少写了 z。'],
 [10,'② 全是 0x，末位全 0 试最大','十六进制中 C 代表 12，比 9 大，所以 0xC0 最大。它刚好是第二行开头的指令。'],
 [11,'③ 全是 0x，末位不全为 0 试最小','比较 0x01、0x02、0x06、0x38，最小是 0x01。01 清屏，02 只让光标回家。'],
 [23,'④ 全是纯整数，试最小','1、2、3、8 里最小是 1。验证一下，5 写成 101，3 写成 011，按位与得到 001。'],
 [22,'⑤ 带单位或说明，试第二小','1 秒等于 1000 毫秒，1 微秒只有 0.001 毫秒。排好是 0.001、10、100、1000 毫秒，第二小是 10 ms。'],
 [15,'再练一次 · 数字后跟着文字','8 位、13 位、16 位、32 位，第二小是 13 位。方式 0 用高寄存器 8 位加低寄存器的低 5 位。'],
 [29,'反例 · 同样末位全 0，却不能挑最大','最大值 0xC0 是第二行。这次题目问第一行，应该选 0x80。只改一个字，答案就换了。']]},
 {title:'判断题',rule:'找“才”“中都”“而不是”',intro:'在这 20 句原话里，含任一提示词就猜错，其余猜对，能中 18 句。判断选项也可能打乱，点“正确”或“错误”本身。',list:[
 [48,'“才” · 必须外接才能工作？','看到“才能”先怀疑。AT89C51 自带程序存储器，能直接运行片内程序，所以“必须外接”错。'],
 [49,'“中都” · 每一款都有 T2？','留意“系列单片机中都是可用的”。基础 8051 只有 T0 和 T1，一个反例就够了。'],
 [56,'“而不是” · 偷换了谁的内部？','芯片内部的放大器参与振荡。说“内部”指应用系统而不是芯片，恰好说反了。'],
 [47,'没这三个词，先猜对','这里虽有“必须”，但 EA 是中断总闸，要允许中断确实得打开它。碰到“必须”别一律判错。'],
 [50,'漏网的错句 ① · 595 方向反了','题干说并行输入、串行输出。想象排队进门、并排出门，74HC595 是串入并出。'],
 [51,'漏网的错句 ② · 13 位认错家了','13 位归方式 0。方式 2 是 8 位自动重装载。记住这两条例外，原题 20 句都能判对。']]},
 {title:'少背多拿分',rule:'把五个坑和四次平手补上',intro:'形式法在单选里有 5 道会猜错、4 道要二选一。下面看原题里的关键词怎么帮你选定答案。',list:[
 [29,'液晶 · 一行 80，二行 C0','第一行左上角发 0x80。第二行多一个 0x40 的偏移，发 0xC0。'],
 [11,'液晶 · 01 清屏，02 回家','要擦掉屏幕上的字用 0x01。只回到开头、保留字用 0x02。'],
 [18,'液晶 · 零写一读','R/W 拉低是 0，表示写。光知道方向，还不能认定它要清屏。'],
 [12,'液晶 · 写指令是 00','先想“指令”对应 RS=0，再想“写”对应 R/W=0。写字符才是 10。'],
 [14,'LED · 阳高阴低','点阵的列接阳极，选中行接低，列要给高电平。别被“高阻态”里的高字骗了。'],
 [26,'LED · 共阴高亮','阴极已经接低，想让某一段亮，就把这段的阳极拉高。'],
 [3,'转换 · D 是数字，A 是模拟','D/A 从左向右，数字进去，模拟量出来。把数字变成电压就走这边。'],
 [20,'转换 · A/D 反过来读','看第一个字母 A，传感器给模拟电压，单片机拿到数字。'],
 [30,'转换 · DAC0832 是 8 位 D/A','DAC 的 D 在前面，所以是数字转模拟。这个型号再记 08 对应 8 位。'],
 [19,'最后一个字母提示 · 发送 TI','T 想成 Transmit，发送看 TI。收到消息才看 RI。'],
 [5,'还有一对 · 位寻址 bdata','b 想成 bit，也就是一位。bdata 可以在片内按位找，xdata 对应外部数据存储空间。']]},
 {title:'填空和简答',rule:'先圈出问法，再按顺序填',intro:'这两类没有固定选项，无法计算盲猜概率。先自己说一遍，再展开参考答案。',list:[
 [37,'串口 · 看问的是引脚还是方向','零收一发。P3.0 是 RXD，P3.1 是 TXD。'],
 [39,'串口 · 问法换了，顺序也换','这次先问发、再问收，所以先填 TXD，再填 RXD。'],
 [40,'屏幕 · 看 0 和 1','0 是写进去，1 是读出来。'],
 [42,'D/A · 先看左边的字母','数字进、模拟出，先填数字，再填模拟。'],
 [46,'通道 · 站在芯片的位置看','传感器送进来是输入，驱动执行机构是输出。'],
 [32,'1602 · 问行数先填 2','型号写的是每行 16 个、共 2 行，题目却先问行数。'],
 [44,'数码管 · 先挑谁，再看演什么','哪一位亮找位选，亮成什么字找段选。'],
 ...[67,68,69,70].map(id=>[id,stories[id-1][0],stories[id-1][3]])]}
]
function demo(id,previousFirst){
 const q=bank[id-1]
 if(!q.o.length)return `<details><summary>核对参考答案</summary><p>${esc(q.a)}</p></details>`
 const options=shuffled(q.o,true)
 if(options[0]===previousFirst)options.push(options.shift())
 const {kept,reason,order}=guess(q,options)
 const correct=keyText(q),hit=kept.includes(correct)
 return `<div class="demoOpts" data-first="${esc(options[0])}">${options.map((s,i)=>`<div class="${kept.includes(s)?'candidate':''}"><b>${letters[i]}</b> ${esc(s)}${kept.includes(s)?'<small>猜</small>':''}</div>`).join('')}</div>
 <div class="trace">${order?`从小到大　${order.map(esc).join(' ＜ ')}<br>`:''}${reason}</div>
 <p class="${hit?'hit':'missed'}"><b>${hit?(kept.length===1?'猜中':'还要选'):'猜错了'}</b>　题库答案为 ${letters[options.indexOf(correct)]} · ${esc(correct)}</p>`
}
let lesson=0,example=0
function tipContent(){
 const t=tipsData[lesson], [id,label,explain]=t.list[example],q=bank[id-1]
 return `<div class="lessonTabs">${tipsData.map((s,i)=>`<button data-lesson="${i}" aria-pressed="${lesson===i}">${s.title}</button>`).join('')}</div>
 <div class="lessonGrid"><div class="ruleList"><h2>${t.rule}</h2><p>${t.intro}</p>
 ${t.list.map(([qid,name],i)=>`<button data-example="${i}" aria-pressed="${example===i}"><span>${name}</span><small>#${num(qid)}</small></button>`).join('')}</div>
 <article class="card worked"><div class="bar"><b class="tag">原题 #${num(id)}</b>${q.o.length?`<button id="remix">${icon('dice')}换个顺序</button>`:''}</div>
 <h2>${esc(q.q)}</h2><div id="demo" aria-live="polite">${demo(id)}</div>
 <div class="tip"><b>${label}</b><p>${esc(explain)}</p></div>
 <div class="actions"><button class="link" data-q="${id}">看这题漫画</button><button id="nextExample" class="raised yellow">${example+1<t.list.length?'下一例':'下一组'} ${icon('next')}</button></div></article></div>`
}
function stats(){
 const singles=bank.filter(q=>q.o.length===4),judges=bank.filter(q=>q.o.length===2)
 const sum=qs=>qs.reduce((s,q)=>s+expected(q),0)
 const single=sum(singles),judge=sum(judges),all=single+judge
 const lost=singles.filter(q=>!expected(q)).map(q=>q.n),tied=singles.filter(q=>expected(q)===.5).map(q=>q.n)
 return `<div class="heading"><div class="ep">实测</div><h1>蒙题研究所</h1></div>
 <section class="intro lab"><div class="frame">${pane(142,'小闪检查选项')}</div><div><h2>顺序变了，看内容怎么选</h2>
 <p>只看题面，单选预期 ${single}/30，判断 ${judge}/20。合起来约 <b>${all}/50</b>。这套口诀用原题总结，换题就不一定准。</p></div>
 <button class="raised" data-exam>${icon('dice')}乱序模考</button></section>
 <div id="lesson">${tipContent()}</div>
 <section class="card end"><h2>这 50 题，背多少能多拿几题？</h2><p>不看题号和字母。举例说，两个候选里有一个正确，平均按半题算。填空和简答另算。</p>
 <div class="bench">${[['全随机',17.5],['只用题面规律',all],['加三组知识和两条判断纠错',49],['再记 TI 和 bdata',50]].map(([s,x])=>`<div><span>${s}</span><i style="--w:${x*2}%"></i><b>${x}/50 · ${x*2}%</b></div>`).join('')}</div>
 <p>单选有 21 道能猜中，4 道二选一，预期 21 + 4 × 0.5 = 23 道（76.7%）。一直选最长、并列随机只有 43.6%。</p>
 <p>三组知识是液晶、LED、数模转换。点上方“少背多拿分”看例题。</p>
 <p>容易猜错　${jump(lost)}　　剩两项　${jump(tied)}</p>
 <p>判断全选“正确”中 15 题，按三个提示词能中 18 题。另两句看 ${jump([50,51])}。</p>
 <p class="tip">这张表只算原题换顺序。我们把单选分成 9 组，每次藏起一组，用其余 8 组找规律。再答藏起来的那组，平均只猜对约 49.4%。新卷优先用学过的知识。</p></section>`
}
root.addEventListener('click',e=>{
 if(mode!==2)return
 const b=e.target.closest('button')
 if(!b)return
 if(b.id==='remix'){
  const id=tipsData[lesson].list[example][0],area=by('demo')
  area.innerHTML=demo(id,area.querySelector('.demoOpts').dataset.first)
  return
 }
 if(b.dataset.lesson!==undefined){lesson=+b.dataset.lesson;example=0}
 else if(b.dataset.example!==undefined)example=+b.dataset.example
 else if(b.id==='nextExample'){
  if(++example===tipsData[lesson].list.length){example=0;lesson=(lesson+1)%tipsData.length}
 }else return
 by('lesson').innerHTML=tipContent()
 const target=b.dataset.lesson!==undefined||innerWidth>800?by('lesson'):$('.worked')
 if(target.getBoundingClientRect().top<0||innerWidth<=800)target.scrollIntoView({block:'start'})
})
start()
