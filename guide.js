const rules=[
 ['讀本卦卦辭','六爻都不變，先從整體卦意理解目前的處境。'],
 ['讀本卦的動爻','只有一個位置發生變化，讀本卦中這一爻的爻辭。'],
 ['讀本卦兩個動爻，以上方為主','從下往上數，位置較高的動爻是主爻。先讀它，再用較低的動爻補充。'],
 ['對讀本卦與變卦的卦辭','本卦稱為「貞」，變卦稱為「悔」。入門時先比較兩卦描述的處境，看看重點如何轉移。'],
 ['讀變卦兩個靜爻，以下方為主','找出沒有變色的兩條爻，到右側變卦讀它們的爻辭。先看位置較低的一爻，再看較高的一爻。'],
 ['讀變卦唯一的靜爻','五爻都在變。找到唯一沒有變動的位置，讀變卦中該位置的爻辭。'],
 ['讀變卦卦辭，乾坤有例外','六爻全變，通常讀變卦的卦辭。本卦為乾時改讀「用九」，本卦為坤時改讀「用六」。']
]
function priorities(moving){
 if(moving.length===1||moving.length===2)return [...moving].sort((a,b)=>b-a)
 if(moving.length===4||moving.length===5)return order.filter(j=>!moving.includes(j)).reverse()
 return []
}
function markedFigure(b,moving,isNext){
 const marks=(moving.length>3)===isNext?priorities(moving):[]
 return `<span class="figure">${order.map(j=>{
  const rank=marks.indexOf(j)
  const mark=rank<0?'':`<span class="priority" aria-label="${rank?'輔助':'主要'}參考">${rank?'◇':'◆'}</span>`
  return `<span class="stroke">${bar(b.code>>j&1,moving.includes(j))}${mark}</span>`
 }).join('')}</span>`
}
function guide(origin,next,moving){
 const count=moving.length
 const references=priorities(moving)
 const item=(role,b,text,note)=>`<div class="citation"><small>${role}　·　${b.name}</small><div>${text}</div><p>${note}</p></div>`
 const quote=(role,b)=>item(role,b,b.quote,b.gloss[0])
 let heading=rules[count][0],content
 if(references.length){
  const source=count<3?origin:next
  content=references.map((j,i)=>item((i?'◇ 輔助':'◆ 主要')+'參考 · '+(count<3?'本卦':'變卦'),source,source.lines[j],source.gloss[j+1]+'。')).join('')
 }else if(count===0)content=quote('本卦',origin)
 else if(count===3)content=quote('本卦卦辭 · 貞',origin)+quote('變卦卦辭 · 悔',next)
 else if(origin.n<=2){
  const yang=origin.n===1
  heading=yang?'乾卦六爻皆變，讀用九':'坤卦六爻皆變，讀用六'
  content=yang?item('本卦',origin,'用九：見群龍無首，吉。','群龍各展所長，沒有誰爭做首領。'):item('本卦',origin,'用六：利永貞。','長久守持柔順正固的品德。')
 }else content=quote('變卦卦辭',next)
 const showReference=references.length>0||(count===6&&origin.n<=2)
 return `<section class="guide"><h4>解卦指引<small>${count?count+' 爻動':'六爻皆靜'}</small></h4>
 <strong>${heading}</strong>${content}
 ${showReference?quote('變卦參考卦辭',next):''}
 <details><summary>為什麼這樣解卦？</summary><p>${rules[count][1]}</p>
 <p>這是依朱熹《易學啟蒙》整理的入門讀法，供學習與反思。不同流派取法有別。</p>
 <a class="more" href="https://zh.wikisource.org/wiki/易學啟蒙通釋_(四庫全書本)/卷下" target="_blank" rel="noopener">對照《易學啟蒙通釋》卷下 ↗</a></details></section>`
}
function lesson(){
 return `<h4>五　如何解卦 · 動爻與變占法</h4>
 <p>先由下往上數出老陰（6）和老陽（9），它們就是動爻。把動爻的陰陽反轉，就得到變卦。以下用朱熹《易學啟蒙》的取法，練習判斷該讀哪一段經文。</p>
 <p>選擇動爻數試看範例。硃紅色表示發生變化的位置，金色 ◆ 是主要參考爻，◇ 是輔助參考爻。讀整卦時不標菱形。</p>
 <div class="samples">${rules.map((_,i)=>`<button aria-pressed="${i===2}" onclick="showLesson(${i})">${i} 動</button>`).join('')}</div>
 <div id="sample" aria-live="polite">${example(2)}</div>`
}
function example(i){
 const values=Array.from(['877778','897778','899778','899978','699978','699998','699996','999999','666666'][i],Number)
 const moving=order.filter(j=>[6,9].includes(values[j]))
 const code=values.reduce((a,v,j)=>a|((v%2)<<j),0)
 const origin=find(code),next=find(moving.reduce((a,j)=>a^(1<<j),code))
 const choices=i<6?'':`<div class="samples">${['大過','乾','坤'].map((name,k)=>`<button aria-pressed="${k+6===i}" onclick="showLesson(${k+6})">${name}卦</button>`).join('')}</div>`
 return choices+`<p class="hint">範例 · 由下往上　${values.join(' ')}</p>`+(i?comparison(origin,next,moving,'#read'):`<div class="peek">${preview(origin)}</div>`)+guide(origin,next,moving)
}
function showLesson(i){
 $('#sample').previousElementSibling.querySelectorAll('button').forEach((btn,k)=>btn.setAttribute('aria-pressed',k===Math.min(i,6)))
 $('#sample').innerHTML=example(i)
}
