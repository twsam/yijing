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
 const lunar=`${'甲乙丙丁戊己庚辛壬癸'[(year-4)%10]}${branches[y-1]}年${parts.month.includes('bis')?'閏':''}${month}月${day}日 · ${branches[hour-1]}時`
 return plumResult({date,time,lunar,y,month,day,hour,sum,total},sum,total,total,'u',0)
}
function castStamp(id){
 const s=id.slice(8,20)
 return s?s.slice(0,4)+'-'+s.slice(4,6)+'-'+s.slice(6,8)+(s.length===12?' '+s.slice(8,10)+':'+s.slice(10):''):''
}
const plumModes={
 u:['年月日時','年支＋農曆月＋日取上卦，再加時支取下卦與動爻。',0],
 d:['雙數起卦','第一數取上卦，第二數取下卦，兩數相加再加起卦時支取動爻。',2],
 t:['三數起卦','依序取上卦、下卦和動爻，時支不參與計算。',3],
 w:['文字起卦','只計漢字，至少兩字。前半取上卦，後半取下卦，奇數多一字歸後半。總字數加時支取動爻。',0],
 a:['時間加數','年支＋農曆月＋日取上卦，再加時支和所報數字取下卦與動爻。',1]
}
const birthKey='yijing.birthHour'
function birthHour(){
 try{
  const h=Number(localStorage.getItem(birthKey))
  return Number.isInteger(h)&&h>=1&&h<=12?h:0
 }catch{return 0}
}
function birthLabel(h){
 const pad=n=>String(n%24).padStart(2,'0')
 return branches[h-1]+'時（'+pad(h*2+21)+':00–'+pad(h*2+22)+':59）'
}
function birthSettings(){
 return `<h4 id="birth-title">出生時辰 · 選填</h4>
 <p>依出生地當時的鐘點選擇。只記時辰，不需出生日期。每次梅花起卦可自行勾選是否使用。</p>
 <label for="birth-hour">出生時辰</label><select id="birth-hour" autocomplete="off"><option value="">未設定</option>${Array.from(branches,(_,i)=>`<option value="${i+1}">${birthLabel(i+1)}</option>`).join('')}</select>
 <div class="birth-actions"><button class="btn" id="birth-save">儲存時辰</button><button class="more" id="birth-clear">刪除時辰</button><span role="status" id="birth-state"></span></div>
 <a class="more" href="#cast/plum">前往梅花易數 →</a>
 <details class="calculation" open><summary>我的資料存在哪裡？</summary>
 <p>易境將時辰、卦記、收藏、成績和偏好存於這台裝置的目前瀏覽器或 App，沒有帳號同步，也不會自動上傳這些內容。共用裝置的其他使用者可能看得到。清除網站資料可能讓記錄消失。</p>
 <p>網址和卦記可含起卦時間、取法、是否加時辰及卦象，不含設定的出生時辰、原文或報數。分享結果仍可能讓人從公式推算部分資訊。匯出卦記、分享或貼給 AI 前請核對自己填寫的內容。</p></details>`
}
function bindBirth(){
 const field=$('#birth-hour')
 if(field.dataset.ready)return
 field.dataset.ready='yes'
 field.value=birthHour()||''
 function save(clear){
  const status=$('#birth-state')
  if(!clear&&!field.value){status.textContent='請先選擇時辰。';return}
  try{
   if(clear){localStorage.removeItem(birthKey);field.value=''}
   else localStorage.setItem(birthKey,field.value)
   status.textContent=clear?'已刪除':'已儲存在此裝置'
  }catch{status.textContent='無法存取，請檢查瀏覽器設定。'}
 }
 $('#birth-save').onclick=()=>save(false)
 $('#birth-clear').onclick=()=>save(true)
}
const plumNumbers=[7,3,5,1,6,2,4,0]
function plumResult(d,up,down,motion,kind,birth){
 const upper=up%8||8,lower=down%8||8,line=(motion+birth)%6||6
 const b=find(plumNumbers[upper-1]*8+plumNumbers[lower-1])
 const values=Array.from({length:6},(_,i)=>b.code>>i&1?(i===line-1?9:7):(i===line-1?6:8))
 const suffix=kind==='u'&&!birth?'':kind+(birth?'h':'')
 return {...d,upper,lower,line,b,values,kind,personal:!!birth,id:'p'+values.join('')+'-'+d.date.replaceAll('-','')+d.time.replace(':','')+suffix}
}
function plumSnapshot(id){
 const [date,time]=castStamp(id).split(' ')
 const d=plumData(date,time)
 if(!d)return null
 if(id.length===20)return d.id===id?d:null
 const kind=id[20],personal=id.endsWith('h')
 const values=Array.from(id.slice(1,7),Number)
 if(values.filter(v=>v===6||v===9).length!==1)return null
 const code=values.reduce((a,v,i)=>a|((v%2)<<i),0)
 const upper=plumNumbers.indexOf(code>>3)+1,lower=plumNumbers.indexOf(code&7)+1
 if((kind==='a'||kind==='u')&&upper!==d.upper)return null
 if(kind==='u'&&lower!==d.lower)return null
 return {...d,id,kind,personal,values,upper,lower,line:values.findIndex(v=>v===6||v===9)+1,b:find(code)}
}
function plumRule(d){
 return plumModes[d.kind][1]+(d.personal?'動爻另加出生時支數後除以六，屬本站延伸取法。':'')
}
function plumInfo(id){
 const d=plumSnapshot(id)
 if(!d)return '<p class="hint">無法核對此日期或卦象，以下保留已記錄的六爻。</p>'
 const {lunar,date,time,upper,lower,line,kind,personal}=d
 return `<details class="calculation plum-info" open><summary>${plumModes[kind][0]}${personal?' · 加出生時辰':''}　${date} ${time}　${lunar}</summary>
 <p>${plumRule(d)}</p>${kind==='u'?`<p>年支 ${d.y} ＋ 月 ${d.month} ＋ 日 ${d.day} ＝ ${d.sum}，再加${branches[d.hour-1]}時 ${d.hour} ＝ ${d.total}。</p>`:''}
 <p>上卦 ${upper}（${trig[plumNumbers[upper-1]][0]}） · 下卦 ${lower}（${trig[plumNumbers[lower-1]][0]}） · 第 ${line} 爻動</p>
 <small>卦除以八，爻除以六，餘零取除數。${kind!=='u'||personal?'依已記錄的六爻還原，私人輸入不隨結果保存。':''}</small></details>`
}
function randomReport(limit=96){
 return 1+Math.floor(Math.random()*limit)
}
function reportValues(kind,[a,b,c],d){
 if(kind==='d')return [a,b,a+b+d.hour]
 if(kind==='t')return [a,b,c]
 if(kind==='a')return [d.sum,d.total+a,d.total+a]
}
function plumPage(){
 const saved=birthHour()
 main.innerHTML=`<section class="section wrap course">${title('梅花易數')}
 <p class="hint">選擇取法 · 台灣時間（UTC+8）</p>
 <form class="casting plum-form" autocomplete="off">
 <div class="plum-tabs">${Object.entries(plumModes).map(([k,[name]])=>`<button type="button" data-mode="${k}">${name}</button>`).join('')}</div>
 <p id="rule"></p>
 <div id="report-tools" hidden>
 <div class="between"><strong>手動 1～99</strong><button id="random-report" type="button">${icon('random')}隨機取數</button></div>
 <small>靜心片刻，憑第一直覺輸入數字，不必刻意計算。</small>
 <small>隨機範圍 1～96　<a class="more" href="#learn/14">為什麼？ →</a></small>
 </div>
 <div id="numbers"></div><small id="report-error" role="status"></small>
 <div class="between"><strong>起卦時間</strong><button type="button" class="more">使用現在時間</button></div>
 <div class="date-fields"><label>國曆日期<input type="date" min="1901-01-01" max="2099-12-31" required></label>
 <label>時間<input type="time" required></label></div>
 <output aria-live="polite"></output>
 <div class="personal-hour">${saved?'<label><input type="checkbox" id="use-birth"> 加入出生時辰</label>':'<a class="more" href="#me">設定出生時辰 →</a>'}
 <small>選填 · 本站延伸取法，只在取動爻前加上出生時支數。預設關閉。</small></div>
 <small id="formula" aria-live="polite"></small>
 <button class="btn">依此起卦</button>
 <a class="again" href="#cast">返回起卦方式</a></form>
 <p class="hint"><a class="more" href="#learn/13">學堂 · 五種取法與算例 →</a>　<a class="more" href="#learn/9">如何分體用？ →</a></p></section>`
 const form=$('.plum-form'),date=$('[type=date]'),time=$('[type=time]')
 let kind='u'
 function sync(){
  const d=date.validity.valid&&time.validity.valid&&plumData(date.value,time.value)
  form.querySelector('output').textContent=d?d.lunar:'請檢查日期、時間與瀏覽器農曆支援。'
  const birth=$('#use-birth')?.checked?birthHour():0
  if($('#use-birth')?.checked&&birth!==saved){
   $('#formula').textContent='出生時辰設定已變更，請重新開啟起卦頁或取消勾選。'
   form.querySelector('.btn').disabled=true
   return
  }
  const fields=[...form.querySelectorAll('#numbers input')]
  const nums=fields.map(i=>/^[1-9][0-9]?$/.test(i.value)?Number(i.value):0)
  $('#report-error').textContent=fields.some((i,j)=>i.value&&!nums[j])?'請輸入 1～99 的整數，開頭請勿填 0。':''
  const count=kind==='w'?($('#words').value.match(/\p{Script=Han}/gu)||[]).length:0
  const ok=d&&nums.every(n=>n>0)&&(kind!=='w'||count>=2)
  form.querySelector('.btn').disabled=!ok
  if(!ok){
   $('#formula').textContent=!d?'':kind==='w'?`已計 ${count} 字，請輸入至少兩個漢字。`:'請填完報數欄位，或點「隨機取數」。'
   return
  }
  const [up,down,motion]=kind==='u'?[d.sum,d.total,d.total]:kind==='w'?
   [Math.floor(count/2),Math.ceil(count/2),count+d.hour]:reportValues(kind,nums,d)
  $('#formula').textContent=(kind==='w'?`共 ${count} 字 · `:'')+`上卦取 ${up}，下卦取 ${down}，動爻取 ${motion}${birth?' ＋ 出生時支數':''}。`
  return plumResult(d,up,down,motion,kind,birth)
 }
 function now(){
  const n=new Date()
  date.value=taipeiDate.format(n)
  time.value=taipeiClock.format(n)
  sync()
 }
 function select(k){
  kind=k
  $('#report-tools').hidden=!plumModes[k][2]
  for(const btn of form.querySelectorAll('[data-mode]'))btn.setAttribute('aria-pressed',btn.dataset.mode===k)
  $('#rule').textContent=(k==='u'?'年月日時起例 · ':'本站練習取法 · ')+plumModes[k][1]
  $('#numbers').innerHTML=k==='w'?'<label>輸入一句話<textarea id="words" spellcheck="false" rows="2" required></textarea></label>':Array.from({length:plumModes[k][2]},(_,i)=>`<label>第${'一二三'[i]}數<input inputmode="numeric" maxlength="2" pattern="[1-9][0-9]?" placeholder="1～99" aria-describedby="report-error" required></label>`).join('')
  sync()
 }
 for(const btn of form.querySelectorAll('[data-mode]'))btn.onclick=()=>select(btn.dataset.mode)
 $('#random-report').onclick=()=>{
  for(const field of form.querySelectorAll('#numbers input'))field.value=String(randomReport())
  sync()
 }
 // Reject oversized pastes before maxlength silently turns 100 into 10.
 $('#numbers').onpaste=e=>{
  const field=e.target
  if(!field.matches('input')||!e.clipboardData)return
  const value=field.value.slice(0,field.selectionStart)+e.clipboardData.getData('text/plain')+field.value.slice(field.selectionEnd)
  if(!/^[1-9][0-9]?$/.test(value)){
   e.preventDefault()
   $('#report-error').textContent='未貼上。請使用 1～99 的整數。'
  }
 }
 form.oninput=sync
 form.querySelector('button.more').onclick=now
 form.onsubmit=e=>{
  e.preventDefault()
  const data=sync()
  if(data)location.hash='cast/'+data.id
 }
 now()
 select('u')
}
