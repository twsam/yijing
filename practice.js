// Gregorian and lunar dates both use Taiwan civil time, regardless of device zone.
const taipeiDate=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Taipei',year:'numeric',month:'2-digit',day:'2-digit'})
const lunarDate=new Intl.DateTimeFormat('en-US-u-ca-chinese',{timeZone:'Asia/Taipei',year:'numeric',month:'numeric',day:'numeric'})
const prompts={
 12:'哪一段對話卡住了？換個時間或方式，能讓彼此多聽見什麼？',
 43:'哪個決定已經拖得太久？做決定前，還需要讓誰知道理由？',
 38:'你和對方意見不同，但有哪一件小事仍能合作？',
 55:'眼前成果豐盛，有什麼容易被忽略的細節值得再看一次？',
 42:'你最近得到的幫助，今天可以怎麼分享給別人？',
 48:'哪項大家天天倚賴的資源，最近需要有人花心思維護？',
 4:'對於還不熟悉的事，你最想向誰請教哪個問題？',
 15:'最近完成的一件事裡，有誰的貢獻值得特別感謝？'
}
function dailyData(now=new Date()){
 const parts=Object.fromEntries(lunarDate.formatToParts(now).map(p=>[p.type,p.value]))
 const year=Number(parts.relatedYear),month=parseInt(parts.month,10),day=Number(parts.day)
 if(lunarDate.resolvedOptions().calendar!=='chinese'||!year||!month||!day)return null
 const y=(year-4)%12+1, sum=y+month+day,total=sum+7
 const numbers=[7,3,5,1,6,2,4,0]
 const upper=sum%8||8, lower=total%8||8, line=total%6||6
 const b=find(numbers[upper-1]*8+numbers[lower-1]),z=find(b.code^(1<<(line-1)))
 const values=Array.from({length:6},(_,i)=>b.code>>i&1?(i===line-1?9:7):(i===line-1?6:8))
 const date=taipeiDate.format(now)
 const lunar=`${'甲乙丙丁戊己庚辛壬癸'[(year-4)%10]}${'子丑寅卯辰巳午未申酉戌亥'[y-1]}年${parts.month.includes('bis')?'閏':''}${['正','二','三','四','五','六','七','八','九','十','十一','十二'][month-1]}月${day<=10?'初'+('一二三四五六七八九十'[day-1]):day===20?'二十':day===30?'三十':(day<20?'十':'廿')+'一二三四五六七八九'[day%10-1]}`
 return {date,lunar,y,month,day,sum,total,upper,lower,line,b,z,values}
}
function dailyView(full=false){
 const d=dailyData()
 if(!d)return '<p class="hint">此瀏覽器未提供農曆日期，請使用支援農曆的瀏覽器。</p>'
 const {date,lunar,y,month,day,sum,total,upper,lower,line,b,z,values}=d
 const stamp=`<small>${date}　農曆${lunar} · 午時</small>`
 if(!full)return `<section class="today wrap"><a href="#daily"><div><em>每日一卦</em>${stamp}</div>${figure(b.code)}<div><strong>${b.name}</strong><p>${b.gloss[0]}</p></div><span class="more">今日研讀 ${icon('arrow')}</span></a></section>`
 return `<section class="section wrap course">${title('每日一卦')}<p class="hint">${stamp}</p>
 <div class="reading">${comparison(b,z,[line-1],'#read')}
 <h4>${b.name} · 卦辭</h4><blockquote>${b.quote}</blockquote><p>${b.gloss[0]}</p>
 <div class="guide"><em>今日動爻</em><h4>${b.lines[line-1]}</h4><p>${b.gloss[line]}。</p>
 <strong>今日一問</strong><p>${prompts[b.n]}</p>
 <div class="note-actions">${link(b,'本卦詳解')}<button class="more" onclick="editNote('d${values.join('')}',null,'${date} · ${lunar} · 午時　${prompts[b.n]}')">寫入卦記</button></div></div>
 <details class="calculation"><summary>今天的卦是怎麼算的？</summary>
 <p>依<a class="more" href="https://zh.wikisource.org/zh-hant/梅花易數/卷一" target="_blank" rel="noopener">《梅花易數》年月日時起例 ↗</a>取數。本站以農曆正月初一換年，閏月沿用原月數，統一取午時（7），台灣時間午夜更新。這是每日研讀，與個人隨機起卦分開。</p>
 <p>年支自子起 1，依序到亥 12。先天卦數依序為乾、兌、離、震、巽、坎、艮、坤。取餘數時，餘 0 就用除數。</p>
 <p>上卦　年支 ${y} ＋ 月 ${month} ＋ 日 ${day} ＝ ${sum}，除以 8 餘 ${sum%8}，取 ${upper}（${trig[b.code>>3][0]}）。<br>
 下卦　${sum} ＋ 午時 7 ＝ ${total}，除以 8 餘 ${total%8}，取 ${lower}（${trig[b.code&7][0]}）。<br>
 動爻　${total} 除以 6 餘 ${total%6}，由下往上第 ${line} 爻動。</p>
 <p>固定加 7 再除以 8，所以下卦總在上卦的前一位，乾之前為坤。這個約定只會產生八種本卦，動爻另算。</p></details>
 <h4>今日一題</h4><div id="exercise"></div></div></section>`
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
 <div class="between"><a class="more" href="#learn">← 易經學堂</a><em>完成 ${lessons.filter((_,i)=>Number.isInteger(records[i+1])).length} ／ 8 章</em></div>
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
   <a href="#learn/${ch}">回本章</a>${ch<8?`<a href="#learn/${ch+1}">學習下一章 →</a>`:'<a href="#quiz">查看成績 →</a>'}</div></div>`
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
 main.innerHTML=dailyView(true)
 if(!$('#exercise'))return
 const {b,line,z,day}=dailyData()
 const j=line-1
 const topics=[
 [2,question('本卦的下卦是什麼？',trig[b.code&7][0],trig.map(x=>x[0]),'讀下方三爻，對照八卦取象歌。',figure(b.code))],
 [3,question(`${b.name}的${b.lines[j].slice(0,2)}變動後，得到哪一卦？`,z.name,order.map(i=>find(b.code^(1<<i)).name),'只反轉動爻的陰陽，其他五爻保持不變。',figure(b.code))],
 [6,question('今天本卦的互卦是什麼？',find(relations(b.code)[0][1]).name,book.map(x=>x.name),'從本卦取二三四爻為下卦，三四五爻為上卦。',figure(b.code))],
 [7,question(`本卦的${b.lines[j].slice(0,2)}是否當位？`,(b.code>>j&1)===j%2?'失位':'當位',['當位','失位'],'奇數爻位屬陽，偶數爻位屬陰。陰陽相符即當位。',figure(b.code))]
 ]
 const [ch,q]=topics[day%topics.length]
 runQuiz([q],ch,false,true)
}
