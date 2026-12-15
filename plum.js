const taipeiClock=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Taipei',hour:'2-digit',minute:'2-digit',hourCycle:'h23'})
const branches='子丑寅卯辰巳午未申酉戌亥'
function plumData(date,time){
 const now=new Date(date+'T12:00:00+08:00')
 if(!Number.isFinite(+now)||taipeiDate.format(now)!==date||!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time))return null
 const parts=Object.fromEntries(lunarDate.formatToParts(now).map(p=>[p.type,p.value]))
 const year=Number(parts.relatedYear),month=parseInt(parts.month,10),day=Number(parts.day)
 if(lunarDate.resolvedOptions().calendar!=='chinese'||!year||!month||!day)return null
 const hour=Math.floor((Number(time.slice(0,2))+1)/2)%12+1
 const y=(year-4)%12+1,sum=y+month+day,total=sum+hour
 const numbers=[7,3,5,1,6,2,4,0]
 const upper=sum%8||8,lower=total%8||8,line=total%6||6
 const b=find(numbers[upper-1]*8+numbers[lower-1])
 const values=Array.from({length:6},(_,i)=>b.code>>i&1?(i===line-1?9:7):(i===line-1?6:8))
 const lunar=`${'甲乙丙丁戊己庚辛壬癸'[(year-4)%10]}${branches[y-1]}年${parts.month.includes('bis')?'閏':''}${month}月${day}日 · ${branches[hour-1]}時`
 return {date,time,lunar,y,month,day,hour,sum,total,upper,lower,line,b,values,id:'p'+values.join('')+'-'+date.replaceAll('-','')+time.replace(':','')}
}
function castStamp(id){
 const s=id.slice(8)
 return s?s.slice(0,4)+'-'+s.slice(4,6)+'-'+s.slice(6,8)+(s.length===12?' '+s.slice(8,10)+':'+s.slice(10):''):''
}
function plumInfo(id){
 const [date,time]=castStamp(id).split(' ')
 const d=plumData(date,time)
 if(!d||d.id!==id)return '<p class="hint">無法核對此日期的農曆換算，以下保留已記錄的六爻。</p>'
 const {lunar,y,month,day,sum,total,upper,lower,line,hour,b}=d
 return `<details class="calculation plum-info" open><summary>${date} ${time}　${lunar}</summary>
 <p>上卦　年支 ${y} ＋ 月 ${month} ＋ 日 ${day} ＝ ${sum}。除以 8 餘 ${sum%8}，取 ${upper}（${trig[b.code>>3][0]}）。<br>
 下卦　${sum} ＋ ${branches[hour-1]}時 ${hour} ＝ ${total}。除以 8 餘 ${total%8}，取 ${lower}（${trig[b.code&7][0]}）。<br>
 動爻　${total} 除以 6 餘 ${total%6}，由下往上第 ${line} 爻動。</p>
 <small>餘 0 取除數。六爻數字由卦象及動爻換算。下方依梅花易數分析體用、互卦和變卦。</small></details>`
}
function plumPage(){
 main.innerHTML=`<section class="section wrap course">${title('梅花易數')}
 <p class="hint">年月日時起卦 · 使用台灣時間（UTC+8）</p>
 <form class="casting plum-form">
 <div class="between"><strong>選擇起卦時間</strong><button type="button" class="more">使用現在時間</button></div>
 <div class="date-fields"><label>國曆日期<input type="date" min="1901-01-01" max="2099-12-31" required></label>
 <label>時間<input type="time" required></label></div>
 <output aria-live="polite"></output>
 <button class="btn">${icon('cast')}依此時間起卦</button>
 <a class="again" href="#cast">返回起卦方式</a></form><p class="hint"><a class="more" href="#learn/9">易經學堂 · 如何分體用？ →</a></p>
 <details class="calculation"><summary>如何取數？</summary>
 <p>參照<a class="more" href="https://zh.wikisource.org/zh-hant/梅花易數/卷一" target="_blank" rel="noopener">《梅花易數》年月日時起例 ↗</a>。年支和時支都從子 1 起，依序至亥 12。本站用農曆正月初一換年，閏月沿用原月數。子時為 23:00 至 00:59，日期於 00:00 切換。</p>
 <p>年支、農曆月、日相加，除以 8 取上卦。再加時支數，除以 8 取下卦，除以 6 取動爻。餘 0 取除數，先天卦數依序為乾、兌、離、震、巽、坎、艮、坤。</p></details></section>`
 const form=$('.plum-form'),[date,time]=form.querySelectorAll('input')
 function sync(){
  const data=date.validity.valid&&time.validity.valid&&plumData(date.value,time.value)
  form.querySelector('output').textContent=data?data.lunar:'請檢查日期、時間與瀏覽器農曆支援。'
  form.querySelector('.btn').disabled=!data
  return data
 }
 function now(){
  const n=new Date()
  date.value=taipeiDate.format(n)
  time.value=taipeiClock.format(n)
  sync()
 }
 form.oninput=sync
 form.querySelector('.more').onclick=now
 form.onsubmit=e=>{
  e.preventDefault()
  const data=sync()
  if(data)location.hash='cast/'+data.id
 }
 now()
}
