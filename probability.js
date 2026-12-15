function probabilityLesson(){
 return `<p>同樣是隨機報數，為什麼少三個數字反而更平均？先看上卦。每八個數字走完一輪八卦。96 剛好走完 12 輪，若再抽到 97、98、99，就讓乾、兌、離各多了一次機會。</p>
 <div class="prob-lab">
 <div class="between"><strong>起卦模擬器</strong><small>每組 10,000 次</small></div>
 <div class="prob-inputs">
 <label>起卦方式<select id="prob-mode"><option value="t">三數起卦</option><option value="d">雙數起卦</option><option value="a">時間加數</option></select></label>
 <label>觀察項目<select id="prob-view"><option value="upper">上卦</option><option value="lower">下卦</option><option value="line">動爻</option><option value="hex">六十四卦</option><option value="joint">本卦與動爻</option></select></label>
 </div>
 <label id="prob-pick" hidden>選擇本卦<select id="prob-hex">${book.map(b=>`<option value="${b.code}">第 ${b.n} 卦 · ${b.name}</option>`).join('')}</select></label>
 <small id="prob-rule"></small>
 <button class="btn" id="prob-run">${icon('random')}模擬 10,000 次</button>
 <div id="prob-status" role="status"></div>
 <div id="prob-chart"></div>
 <small>兩組各自抽樣，數字可重複。切換觀察項目可查看同一批結果。再次模擬會取代上一批。</small>
 </div>
 <h4>為什麼選 96？</h4>
 <p>八卦和六爻的最小公倍數是 24。96 是 24 的四倍，每個卦數各分到 12 個數字，每個爻位各分到 16 個。手動仍可報 1～99，模擬器的 1～99 組假設每個數字被抽中的機會相同，實際直覺報數未必如此。</p>
 <p>試著選「三數起卦」和「動爻」。第三數抽到 1～99 時，初、二、三爻各有 17 個數字，其他各 16 個。改抽 1～96 後每爻機率都是六分之一。模擬次數有限，實測仍會上下波動。</p>
 <h4>各自平均，一起看也平均嗎？</h4>
 <p>以下固定卯時，隨機範圍取 1～96，不加入出生時辰。選「本卦與動爻」和乾為天，切換三種取法試試看。</p>
 <p><strong>三數起卦</strong>　分別抽取上卦、下卦和動爻，彼此獨立。64 卦各有六種動爻，384 種組合各占 1／384。</p>
 <p><strong>雙數起卦</strong>　本卦各占 1／64，動爻各占 1／6。但上乾下乾的兩個報數都是奇數，加卯時 4 一定是偶數，只能二、四、上爻動。固定時辰時，每卦只有三個可能的動爻，共 192 種組合。</p>
 <p><strong>時間加數</strong>　固定日期後上卦固定。下卦和動爻取自同一個總數，每隔 24 便重複一次，只有 24 種組合。即使改用 1～96，也無法在同一天抽到所有本卦。</p>
 <a class="more" href="#cast/plum">回梅花易數試試 →</a>`
}

// Index by six-bit hexagram code and zero-based moving line.
function probabilitySample(kind,limit,trials=0){
 const counts=new Uint32Array(384)
 const record=(a,b,c)=>{
  const [up,down,line]=reportValues(kind,[a,b,c],{sum:17,total:21,hour:4})
  const code=plumNumbers[(up-1)%8]*8+plumNumbers[(down-1)%8]
  counts[code*6+(line-1)%6]++
 }
 const n=plumModes[kind][2]
 if(trials){
  for(let i=0;i<trials;i++)record(randomReport(limit),n>1?randomReport(limit):0,n>2?randomReport(limit):0)
 }else{
  // Enumerate the full input space, including repeated numbers.
  for(let a=1;a<=limit;a++)
   for(let b=1;b<=(n>1?limit:1);b++)
    for(let c=1;c<=(n>2?limit:1);c++)record(a,b,c)
 }
 return {counts,total:trials||limit**n}
}
function probabilityRows(sample,view,chosen){
 const rows=new Array(({upper:8,lower:8,hex:64,line:6,joint:6})[view]).fill(0)
 sample.counts.forEach((count,i)=>{
  const code=Math.floor(i/6)
  if(view==='joint'&&code!==chosen)return
  const key=view==='upper'?plumNumbers.indexOf(code>>3):view==='lower'?plumNumbers.indexOf(code&7):view==='hex'?find(code).n-1:i%6
  rows[key]+=count
 })
 return rows
}
function bindProbability(){
 const mode=$('#prob-mode'),view=$('#prob-view'),hex=$('#prob-hex'),run=$('#prob-run')
 const chart=$('#prob-chart'),status=$('#prob-status')
 let groups,round
 function render(){
  const v=view.value
  $('#prob-pick').hidden=v!=='joint'
  const labels=v==='hex'?book.map(b=>b.name):v==='line'||v==='joint'?Array.from('初二三四五上',x=>x+'爻'):plumNumbers.map(t=>trig[t][0])
  const data=groups.map(g=>g.map(s=>s&&probabilityRows(s,v,+hex.value)))
  const scale=Math.max(...data.flatMap((g,k)=>g.flatMap((row,j)=>row?row.map(x=>x/groups[k][j].total):[])))
  const pct=x=>(100*x).toFixed(v==='joint'?3:2)+'%'
  const cell=(k,i)=>{
   const [exact,observed]=data[k]
   const theory=exact[i]/groups[k][0].total
   const actual=observed?observed[i]/groups[k][1].total:0
   return `<td><span>${pct(theory)}</span> <b>${observed?pct(actual):'—'}</b>
    <div class="prob-bar"><i style="width:${100*theory/(scale||1)}%"></i><i style="width:${100*actual/(scale||1)}%"></i></div>
    ${observed?`<small>${observed[i].toLocaleString('zh-TW')} 次</small>`:''}</td>`
  }
  chart.innerHTML=`<div class="prob-key"><span>理論機率</span><b>模擬比例</b></div>
   ${v==='joint'?'<small>同時抽中所選本卦和該動爻的機率，分母為全部起卦次數。</small>':''}
   <div class="prob-scroll" data-view="${v}"><table><thead><tr><th>${v==='hex'?'本卦':view.selectedOptions[0].text.slice(-2)}</th><th>1～96</th><th>1～99</th></tr></thead>
   <tbody>${labels.map((name,i)=>`<tr><th scope="row">${name}</th>${cell(0,i)}${cell(1,i)}</tr>`).join('')}</tbody></table></div>`
 }
 mode.onchange=()=>{
  round=0
  groups=[96,99].map(limit=>[probabilitySample(mode.value,limit),null])
  $('#prob-rule').textContent=plumModes[mode.value][1]+' 範例固定年月日合計 17、卯時 4，不加出生時辰。'
  status.textContent='理論上可出現 '+groups[0][0].counts.filter(Boolean).length+' 種本卦與動爻組合。'
  render()
 }
 run.onclick=()=>{
  groups.forEach((g,i)=>g[1]=probabilitySample(mode.value,i?99:96,10000))
  status.textContent=`第 ${++round} 輪 · 兩組各完成 10,000 次`
  render()
 }
 view.onchange=hex.onchange=render
 mode.onchange()
}
function probabilityQuestions(){
 const q=question
 return [
 q('哪個數量能同時平均分給八卦和六爻？','96',['98','99','100'],'96 是 8 和 6 的公倍數。'),
 q('從 1～99 等機率抽上卦，哪些卦較常出現？','乾、兌、離',['坎、艮、坤','震、巽、坎'],'97、98、99 除八餘一、二、三。'),
 q('三數法各自獨立抽 1～96，本卦與動爻有幾種等機率組合？','384',['64','192','24'],'64 卦各有六個爻位。'),
 q('卯時以雙數法得乾為天，不加入出生時辰，哪一爻可能動？','四爻',['初爻','三爻','五爻'],'兩個奇數再加四，總和必為偶數。'),
 q('固定日期的時間加數法，哪部分固定？','上卦',['下卦','動爻'],'上卦由年支、月和日決定。'),
 q('模擬一萬次，實測與理論機率略有不同，可能原因是什麼？','隨機抽樣有波動',['理論必然錯誤','每輪都應完全相同'],'有限次抽樣不保證完全符合機率。')]
}
