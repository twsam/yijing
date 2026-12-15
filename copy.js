function plumCopyText(d,selected,question,observation){
 const {r,b,line,date,time,month,lunar,values}=d
 const lines=['請用繁體中文解讀這次梅花易數起卦，沿用以下資料，不必重新起卦。']
 if(question.trim())lines.push('【求問事項】',question.trim())
 const tasks=[]
 if(selected.basic){
  lines.push('','【起卦資料】',plumModes[d.kind][0]+(d.kind==='u'?'':'（本站練習取法）')+' · '+plumRule(d),'請以所列卦象為準，不推算私人輸入。',`台灣時間　${date} ${time}（UTC+8）`,`農曆　${lunar}　${dayPillar(date).name}日`,
   '由初爻至上爻　'+values.join(' ')+'（依動爻換算）',
   `本卦　第 ${b.n} 卦　${b.name}`,b.quote,'動爻　'+b.lines[line-1],
   `互卦　第 ${r.inner.n} 卦　${r.inner.name}`+(r.special?'（由變卦取互）':''),
   `變卦　第 ${r.next.n} 卦　${r.next.name}`,r.next.quote)
  tasks.push('說明本卦處境、動爻含義及互卦到變卦的脈絡，區分經文和推論。')
 }
 if(selected.roles){
  lines.push('','【體用五行分析】',r.split,...r.stages.map(([label,t,rel])=>`${label}　${triLabel(t)}　${rel.rule}，${rel.name}`))
  tasks.push('以原體卦為主，對照用卦、上下互和變後用卦的生剋方向。')
 }
 if(selected.season){
  lines.push('','【時令旺衰】',`農曆 ${month} 月，${monthQi[month-1]}當令。以月數簡化，閏月沿用原月，不按節氣換月。`,
   ...[['體卦',r.body],...r.stages].map(([label,t])=>`${label}　${triLabel(t)}　${strength(month,elements[t])}`))
  tasks.push('比較各卦受時令支持或制約的程度，說明簡化取法的限制。')
 }
 if(selected.sign&&observation.trim()){
  lines.push('','【外應與個人觀察】',observation.trim())
  tasks.push('只用提供的外應作輔助參照，區分實際觀察與聯想。')
 }
 if(selected.dates){
  lines.push('','【應期參考日期】',`起卦日 ${date}（${dayPillar(date).name}日），以下按次日起十二天的日支五行整理。`,
   ...timingLabels.map((label,k)=>{
    const el=timingTarget(r.body,r.changed,k)
    const dates=datesFor(date,el).map(x=>`${x.date}（${x.name}日）`)
    return `${label} · ${el}　${dates.join('、')}`
   }))
  tasks.push('說明各組日期的取法及適合觀察的進展。十二天只用來展示一輪地支，不能視為期限。')
 }
 if(!tasks.length)return ''
 lines.push('','【解讀要求】',...tasks,'只依提供的資料解讀，不補造未提供的資訊。請提出可行的行動與注意事項，未提供問題時請做一般導讀，避免斷言必然結果。')
 return lines.join('\n')
}

function choosePlumCopy(trigger,d){
 const sources=[]
 const current=signDrafts.get(d.id)
 if(current)sources.push({label:'本次填寫的外應',entry:current.entry})
 try{
  for(const note of readJournal()){
   if(note.cast===d.id&&note.sign?.trim()&&!sources.some(x=>x.entry===note.sign)){
    sources.push({label:'卦記 · '+new Date(note.time).toLocaleString('zh-TW'),entry:note.sign})
   }
  }
 }catch{} // Browser storage may be disabled. A live observation still works.
 const modal=document.createElement('dialog')
 modal.className='copy-settings'
 modal.setAttribute('aria-labelledby','copy-title')
 const choices=[['basic','取法、基本卦象及經文'],['roles','體用五行分析'],['season','時令旺衰'],['dates','應期參考日期'],['sign','外應與個人觀察']]
 modal.innerHTML=`<form autocomplete="off">
 <div class="between"><h4 id="copy-title">複製給 AI</h4><button type="button" class="cancel">取消 ×</button></div>
 <p>${d.b.name} → ${d.r.next.name}　·　${d.date}</p>
 <fieldset><legend>選擇複製內容</legend>${choices.map(([name,label])=>`<label><input type="checkbox" name="${name}" ${name==='sign'?(sources.length?'':'disabled'):'checked'}>${label}</label>`).join('')}</fieldset>
 <small>${sources.length?'外應預設不複製，勾選後可核對觀察內容。':'此卦尚無外應。可先在結果頁的「外應」填寫。'}</small>
 <div class="sign-selection" hidden><select aria-label="外應來源"></select><div></div></div>
 <label class="ask">求問事項（選填）<textarea rows="2" placeholder="想深入了解什麼？"></textarea></label>
 <details><summary>預覽複製內容</summary><textarea readonly rows="9" aria-label="完整複製內容"></textarea></details>
 <small>只寫入剪貼簿。省略原始報數、原句及實際出生時辰，請自行核對求問與外應。</small>
 <div class="copy-actions"><span role="status"></span><button class="btn" type="submit">確認複製</button></div>
 </form>`
 main.append(modal)
 const form=modal.querySelector('form'),box=form.querySelector('.sign-selection')
 const select=box.querySelector('select'),preview=form.querySelector('[readonly]'),submit=form.querySelector('.btn')
 sources.forEach((s,i)=>select.add(new Option(s.label,String(i))))
 select.hidden=sources.length<2
 function sync(){
  const selected=Object.fromEntries(choices.map(([k])=>[k,form.elements[k].checked]))
  const observation=selected.sign?sources[select.selectedIndex]?.entry||'':''
  box.hidden=!observation
  box.querySelector('div').textContent=observation
  preview.value=plumCopyText(d,selected,form.querySelector('.ask textarea').value,observation)
  submit.disabled=!preview.value
  form.querySelector('[role=status]').textContent=preview.value?'':'請至少選一項'
 }
 form.oninput=sync
 form.onchange=sync
 form.querySelector('.cancel').onclick=()=>modal.close()
 modal.onclose=()=>modal.remove()
 form.onsubmit=e=>{
  e.preventDefault()
  sync()
  if(submit.disabled)return
  const text=preview.value
  modal.close()
  copyReading(trigger,text)
 }
 sync()
 modal.showModal()
}
