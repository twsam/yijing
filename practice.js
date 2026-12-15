// Gregorian and lunar dates both use Taiwan civil time, regardless of device zone.
const taipeiDate=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Taipei',year:'numeric',month:'2-digit',day:'2-digit'})
const lunarDate=new Intl.DateTimeFormat('en-US-u-ca-chinese',{timeZone:'Asia/Taipei',year:'numeric',month:'numeric',day:'numeric'})
// FNV-1a on the ASCII date, followed by six Mulberry32 draws.
function seededDay(date){
 let state=2166136261
 for(const ch of date)state=Math.imul(state^ch.charCodeAt(0),16777619)
 return ()=>{
  state=(state+0x6D2B79F5)|0
  let x=Math.imul(state^(state>>>15),state|1)
  x^=x+Math.imul(x^(x>>>7),x|61)
  return ((x^(x>>>14))>>>0)/4294967296
 }
}
const reflections=`哪一項本領值得你每天花十分鐘練習？
今天你能怎麼支持一個人，又讓他保有自己的空間？
剛起步的計畫裡，哪件事需要找人一起做？
哪個還沒弄懂的地方，值得你主動請教？
等待消息時，你能先準備好什麼？
最近的爭執裡，雙方真正想解決的是同一件事嗎？
團隊裡的分工，有哪一處還需要說清楚？
誰讓你感到可以信任？你想怎樣回應這份信任？
今天的一點累積，會為下一步創造什麼條件？
有什麼場合需要你多留心一步，顧及別人的感受？
哪一次坦誠的溝通讓合作變得順利？
哪段對話卡住了？換個方式能聽見什麼？
你和背景不同的人，有什麼共同目標？
手邊多出來的資源，怎麼分配才合適？
最近完成的一件事裡，有誰的貢獻值得特別感謝？
享受成果之餘，有哪項準備不能鬆懈？
你追隨的做法，現在還符合自己的方向嗎？
哪個反覆出現的小問題，值得回頭找根源？
今天若走近第一線，你最想聽誰的意見？
如果站到對方的位置，你會怎麼看自己的行動？
眼前的阻礙中，哪一個最需要先釐清事實？
去掉外表的裝飾後，最值得保留的是什麼？
事情逐漸失去支撐時，你最想守住什麼？
最近哪個偏離方向的習慣，可以從今天開始調整？
暫時放下期待，眼前有哪些事實可以確定？
哪項長期累積的能力，還需要再磨練一下？
今天讀進去的話和說出去的話，分別滋養了誰？
你正承擔哪些可以重新分配的責任？
面對接連的難題，哪一步可以先站穩？
你現在依靠的條件，哪些值得繼續維護？
最近一次交流中，你有留給對方回應的空間嗎？
生活變動時，你最希望保持哪項承諾？
如果退一步，你能保留哪些選擇？
你現在的力量，怎麼用才能不給別人壓力？
有什麼成果值得讓更多人看見？
暫時不便表達意見時，你想守住哪個原則？
哪項日常分工可以讓家人更安心？
你和對方意見不同，但有哪一件小事仍能合作？
前方受阻時，你能向誰求助？
壓力減輕後，還有哪個小結沒有解開？
今天少做哪件事，反而能把重要的事做好？
最近得到的幫助，今天可以怎麼分享給別人？
哪個決定已經拖得太久？做決定前，還需要讓誰知道理由？
一段新關係開始時，你想先說清楚哪些界線？
讓大家聚在一起的共同目標是什麼？
往目標前進，今天能踏實走完哪一小步？
資源有限時，什麼最值得你保留心力？
哪項大家天天倚賴的資源，最近需要有人花心思維護？
改變現有做法前，你能怎樣讓相關的人理解原因？
哪些不同的想法可以組合出新做法？
遇到突發狀況，什麼能幫助你先穩定下來？
哪一件事做到這裡，已經可以停下來了？
進入下一階段前，有哪一步還需要站穩？
進入一段合作前，雙方對責任的理解一致嗎？
眼前成果豐盛，有什麼容易被忽略的細節值得再看一次？
身處陌生環境時，有什麼習慣值得先觀察？
哪件事適合用溫和而持續的方式推進？
怎樣的交談讓雙方都感到自在？
要化解誤會，你能先放下哪個成見？
哪條規則可以幫助你長久維持生活節奏？
有哪個承諾需要用具體行動來回應？
哪一處細節值得你多檢查一次？
最近完成的事情，需要什麼後續維護？
走到最後一段路，還有哪一步不能省略？`.split('\n')
function dailyData(now=new Date()){
 const date=taipeiDate.format(now),random=seededDay(date)
 const values=Array.from({length:6},()=>draw('y',random))
 const moving=order.filter(i=>[6,9].includes(values[i]))
 const code=values.reduce((a,v,j)=>a|((v%2)<<j),0)
 const b=find(code),z=find(moving.reduce((a,j)=>a^(1<<j),code))
 return {date,day:Number(date.slice(-2)),moving,b,z,values,id:'s'+values.join('')+'-'+date.replaceAll('-','')}
}
function dailyView(full=false,d=dailyData()){
 const {date,moving,b,z,values,id}=d
 const stamp=`<small>${date}　台灣時間 · 每日研讀</small>`
 if(!full)return `<section class="today wrap"><a href="#daily"><div><em>每日一卦</em>${stamp}</div>${figure(b.code)}<div><strong>${b.name}</strong><p>${b.gloss[0]}</p></div><span class="more">今日研讀 ${icon('arrow')}</span></a></section>`
 const ask=reflections[b.n-1]
 return `<section class="section wrap course">${title('每日一卦')}<p class="hint">${stamp}<br>由下往上　${values.join(' ')}</p>
 <div class="reading">${moving.length?comparison(b,z,moving,'#read'):`<div class="peek">${figure(b.code)}<strong>${b.name}</strong><em>六爻皆靜</em></div>`}
 ${moving.length?`<h4>${b.name} · 卦辭</h4><blockquote>${b.quote}</blockquote><p>${b.gloss[0]}</p>`:''}
 ${guide(b,z,moving)}
 <div class="guide"><strong>今日一問</strong><p>${ask}</p>
 <div class="note-actions">${link(b,'本卦詳解')}<a class="more" href="#cast/${id}">完整結果</a><button class="more" onclick="editNote('${id}',null,'${date}　${ask}')">寫入卦記</button></div></div>
 <details class="calculation"><summary>今天的卦是怎麼算的？</summary>
 <p>以台灣國曆日期 ${date} 作為隨機種子，依大衍筮法的機率由下而上取六爻。老陰、少陽、少陰、老陽的權重依次是 1、5、7、3。</p>
 <p>同一天大家看到相同結果，台灣時間午夜換日。卦象可能重複。若想按農曆與時辰取卦，可用<a class="more" href="#cast/plum">梅花易數 →</a></p>
 <form class="lookup" onsubmit="lookupDay(event)"><input aria-label="指定研讀日期" required type="date" min="1901-01-01" max="2099-12-31" value="${date}"><button class="more">查看指定日期 →</button></form></details>
 <h4>今日一題</h4><div id="exercise"></div></div></section>`
}
function lookupDay(event){
 event.preventDefault()
 const d=dailyData(new Date(event.target.querySelector('input').value+'T12:00:00+08:00'))
 location.hash='cast/'+d.id
}
let shownDate=taipeiDate.format(new Date())
function refreshDay(){
 const newDay=taipeiDate.format(new Date())
 if(shownDate===newDay)return
 if($('dialog[open]'))return
 shownDate=newDay
 if(location.hash==='#daily')dailyPage()
 else if($('.today'))$('.today').outerHTML=dailyView()
}
setInterval(refreshDay,30000)
document.addEventListener('visibilitychange',refreshDay)
function shuffled(items){
 const a=[...items]
 for(let i=a.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1))
  ;[a[i],a[j]]=[a[j],a[i]]
 }
 return a
}
const choose=a=>a[Math.floor(Math.random()*a.length)]
function question(text,key,others,why,image=''){
 return {text,key,options:shuffled([key,...shuffled([...new Set(others)].filter(v=>v!==key)).slice(0,3)]),why,image}
}
function buildQuestion(c,count,name,why){
 return {text:`點選每一爻切換陰陽，排出「${name}」。`,key:c,count,why}
}
function bank(ch){
 if(ch===14)return probabilityQuestions()
 if(ch===13)return methodQuestions()
 if(ch===9)return plumQuestions()
 if(ch>=10)return advancedQuestions(ch)
 const q=question,t=choose([0,1,2,3,4,5,6,7]),b=choose(book),names=book.map(shortName)
 const all=book.map(v=>v.name)
 if(ch===1)return [
 q('這條爻是什麼？','陽爻',['陰爻'],'完整連續的一條橫線代表陽爻。',bar(1)),
 q('陰爻在爻辭裡用哪個數字表示？','六',['九','七','八'],'例如初六的「六」代表陰爻。',bar(0)),
 q('六爻要從哪個位置開始讀？','最下方',['最上方','正中間'],'從最下面的初爻往上，依序到上爻。'),
 q('想先了解整卦的處境，要讀哪一段？','卦辭',['爻辭'],'卦辭談整體，爻辭聚焦某個位置。'),
 q('「上九」在哪一個位置？','最上方的陽爻',['最下方的陰爻','最下方的陽爻','最上方的陰爻'],'「上」指最上方，「九」指陽爻。'),
 q('「六二」描述哪個位置？','由下數第二爻為陰',['由下數第二爻為陽','由上數第二爻為陰'],'六是陰，二是由下往上數的第二位。')]
 if(ch===2){
  const verses=['坤六斷','震仰盂','坎中滿','兌上缺','艮覆碗','離中虛','巽下斷','乾三連']
  return shuffled(trig.map((name,i)=>i===t?buildQuestion(i,3,name[0]+'卦',verses[i]):q('看卦象，選出相符的口訣。',verses[i],verses,`${verses[i]}，${name[0]}為${name[1]}。`,figure(i,3))))
 }
 if(ch===3)return [
 buildQuestion(b.code,6,b.name,`上卦為${trig[b.code>>3][0]}，下卦為${trig[b.code&7][0]}。`),
 q('乾為天的初九變成陰爻，得到哪一卦？','天風姤',all,'下卦從乾變成巽，上卦依然是乾。',figure(63)),
 q('下乾上坤，合起來是哪一卦？','地天泰',all,'卦名先讀上卦，再讀下卦。坤為地，乾為天。'),
 q('哪三爻構成上卦？','四、五、上',['初、二、三','二、三、四','三、四、五'],'上卦是上面的三條爻。'),
 q('這個卦象的下卦是什麼？',trig[b.code&7][0],trig.map(x=>x[0]),'看下面三條爻，從下往上讀。',figure(b.code))]
 if(ch===4)return poem.flat().slice(0,-1).map(row=>{
  const tokens=row.split(' '),id=choose(tokens.filter(Number)),key=shortName(book[id-1])
  return q('補上卦序歌中的卦名。',key,names.filter(n=>n.length===key.length),'完整一句是「'+tokens.map(x=>+x?shortName(book[x-1]):x).join('')+'」。',tokens.map(x=>x===id?'＿＿':+x?shortName(book[x-1]):x).join(''))
 })
 if(ch===5){
  const keys=['本卦卦辭','本卦唯一動爻','本卦較高的動爻','本卦與變卦的卦辭','變卦較低的靜爻','變卦唯一靜爻','變卦卦辭','用九','用六']
  return keys.map((key,i)=>q((i<6?`${i} 個動爻`:['大過','乾','坤'][i-6]+'卦六爻皆動')+'，依本章取法，主要讀什麼？',key,keys,rules[Math.min(6,i)][1]))
 }
 if(ch===6)return [...relations(b.code).map(([label,value,why])=>q(`${b.name}的${label}是哪一卦？`,find(value).name,[...relations(b.code).map(x=>find(x[1]).name),b.name,find(b.code^1).name,find(b.code^4).name,find(b.code^16).name],why+'。',figure(b.code))),
 q('互卦的下卦取哪三爻？','二、三、四',['初、二、三','三、四、五','四、五、上'],'互卦的下卦取二至四爻，上卦取三至五爻。')]
 if(ch===7)return [
 q('哪兩爻得中？','二與五',['初與上','三與四','二與四'],'二、五分別位於下卦與上卦中央。'),
 q('初爻與哪一爻相對？','四爻',['三爻','五爻','上爻'],'初四、二五、三上各是一組。'),
 q('哪一卦六爻皆當位？','水火既濟',['火水未濟','乾為天','坤為地'],'奇位為陽、偶位為陰。既濟由下往上是陽陰陽陰陽陰。'),
 ...[1,4].map(j=>q(`${b.name}的${b.lines[j].slice(0,2)}是否當位？`,(b.code>>j&1)===(j%2)?'失位':'當位',['失位','當位'],j===1?'第二位屬陰，陰爻在此當位。':'第五位屬陽，陽爻在此當位。',figure(b.code)))]
 return [0,1,2,3,4].map((j)=>{
 const x=b.lines[j].slice(0,2),y=b.lines[j+1].slice(0,2),k=j%3
 return q([`${x}和${y}緊鄰，稱為什麼？`,`${x}在下，從下看${y}，稱為什麼？`,`${y}在上，從上看${x}，稱為什麼？`][k],'比承乘'[k],['比','承','乘','應'],`兩爻相比，${x}承${y}，${y}乘${x}。`)
 })
}
const recordKey='yijing.quiz.v1'
function scores(){
 try{return JSON.parse(localStorage.getItem(recordKey))||{}}catch{return {}}
}
function quizMenu(){
 const records=scores()
 return `<section class="section wrap course">${title('章節測驗')}<p class="hint">每章 5 題，完成後可重練錯題。最佳成績只存在這個瀏覽器。</p>
 <div class="between"><a class="more" href="#learn">← 易經學堂</a><em>完成 ${lessons.filter((_,i)=>Number.isInteger(records[i+1])).length} ／ ${lessons.length} 章</em></div>
 ${lessons.map(([name],i)=>`<a class="quiz-row" href="#quiz/${i+1}"><em>${i+1}</em>${name}<small>${Number.isInteger(records[i+1])?'最佳 '+records[i+1]+' / 5':'開始作答'} →</small></a>`).join('')}</section>`
}
function startChapter(ch){
 if(!lessons[ch-1]){main.innerHTML=quizMenu();return}
 const pool=bank(ch)
 const first=pool.find(q=>q.count)
 const items=first?[first,...shuffled(pool.filter(q=>q!==first)).slice(0,4)]:shuffled(pool).slice(0,5)
 main.innerHTML=`<section class="section wrap course"><div class="between"><a href="#quiz">← 測驗目錄</a><em>第 ${ch} 章</em></div><h2>${lessons[ch-1][0]}</h2><div id="exercise"></div></section>`
 runQuiz(items,ch)
}
function runQuiz(items,ch,retry=false,daily=false){
 const root=$('#exercise'),missed=[]
 let at=0
 function show(){
  const q=items[at]
  if(!q){
   const score=items.length-missed.length
   let msg=''
   if(!retry){
    const records=scores()
    records[ch]=Math.max(records[ch]||0,score)
    try{localStorage.setItem(recordKey,JSON.stringify(records))}catch{msg='瀏覽器未開放儲存，成績僅在此頁顯示。'}
   }
   root.innerHTML=`<div class="guide"><em>${retry?'錯題複習':'本章測驗'}完成</em><h4>答對 ${score} ／ ${items.length} 題</h4><p>${msg}</p>
   ${missed.map(m=>`<details><summary>${m.text} ${m.image||''}</summary><p>${m.count?figure(m.key,m.count):m.key} ${m.why}</p></details>`).join('')}
   <div class="quiz-actions">${missed.length?'<button class="btn review">重練錯題</button>':''}<button class="more again-quiz">再測一次</button>
   <a href="#learn/${ch}">回本章</a>${ch<lessons.length?`<a href="#learn/${ch+1}">學習下一章 →</a>`:'<a href="#quiz">查看成績 →</a>'}</div></div>`
   if(missed.length)root.querySelector('.review').onclick=()=>runQuiz(missed,ch,true)
   root.querySelector('.again-quiz').onclick=()=>startChapter(ch)
   return
  }
  let current=q.count?q.key^(1+Math.floor(Math.random()*((1<<q.count)-1))):0
  root.innerHTML=`<div class="quiz-card"><div class="between"><em>${daily?'每日練習':retry?'錯題複習':'章節練習'}</em><small>${at+1} ／ ${items.length}</small></div>
  <progress value="${at+1}" max="${items.length}"></progress>
  <h4>${q.text}</h4>${q.image?`<div class="quiz-image">${q.image}</div>`:''}
  ${q.count?`<div class="build-lines"></div><button class="btn submit-answer">確認答案</button>`:`<div class="choices">${q.options.map(v=>`<button>${v}</button>`).join('')}</div>`}
  <div class="feedback" aria-live="polite"></div></div>`
  const buttons=root.querySelectorAll('.choices button')
  function answer(value){
   const ok=value===q.key
   if(!ok)missed.push(q)
   root.querySelectorAll('button').forEach(el=>el.disabled=true)
   buttons.forEach((el,i)=>el.className=q.options[i]===q.key?'right':q.options[i]===value?'wrong':'')
   const feedback=root.querySelector('.feedback')
   feedback.innerHTML=`<strong>${ok?'答對了':'再看一次'}${q.count?'':' · 正解是'+q.key}</strong>
   ${q.count&&!ok?`<div>正確卦象 ${figure(q.key,q.count)}</div>`:''}<p>${q.why}</p>
   <div class="quiz-actions"><a href="#learn/${ch}" target="_blank" rel="noopener">複習第 ${ch} 章 ↗</a>
   ${daily?`<a class="more" href="#quiz/${ch}">挑戰本章 →</a>`:`<button class="btn">${at+1===items.length?'查看成績':'下一題 →'}</button>`}</div>`
   if(!daily)feedback.querySelector('button').onclick=()=>{at++;show();root.scrollIntoView({block:'nearest'})}
   feedback.scrollIntoView({block:'nearest'})
  }
  if(q.count){
   function build(){
    const block=root.querySelector('.build-lines')
    block.innerHTML=order.slice(6-q.count).map(j=>`<button data-j="${j}">${j+1}${bar(current>>j&1)}${current>>j&1?'陽':'陰'}</button>`).join('')
    for(const btn of block.children)btn.onclick=()=>{
     current^=1<<Number(btn.dataset.j)
     build()
     block.querySelector('[data-j="'+btn.dataset.j+'"]').focus({preventScroll:true})
    }
   }
   build()
   root.querySelector('.submit-answer').onclick=()=>answer(current)
  }else buttons.forEach((btn,i)=>btn.onclick=()=>answer(q.options[i]))
 }
 show()
}
function dailyPage(){
 const d=dailyData()
 main.innerHTML=dailyView(true,d)
 if(!$('#exercise'))return
 const {b,day,moving}=d
 const j=moving[0]??(day%6)
 const topics=[
 [2,question('本卦的下卦是什麼？',trig[b.code&7][0],trig.map(x=>x[0]),'讀下方三爻，對照八卦取象歌。',figure(b.code))],
 [3,question(`假設只改變${b.name}的${b.lines[j].slice(0,2)}，得到哪一卦？`,find(b.code^(1<<j)).name,order.map(i=>find(b.code^(1<<i)).name),'只反轉動爻的陰陽，其他五爻保持不變。',figure(b.code))],
 [6,question('今天本卦的互卦是什麼？',find(relations(b.code)[0][1]).name,book.map(x=>x.name),'從本卦取二三四爻為下卦，三四五爻為上卦。',figure(b.code))],
 [7,question(`本卦的${b.lines[j].slice(0,2)}是否當位？`,(b.code>>j&1)===j%2?'失位':'當位',['當位','失位'],'奇數爻位屬陽，偶數爻位屬陰。陰陽相符即當位。',figure(b.code))]
 ]
 const [ch,q]=topics[day%topics.length]
 runQuiz([q],ch,false,true)
}
