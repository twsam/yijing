const journalKey='yijing.journal.v1'
const fields={question:'問題與背景',thought:'我的解讀',ai:'AI 解讀',outcome:'後續發展與反思'}
const categories=['未分類','工作','感情','家庭','學業','生活','其他']
const validCast=s=>typeof s==='string'&&/^(?:[ycmd][6789]{6}|s[6789]{6}-[0-9]{8}|p[6789]{6}-[0-9]{12}(?:uh|[dtwa]h?)?)$/.test(s)
function readJournal(){
 const list=JSON.parse(localStorage.getItem(journalKey)||'[]')
 if(!Array.isArray(list)||!list.every(validEntry))throw Error('資料格式錯誤')
 return list
}
function validEntry(r){
 return r&&(r.sign===undefined||typeof r.sign==='string')&&typeof r.id==='string'&&/^[a-f0-9-]{36}$/.test(r.id)&&validCast(r.cast)&&categories.includes(r.category)&&Number.isFinite(r.time)&&Number.isFinite(new Date(r.time).getTime())&&Object.keys(fields).every(k=>typeof r[k]==='string')
}
function updateJournal(fn){
 try{
  const list=fn(readJournal())
  localStorage.setItem(journalKey,JSON.stringify(list))
  return true
 }catch{alert('無法儲存。請檢查瀏覽器的儲存權限、可用空間與資料格式。原有卦記未變更。');return false}
}
function castNames(s){
 const values=Array.from(s.slice(1,7),Number)
 const toBook=test=>find(values.reduce((a,x,j)=>a+(test(x)?1<<j:0),0))
 const b=toBook(x=>x%2),z=toBook(x=>x===6||x===7)
 return b.name+(b===z?' · 六爻皆靜':' → '+z.name)
}
function editNote(castId,id,question=''){
 if(!validCast(castId))return
 let entry
 try{entry=readJournal().find(r=>r.id===id)}catch{alert('無法讀取本機卦記，請檢查瀏覽器儲存設定。');return}
 const dialog=document.createElement('dialog')
 const labels=castId[0]==='p'?{...fields,sign:'外應記錄與取象'}:fields
 dialog.className='note-dialog'
 dialog.innerHTML=`<form><div class="between"><h4>${entry?'編輯':'儲存'}卦記</h4><button type="button" class="cancel">取消 ×</button></div>
 <p>${castNames(castId)}　·　${castId.slice(1,7)}　${castStamp(castId)}</p>
 <label>分類<select name="category">${categories.map(c=>`<option>${c}</option>`).join('')}</select></label>
 ${Object.entries(labels).map(([k,label])=>`<label>${label}<textarea name="${k}" rows="${k==='question'?2:3}" placeholder="選填"></textarea></label>`).join('')}
 <small>只存於這個瀏覽器。分享網址不含筆記。只有外應可在「複製給 AI」中自行勾選。</small>
 <button type="submit" class="btn">儲存卦記</button></form>`
 document.body.append(dialog)
 const form=dialog.querySelector('form')
 dialog.onclose=()=>dialog.remove()
 dialog.querySelector('.cancel').onclick=()=>dialog.close()
 form.elements.question.value=question
 if(entry)for(const el of form.elements)if(el.name)el.value=entry[el.name]??''
 if(!entry&&form.elements.sign)form.elements.sign.value=signDrafts.get(castId)?.entry||''
 form.onsubmit=e=>{
  e.preventDefault()
  const row={id:entry?.id||crypto.randomUUID(),cast:castId,time:entry?.time||Date.now(),...Object.fromEntries(new FormData(form))}
  if(updateJournal(list=>[row,...list.filter(r=>r.id!==row.id)])){
   signDrafts.delete(castId)
   dialog.close()
   if(location.hash==='#journal')journal()
   else location.hash='journal'
  }
 }
 dialog.showModal()
}
function journal(){
 main.innerHTML=`<section class="section wrap">${title('我的卦記')}<div class="reading">
 <p class="hint">卦記只保存在這個瀏覽器。清除網站資料或換裝置前，記得先匯出備份。</p>
 <div class="note-actions"><a class="btn" href="#cast">靜心起卦</a><a href="#cast/manual">手動輸入</a><button id="backup">匯出 JSON</button><button id="restore">匯入備份</button><input hidden type="file" accept=".json,application/json" id="fileNotes"></div>
 <div id="entries"></div></div></section>`
 const entries=$('#entries')
 let list
 try{list=readJournal()}catch{entries.textContent='無法讀取本機卦記，請檢查瀏覽器的儲存設定。';return}
 $('#backup').disabled=!list.length
 $('#backup').onclick=()=>{
  const a=document.createElement('a')
  a.download='易境卦記-'+new Date().toISOString().slice(0,10)+'.json'
  a.href=URL.createObjectURL(new Blob([JSON.stringify(list,null,2)],{type:'application/json'}))
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
 }
 $('#restore').onclick=()=>$('#fileNotes').click()
 $('#fileNotes').onchange=async e=>{
  const file=e.target.files[0]
  if(!file)return
  e.target.value=''
  let data
  try{
   data=JSON.parse(await file.text())
   if(!Array.isArray(data)||!data.every(validEntry))throw Error()
  }catch{alert('無法辨識這份卦記備份，原有資料未變更。');return}
  let added=0
  if(updateJournal(current=>{
   const ids=new Set(current.map(r=>r.id))
   for(const r of data)if(!ids.has(r.id)){current.push(r);ids.add(r.id);added++}
   return current
  })){
   if(location.hash==='#journal')journal()
   alert(`新增 ${added} 筆，略過 ${data.length-added} 筆重複紀錄。`)
  }
 }
 if(!list.length)entries.innerHTML='<p class="empty">還沒有卦記。起卦後點「儲存卦記」，即可在這裡回顧。</p>'
 for(const r of list.sort((a,b)=>b.time-a.time)){
  const card=document.createElement('section')
  card.className='guide entry'
  card.innerHTML=`<small>${new Date(r.time).toLocaleString('zh-TW')} · ${r.category} · ${r.cast[0]==='p'?plumModes[r.cast[20]||'u'][0]+(r.cast.endsWith('h')?' · 加時辰':''):methods[r.cast[0]]} ${castStamp(r.cast)}</small>
  <h4>${castNames(r.cast)}</h4><p class="question"></p>
  <div class="note-actions"><a class="more" href="#cast/${r.cast}">查看卦象 →</a><button>編輯筆記</button><button>刪除</button></div>`
  card.querySelector('.question').textContent=r.question||'未填問題'
  for(const k of ['thought','ai','outcome','sign'])if(r[k]){
   const part=document.createElement('details')
   part.innerHTML=`<summary>${fields[k]||"外應記錄與取象"}</summary><p></p>`
   part.querySelector('p').textContent=r[k]
   card.insertBefore(part,card.lastElementChild)
  }
  const [edit,remove]=card.querySelectorAll('button')
  edit.onclick=()=>editNote(r.cast,r.id)
  remove.onclick=()=>{
   if(confirm('確定刪除這筆卦記與所有筆記？')&&updateJournal(rows=>rows.filter(x=>x.id!==r.id)))journal()
  }
  entries.append(card)
 }
}
function manual(){
 main.innerHTML=`<section class="section wrap">${title('手動輸入')}<p class="hint">依擲錢順序，由初爻到上爻逐列選擇，或貼上六個數字。</p>
 <form class="casting manual"><label>快速輸入<input required inputmode="numeric" autocomplete="off" placeholder="例如 899778" aria-label="六爻數字"></label>
 ${[0,1,2,3,4,5].map(j=>`<div class="samples"><span>${'初二三四五上'[j]}爻</span>${['老陰','少陽','少陰','老陽'].map((v,k)=>`<button type="button" aria-pressed="false">${k+6}<br>${v}</button>`).join('')}</div>`).join('')}
 <button class="btn">開始解卦</button><a class="again" href="#cast">回到隨機起卦</a></form></section>`
 const input=$('.manual input'),buttons=[...document.querySelectorAll('.manual .samples button')]
 let digits=''
 function sync(){
  input.setCustomValidity('')
  digits=input.value.normalize('NFKC').replace(/[\s、,，]/g,'')
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',digits[i>>2]===String(i%4+6)))
 }
 buttons.forEach((b,i)=>b.onclick=()=>{
  const values=Array.from(digits.padEnd(6,'_').slice(0,6))
  values[i>>2]=i%4+6
  input.value=values.join('')
  sync()
 })
 input.oninput=sync
 $('.manual').onsubmit=e=>{
  e.preventDefault()
  sync()
  if(!/^[6789]{6}$/.test(digits)){input.setCustomValidity('請輸入六個數字，每一爻只能是 6、7、8 或 9。');input.reportValidity();return}
  location.hash='cast/m'+digits
 }
}

