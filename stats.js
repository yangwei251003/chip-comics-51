function stats(){
 const single=bank.slice(0,30),judge=bank.slice(46,66),L='ABCD'
 function rule(q,fn){let sizes=q.o.map(o=>Array.from(o.replace(/\s/g,'')).length),top=fn(...sizes)
 return L.split('').filter((k,i)=>sizes[i]===top)}
 function score(label,pick,qs=single){
 const hits=qs.filter(q=>pick(q)===q.a).map(q=>q.n),miss=qs.filter(q=>pick(q)!==q.a).map(q=>q.n),pct=hits.length/qs.length*100
 return `<details><summary><span>${label}</span><i style="--w:${pct}%"></i><b>${hits.length}/${qs.length} · ${+pct.toFixed(1)}%</b></summary><p>命中　${jump(hits)||'无'}</p><p>失手　${jump(miss)||'无'}</p></details>`
 }
 const random=fn=>single.reduce((t,q)=>{const set=rule(q,fn);return t+(set.includes(q.a)?1/set.length:0)},0)
 const unique=fn=>single.filter(q=>rule(q,fn).length===1)
 return `<div class="heading"><div class="ep">实测</div><h1>蒙题研究所</h1></div>
 <div class="intro"><div class="frame">${pane(142,'小闪检查选项')}</div><div><h2>卡住了？先排除，再猜。</h2>本题库有 13 道单选存在唯一最短项，它们全是干扰项。判断题只错 5 句。下面是看过答案后的回测，换题、换顺序都可能失效。</div></div>
 <div class="columns"><section class="card"><h2>01　单选怎么蒙？</h2><p>实在没思路，选字符数最多的，若并列就从 A 到 D 取第一个。点开每行查命中和反例。</p>
 ${score('最长，平手靠前',q=>rule(q,Math.max)[0])}
 ${score('最短，平手靠前',q=>rule(q,Math.min)[0])}
 ${L.split('').map(l=>score('全选 '+l,()=>l)).join('')}
 ${score('只看唯一最长',q=>rule(q,Math.max)[0],unique(Math.max))}
 ${score('只看唯一最短',q=>rule(q,Math.min)[0],unique(Math.min))}
 <p>只数选项正文，每个汉字、字母、数字、标点各算 1，忽略空白和选项编号。并列时若在候选中等概率抽，选最长的预期命中率为 ${(random(Math.max)/.3).toFixed(1)}%，选最短为 ${(random(Math.min)/.3).toFixed(1)}%。四选一纯随机为 25%。</p>
 <p class="tip">只在原顺序下，前 9 题有 6 个 B，第 10～18 题有 6 个 A，最后 12 题有 7 个 C。分段猜 B、A、C 能中 19 题，分段是看过答案才挑的。</p>
 ${score('分段选 B / A / C',q=>q.n<=9?'B':q.n<=18?'A':'C')}
 <p>例如第 4 题问“不包括”，最长的 11.0592 MHz 反而很常见。遇到否定词先读清楚，再考虑长度。</p></section>
 <div><section class="card"><h2>02　判断先记五个错句</h2>
 ${score('全部判对',()=> 'A',judge)}
 ${score('全部判错',()=> 'B',judge)}
 <p>背成“外存、T2、方向、位数、内部”。按原题号，48～51 连错四题，再加 56。其余按题库判对。</p>
 ${[48,49,50,51,56].map((i,j)=>`<p>${jump([i])} ${['有片内程序存储器就不一定要外接。','基础 8051 没有 T2。','595 是串进并出。','方式 2 是 8 位自动重装。','内部指芯片内部。'][j]}</p>`).join('')}
 <p class="tip">别见到“必须”就判错。第 47 题的 EA 总闸确实必须打开。第 57、58 题的措辞另有辨析。</p></section>
 <section class="card"><h2>03　填空先找成对的词</h2><p>16 题共 30 空，其中 14 题有两个空。先圈题干里的顺序词，尤其注意同一对词会调换顺序。</p>
 <p>${jump([37,39])}　先收后发是 RXD、TXD。先发后收就反过来。</p>
 <p>${jump([40,42,46])}　0 写 1 读，D 数字 A 模拟，采集进、控制出。</p>
 <p>${jump([32,44])}　先行后列填 2、16。先位置后字形填位选、段选。</p></section></div></div>
 <section class="card end"><h2>04　简答先写关键词，再串成句子</h2><p>填空和简答没有固定候选集，也没有统一的部分给分标准，无法算出可信的盲猜命中率。下面四行能帮你把该写的内容想全。</p>
 ${[67,68,69,70].map(i=>`<p>${jump([i])}　${stories[i-1][3]}</p>`).join('')}</section>`
}
start()
