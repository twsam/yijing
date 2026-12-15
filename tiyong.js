// trig uses a three-bit pattern, with the bottom line as the least significant bit.
const elements='土木水金土火木金'
const cycle='木火土金水'
const interactions=[
 ['比和','雙方性質相近，可從共同立場著手，也要留意彼此是否有相同的盲點。'],
 ['體生用','事情需要主體投入。先盤點能付出的時間與心力，想好在哪裡停下來。'],
 ['體剋用','主體有約束事情的力量。想想哪些環節可以主動調整，哪些仍需協調。'],
 ['用剋體','外在條件對主體形成壓力。先找出限制，再評估需要什麼支援。'],
 ['用生體','外在條件能滋養主體。想想有哪些協助可以善用，自己又需要做什麼準備。']
]
const triLabel=t=>trig[t][0]+'（'+elements[t]+'）'
function elementLink(body,other,label='用'){
 const a=elements[body],b=elements[other]
 const index=(cycle.indexOf(b)-cycle.indexOf(a)+5)%5
 const [relation,meaning]=interactions[index]
 const rule=index===0?a+'與'+b+'同屬一行':(index<3?a:b)+([1,4].includes(index)?'生':'剋')+(index<3?b:a)
 return {name:relation.replace('用',label),rule,meaning}
}
function plumReading(b,j){
 const lower=j<3,lo=b.code&7,hi=b.code>>3
 const body=lower?hi:lo,use=lower?lo:hi
 const next=find(b.code^(1<<j)),changed=lower?next.code&7:next.code>>3
 // 卷一另載「乾坤無互，互其變卦」。梅花頁採此例，實驗室保留一般六爻取互。
 const special=b.code===0||b.code===63
 const inner=find(relations(special?next.code:b.code)[0][1])
 const stages=[
  ['本卦用卦',use,elementLink(body,use)],
  ['上互',inner.code>>3,elementLink(body,inner.code>>3,'上互')],
  ['下互',inner.code&7,elementLink(body,inner.code&7,'下互')],
  ['變後'+(lower?'下':'上')+'卦',changed,elementLink(body,changed,'變用')]
 ]
 const split=`${b.lines[j].slice(0,2)}在${lower?'下':'上'}卦，所以${lower?'下':'上'}卦${triLabel(use)}為用，${lower?'上':'下'}卦${triLabel(body)}為體。`
 return {body,use,changed,inner,next,special,stages,split}
}
function plumGuide(b,j,demo=false){
 const {body,use,inner,next,special,stages,split}=plumReading(b,j)
 const cell=(name,t)=>`<div>${figure(t,3)}<div><em>${name}</em><strong>${triLabel(t)}</strong></div></div>`
 const row=([title,t,r])=>`<div class="phase"><span>${title}</span><strong>${triLabel(t)}</strong><span>${r.rule}</span><b>${r.name}</b></div>`
 const trio=[[b,'本卦'],[inner,'互卦'],[next,'變卦']]
 return `<section class="guide plum-guide">
 <h4>梅花易數 · 體用<small>${stages[0][2].name}</small></h4>
 <div class="roles">${cell('體卦 · 主體',body)}${cell('用卦 · 事情',use)}</div>
 <p>${split}</p>${row(stages[0])}<p>${stages[0][2].meaning}</p>
 <div class="trio">${trio.map(([x,label],i)=>`<a href="#read/${x.n}"><em>${label}</em>${figure(x.code,6,i===0?[j]:[])}${x.name}</a>`).join('')}</div>
 <strong>看過程 · ${inner.name}</strong>
 <p>${special?'本卦為乾或坤，本站採用《梅花易數》卷一所載的另一取法，從變卦取互。':'從本卦取三、四、五爻為上互，二、三、四爻為下互。'}兩者都與原體卦${triLabel(body)}比較。</p>
 ${row(stages[1])}${row(stages[2])}
 <strong>看後勢 · ${next.name}</strong>
 <p>體卦不變。用卦${triLabel(use)}變成${triLabel(stages[3][1])}，下表稱為「變用」。</p>
 ${row(stages[3])}<p>${stages[3][2].meaning}</p>
 <div class="citation"><small>本卦動爻 · ${b.name}</small>${b.lines[j]}<p>${b.gloss[j+1]}。</p></div>
 <div class="citation"><small>變卦參考卦辭 · ${next.name}</small>${next.quote}<p>${next.gloss[0]}</p></div>
 <p>此處先看五行關係。時令旺衰、所問情境和卦象也會影響解讀，不能單憑生剋斷定結果。</p>
 ${demo?'':'<a class="more" href="#learn/9">第九章 · 練習分體用 →</a>'}</section>`
}
function plumPrompt(b,j){
 const {inner,special,stages,split}=plumReading(b,j)
 return ['【梅花易數 · 體用分析】',split,'互卦　'+inner.name+(special?'（乾坤由變卦取互）':''),
 ...stages.map(([label,t,r])=>label+' '+triLabel(t)+'　'+r.rule+'，'+r.name),
 '動爻參照　'+b.lines[j],
 '請依梅花易數，以本卦的體為主，說明體用、上下互卦和用卦變化的關係。請區分取數時間和現實情境，並說明未納入時令旺衰等條件的限制。']
}
function plumLesson(){
 return `<p>梅花時間卦只有一個動爻。先把本卦拆成上下兩個三爻卦。包含動爻的一半叫「用」，代表所問的事。另一半叫「體」，代表觀察的主體。問自己的工作時，可把自己看作體，把工作上的處境看作用。</p>
 <h4>一　把八卦換成五行</h4>
 <div class="element-strip">${[...cycle].map(ch=>`<span><b>${ch}</b>${trig.map((t,i)=>elements[i]===ch?t[0]:'').join('')}</span>`).join('')}</div>
 <p>相生　木 → 火 → 土 → 金 → 水 → 木<br>相剋　木 → 土 → 水 → 火 → 金 → 木</p>
 <p>箭頭由施力的一方指向接受的一方。譬如土生金，體是金、用是土，就叫「用生體」。如果體是土、用是金，就變成「體生用」。五行相同則稱「比和」。</p>
 <details class="calculation"><summary>五種關係怎麼讀？</summary>${interactions.map(([name,info])=>`<p><strong>${name}</strong>　${info}</p>`).join('')}</details>
 <h4>二　換一個動爻試試</h4>
 <p>以天地否為例，先選二爻，再選五爻。上下卦沒有改變，為什麼「用生體」變成了「體生用」？</p>
 <label>本卦　<select id="plum-book">${book.map(x=>`<option value="${x.n}" ${x.n===12?'selected':''}>${num(x)} · ${x.name}</option>`).join('')}</select></label>
 <div class="samples">${Array.from('初二三四五上',(x,j)=>`<button aria-pressed="${j===1}" onclick="selectChoice(this);updatePlumDemo()">${x}爻</button>`).join('')}</div>
 <div id="plum-demo" aria-live="polite">${plumGuide(book[11],1,true)}</div>
 <h4>三　從本卦讀到變卦</h4>
 <p>以原來的體卦為基準，先看用卦，再分別比較上互、下互，最後看動爻改變後的那一半。舉例來說，天地否六二動，坤土變坎水，體仍是乾金。從土生金到金生水，可以思考「先得到哪些支持，後續又需要自己投入什麼？」</p>
 <p>第五章的變占法重在選讀經文，這一章先看體用，再用卦爻辭補充。相關原文見<a class="more" href="https://zh.wikisource.org/zh-hant/梅花易數/卷一" target="_blank" rel="noopener">《梅花易數》卷一</a>、<a class="more" href="https://zh.wikisource.org/zh-hant/梅花易數/卷二" target="_blank" rel="noopener">卷二</a>。</p>
 <a class="more" href="#cast/plum">用自己的時間起一卦 →</a>`
}
function updatePlumDemo(){
 const j=[...$('#plum-book').closest('.reading').querySelectorAll('.samples button')].findIndex(btn=>btn.getAttribute('aria-pressed')==='true')
 $('#plum-demo').innerHTML=plumGuide(book[$('#plum-book').value-1],j,true)
}
function plumQuestions(){
 const b=choose(book),j=choose(order),r=plumReading(b,j)
 const d=choose(book),k=choose(order),s=plumReading(d,k)
 const tags=trig.map((_,i)=>triLabel(i))
 const context=`${b.name}，${b.lines[j].slice(0,2)}動`
 return [
 question(context+'。哪一半是體卦？',j<3?'上卦':'下卦',['上卦','下卦'],r.split,figure(b.code,6,[j])),
 question(`${d.name}，${d.lines[k].slice(0,2)}動。用卦是哪個三爻卦？`,triLabel(s.use),tags,s.split,figure(d.code,6,[k])),
 question(`${trig[r.body][0]}卦屬哪一行？`,elements[r.body],[...cycle],triLabel(r.body)+'。',figure(r.body,3)),
 question(`體為${triLabel(s.body)}、用為${triLabel(s.use)}，兩者關係為何？`,s.stages[0][2].name,interactions.map(x=>x[0]),s.stages[0][2].rule+'。'),
 question(context+'。用卦變成哪個三爻卦？',triLabel(r.changed),tags,`${r.split}用卦轉為${triLabel(r.changed)}。`,figure(b.code,6,[j]))]
}
