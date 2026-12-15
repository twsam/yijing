// Month-based classroom convention, not a solar-term ephemeris.
const monthQi='木木土火火土金金土水水土'
const strengthNames={旺:'當令',相:'得令氣所生',休:'生出當令之氣',囚:'剋當令之氣',死:'受當令之氣所剋'}
function strength(month,element){
 const qi=monthQi[month-1]
 return '旺相死囚休'[(cycle.indexOf(element)-cycle.indexOf(qi)+5)%5]
}
function seasonal(month,reading){
 const qi=monthQi[month-1],body=reading.body
 const items=[['體',body],...reading.stages.map(([name,t])=>[name,t])]
 const [a,b]=items.map(([,t])=>strength(month,elements[t]))
 return `<p>農曆 ${month} 月，${branches[(month+1)%12]}月取${qi}當令。體卦${triLabel(body)}為「${a}」，用卦${triLabel(reading.use)}為「${b}」。</p>
 <div class="ranks">${items.map(([name,t])=>{
  const state=strength(month,elements[t])
  return `<div><small>${name}</small><strong>${triLabel(t)}</strong><b>${state}</b><span>${strengthNames[state]}</span></div>`
 }).join('')}</div>
 <p>本卦為${reading.stages[0][2].name}。${['旺','相'].includes(a)?'體得時令支持，可以先盤點手上能用的條件。':'體未居旺相，可先找出需要補足的條件。'}${['旺','相'].includes(b)?'用卦得勢，外在因素值得優先留意。':'用卦未居旺相，外在作用能否持續，還要看實際情況。'}</p>
 <small>按農曆月數簡化，閏月沿用原月，不按節氣交接時刻換月。「死」是受剋的術語，與生死無關。</small>`
}
const signs=['大地、田野','雷聲、震動','流水、雨水','湖澤、言語','山石、阻隔','火光、照明','風、樹木','天空、金屬']
const signDrafts=new Map()
function signPanel(body,id){
 return `<label>當時實際觀察到什麼？（選填）<textarea id="event-note" rows="2" maxlength="2000" placeholder="例如：討論合作時，窗外突然下雨。"></textarea></label>
 <label>你認為較接近哪個卦象？<select id="event-choice"><option value="">未取象，僅記錄</option>${signs.map((desc,i)=>`<option value="${i}">${trig[i][0]} · ${desc}</option>`).join('')}</select></label>
 <div id="event-reading" aria-live="polite"></div>
 ${id?'<button type="button" class="more" id="save-event">連同外應儲存卦記</button><p>按下儲存並在卦記中確認後才會保留。網址和「複製給 AI」不含外應。</p>':'<small>教學試填，不會保存。</small>'}`
}
function bindSigns(body,id=''){
 const note=$('#event-note'),select=$('#event-choice')
 if(!note)return
 const draft=signDrafts.get(id)
 note.value=draft?.text||''
 select.value=draft?.choice??''
 function update(){
  const observed=note.value.trim()
  select.disabled=!observed
  if(!observed)select.value=''
  let message='未記錄外應，只依卦象研讀。'
  if(observed){
   message='先保留當時的見聞，不必勉強取象。'
   if(select.value!==''){
    const t=Number(select.value),relation=elementLink(body,t,'外應')
    message=`以${triLabel(t)}作外應，對照體卦${triLabel(body)}。${relation.rule}，${relation.name}。${relation.meaning}想想這項觀察和問題是否真的相關。`
   }
  }
  $('#event-reading').textContent=message
  if(id){
   if(observed)signDrafts.set(id,{text:note.value,choice:select.value,entry:observed+'\n'+message})
   else signDrafts.delete(id)
   $('#save-event').disabled=!observed
  }
 }
 note.oninput=select.onchange=update
 if(id)$('#save-event').onclick=()=>editNote(id)
 update()
}
const dayElements='水土木木土火火土金金土水'
const timingLabels=['體同氣','生體','剋體','變用同氣']
function timingTarget(body,changed,k){
 const i=cycle.indexOf(elements[body])
 return [elements[body],cycle[(i+4)%5],cycle[(i+3)%5],elements[changed]][k]
}
function dayPillar(date,offset=0){
 // 2026-12-16 is a 甲子 day. Count civil dates using UTC arithmetic.
 const ms=Date.parse(date+'T00:00:00Z')+offset*86400000
 const days=(ms-Date.UTC(2026,11,16))/86400000
 const n=((days%60)+60)%60
 return {date:new Date(ms).toISOString().slice(0,10),name:'甲乙丙丁戊己庚辛壬癸'[n%10]+branches[n%12],element:dayElements[n%12]}
}
function datesFor(date,element){
 return Array.from({length:12},(_,i)=>dayPillar(date,i+1)).filter(x=>x.element===element)
}
function timePanel(date,body,changed,k=0){
 const el=timingTarget(body,changed,k)
 return `<p>以 ${date}（${dayPillar(date).name}日）為起點。先選觀察方向，再看次日起十二天內，哪些日子的地支五行相符。</p>
 <div class="samples">${timingLabels.map((label,n)=>`<button type="button" aria-pressed="${n===k}" onclick="this.closest('.timing').innerHTML=timePanel('${date}',${body},${changed},${n})">${label}</button>`).join('')}</div>
 <p>${['與體卦同屬'+el,el+'生'+elements[body]+'，留意外來支持',el+'剋'+elements[body]+'，留意限制','與變後的用卦同屬'+el][k]}。對應地支為${[...branches].filter((_,i)=>dayElements[i]===el).join('、')}。</p>
 <div class="day-list">${datesFor(date,el).map(x=>`<span>${x.date} <b>${x.name}日</b></span>`).join('')}</div>
 <small>這是用地支五行看卦氣的一種練習。十二天只為展示一輪地支，不代表期限，也不表示事情會在這些日子發生。</small>`
}
function furtherData(id){
 if(!id||id[0]!=='p')return null
 const [date,time]=castStamp(id).split(' ')
 const d=plumData(date,time)
 if(!d||d.id!==id)return null
 return {...d,r:plumReading(d.b,d.line-1)}
}
function furtherPanel(d){
 if(!d)return ''
 const {date,month,r,id}=d
 const section=(n,heading,sub,body)=>`<details class="extra-study"><summary>${heading}<span>${sub}</span></summary>${body}<a class="more" href="#learn/${n}">第 ${n} 章 · 查看教學 →</a></details>`
 return `<div class="extension"><h4>梅花進階研讀</h4>
 ${section(10,'時令旺衰',`${monthQi[month-1]}當令 · 體${strength(month,elements[r.body])}、用${strength(month,elements[r.use])}`,seasonal(month,r))}
 ${section(11,'外應','記錄當時的見聞',signPanel(r.body,id))}
 ${section(12,'應期','對照干支日',`<div class="timing">${timePanel(date,r.body,r.changed)}</div>`)}</div>`
}
function furtherPrompt(d){
 if(!d)return ''
 const {r,month,date}=d
 return `\n【時令與應期練習】農曆 ${month} 月，按月數簡化，${monthQi[month-1]}當令。體${strength(month,elements[r.body])}，用${strength(month,elements[r.use])}。起卦日為${dayPillar(date).name}日。請說明卦氣取時的思路與限制，勿指定必然應驗日期。沒有提供外應，請勿推測當時的見聞。`
}
function furtherLesson(n){
 const ref=`<p><a class="more" href="https://zh.wikisource.org/zh-hant/梅花易數/卷二" target="_blank" rel="noopener">對照《梅花易數》卷二 ↗</a></p>`
 const r=plumReading(book[11],1)
 if(n===10)return `<p>生剋看作用方向，旺衰看時令是否支持。譬如土生金，冬天仍然是土生金，但土和金各自所處的時令不同。</p>
 <h4>先找當令的五行</h4><p>以農曆月份練習。正、二月木旺，四、五月火旺，七、八月金旺，十、十一月水旺。三、六、九、十二月取土旺。</p>
 <p>當令者旺，當令者所生為相，生當令者為休，剋當令者為囚，被當令者剋為死。以水旺為例，水生木，木相。金生水，金休。土剋水，土囚。水剋火，火死。</p>
 <h4>同一卦換月份</h4><p>天地否六二動，體乾金、用坤土。切換月份，觀察哪些字變了，哪些關係沒變。</p>
 <label>農曆月份　<select onchange="document.getElementById('season-demo').innerHTML=seasonal(+this.value,plumReading(book[11],1))">${Array.from({length:12},(_,i)=>`<option value="${i+1}" ${i===10?'selected':''}>${i+1} 月</option>`).join('')}</select></label>
 <div id="season-demo" class="guide">${seasonal(11,r)}</div><p>五等旺衰採通行五行分類，參照<a class="more" href="https://zh.wikisource.org/zh-hant/五行精紀" target="_blank" rel="noopener">《五行精紀》</a>。另見<a class="more" href="https://zh.wikisource.org/zh-hant/梅花易數/卷一" target="_blank" rel="noopener">《梅花易數》卷一的卦氣旺、卦氣衰</a>。</p>`
 if(n===11)return `<p>外應是起卦前後自然注意到的聲音、景物、人物或動作。先記發生了什麼，再分清哪些是自己的聯想。</p>
 <h4>先記見聞，再試取象</h4><p>假設正在討論合作時聽見雷聲。可以把雷聯想到震木。若體為乾金，就是金剋木。這只提供一個思考角度，不能因此斷言合作成敗。</p>
 <div class="guide"><strong>試填 · 體卦為乾金</strong>${signPanel(7)}</div>
 <h4>什麼時候該略過？</h4><p>沒留意到特別的事、事後才找理由，或現象與所問無關時，都可以留白。先看體用，再看外應。保存當下的原始描述，日後才容易辨認自己是否只記住符合期待的部分。</p>${ref}`
 return `<p>應期討論的是何時可能看出事情的進展。先把問題說清楚，例如「哪天收到對方回覆」，並記下原本約好的期限，讓事後有具體的事實可以核對。</p>
 <h4>從卦氣找觀察日</h4><p>年月日時起卦屬先得數再成卦的先天取法。這裡採地支五行作示例。寅卯木、巳午火、申酉金、亥子水，辰戌丑未土。只看日支，不用日干，也不把卦數直接當成天數。</p>
 <p>以天地否六二動為例，體乾金，變後用卦坎水。選「體同氣」找申酉，選「生體」找土日，選「剋體」找火日，選「變用同氣」找水日。</p>
 <div class="guide timing">${timePanel('2026-12-15',7,2)}</div><p>先根據問題選一個觀察方向。若事情有明確時程，按現實進度追蹤。長期問題也不能只靠幾個干支日推定結果。</p>${ref}`
}
function advancedQuestions(ch){
 const q=question,states=Object.keys(strengthNames)
 if(ch===10)return [
 q('按本章的月數取法，農曆六月何者當令？','土',[...cycle],'三、六、九、十二月取土旺。'),
 ...[1,2,3,4].map((n)=>{
  const m=choose([1,4,7,10,12]),qi=monthQi[m-1],el=cycle[(cycle.indexOf(qi)+n)%5]
  const key=strength(m,el)
  return q(`${qi}當令時，${el}處於哪個狀態？`,key,states,`${el}在此${strengthNames[key]}，所以為「${key}」。`)
 })]
 if(ch===11)return [
 q('沒有特別的見聞，外應欄怎麼填？','留白',['請 AI 猜測','事後補一個吉兆'],'外應要有當時的實際觀察。'),
 q('哪一句屬於原始觀察？','窗外突然下雨',['事情一定成功','對方不會同意'],'先記現象，再分開寫聯想。'),
 q('聽見雷聲，常取哪一卦？','震',['坎','離','艮'],'震為雷，五行屬木。'),
 q('體為乾金，外應取震木，關係為何？','體剋外應',['外應剋體','比和','外應生體'],'金剋木，主體是金。'),
 q('外應與事情沒有明顯關聯，宜如何處理？','保留記錄，暫不解讀',['強行配卦','當成確定結果'],'外應用於參照，要考量情境。')]
 return [
 q('本章的時間卦應期練習用什麼取日？','日支五行',['星期幾','把卦序當成天數'],'用日支五行找出可對照的日期。'),
 q('體為乾金，體同氣取哪些日支？','申、酉',['亥、子','巳、午','寅、卯'],'申與酉皆屬金。'),
 q('體為木，生體取哪一行？','水',[...cycle],'水生木。'),
 q('體為金，剋體取哪一行？','火',[...cycle],'火剋金。'),
 q('列出十二天代表什麼？','展示一輪地支',['十二天內必定發生','起卦有效期限'],'只是一個觀察範圍。')]
}

