const $=q=>document.querySelector(q), main=$('main')
const paths={
 mark:'M6 4Q6 3 7 3H17Q18 3 18 4V21L12 17L6 21Z',
 book:'M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20',
 cast:'M2 5H22M2 10H10M14 10H22M2 15H22M2 20H10M14 20H22',
 arrow:'M3 12H21M15 6L21 12L15 18',
 reset:'M3 4V10H9M3 10A9 9 0 1 1 4 17',
 random:'M3 5C12 5 12 19 21 19M17 15L21 19L17 23M3 19Q7 19 10 15M14 9Q17 5 21 5L17 1M21 5L17 9',
}
const icon=k=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[k]}"/></svg>`
$('[data-icon]').outerHTML=icon('mark')
const trig=['坤地順','震雷動','坎水險','兌澤悅','艮山止','離火明','巽風入','乾天健']
const order=[5,4,3,2,1,0], find=c=>book.find(b=>b.code===c)
const bar=(y,moving=false)=>`<i class="bar ${y?'solid':''} ${moving?'moving':''}">${moving?'<b>動</b>':''}</i>`
const figure=(code,count=6,moving=[])=>`<span class="figure">${order.slice(6-count).map(j=>bar(code>>j&1,moving.includes(j))).join('')}</span>`
const num=b=>String(b.n).padStart(2,'0')
const title=t=>`<h2>${t}</h2>`
const link=(b,label='詳讀卦爻',base='#read')=>`<a class="more" href="${base}/${b.n}">${label} ${icon('arrow')}</a>`
const group=(c,u)=>`<span class="group">${u?'上':'下'}卦　${trig[c][0]}為${trig[c][1]}</span>`
let code=7,historyCodes=[],throws=[],favorites=[]
try{favorites=JSON.parse(localStorage.yijingBookmarks||'[]')}catch{}
function saveButton(b){
 return `<button class="small" onclick="save(${b.n},this)">${icon('mark')}${favorites.includes(b.n)?'已收藏':'收藏'}</button>`
}
function save(n,btn){
 favorites=favorites.includes(n)?favorites.filter(x=>x!==n):[...favorites,n]
 try{localStorage.yijingBookmarks=JSON.stringify(favorites)}catch{alert('瀏覽器未開放儲存，收藏僅在此頁有效。')}
 btn.outerHTML=saveButton(book[n-1])
}
function hero(){return `<section class="hero"><div class="wrap">
<div class="eyebrow">周易研習　·　六十四卦</div>
<h1>一爻知天地<span>易經</span></h1>
<p>從陰陽的變化，讀懂易經的智慧。</p>
<div class="actions"><a class="btn" href="#cast">${icon('cast')}靜心起卦</a><a class="btn light" href="#list">${icon('book')}探索六十四卦</a></div>
</div></section>`}
function lab(){return `<section class="wrap section">${title('卦象實驗室')}<p class="hint">點擊任一爻切換陰陽，觀察卦象的變化</p><div id="experiment" class="panel"></div></section>`}
function change(c,j){
 if(c!==code)historyCodes.push(code)
 code=c
 experiment()
 if(j!==undefined)document.querySelectorAll('.switch')[5-j].focus({preventScroll:true})
}
function experiment(){
 const b=find(code),last=historyCodes.at(-1)
 $('#experiment').innerHTML=`<div class="builder"><div class="lines">${order.map(j=>{
 const y=code>>j&1,l=b.lines[j].slice(0,2)
 return `<button class="switch" aria-label="${l}，切換為${y?'陰':'陽'}爻" onclick="change(${code^(1<<j)},${j})"><span>${l}</span>${bar(y)}<small>${y?'陽':'陰'}</small></button>`
 }).join('')}</div><div class="braces">${[code>>3,code&7].map(t=>`<div>${trig[t][0]}<small>${trig[t][1]}</small></div>`).join('')}</div>
 <div class="tools"><button onclick="change(63)">全陽</button><button onclick="change(0)">全陰</button><button onclick="change((code+1+Math.floor(Math.random()*63))%64)">${icon('random')}隨機</button><button onclick="historyCodes=[];code=7;experiment()">${icon('reset')}重設</button></div></div>
 <article aria-live="polite"><div class="between"><em>第 ${num(b)} 卦</em>${saveButton(b)}</div>
 <h3>${b.name}</h3>${group(code>>3,true)}${group(code&7,false)}
 <p>${b.gloss[0]}</p>${link(b,'查看完整卦解')}${last!==undefined?`<button class="undo" onclick="code=historyCodes.pop();experiment()">↶ 回到${find(last).name}</button>`:''}</article>`
}
function library(saved){
 const data=saved?book.filter(b=>favorites.includes(b.n)):book
 main.innerHTML=`<section class="section wrap">${title(saved?'我的收藏':'六十四卦')}<p class="hint">依文王卦序排列，選擇一卦閱讀卦辭與六爻</p>
 ${data.length?'<input type="search" placeholder="搜尋卦名或卦序" aria-label="搜尋卦名或卦序"><div class="grid"></div>':'<div class="empty">尚未收藏卦象<br><a class="more" href="#list">瀏覽六十四卦 →</a></div>'}</section>`
 if(!data.length)return
 const update=()=>{const s=$('input').value.trim().replace('遁','遯')
 $('.grid').innerHTML=data.filter(b=>b.name.includes(s)||num(b).includes(s)).map(b=>`<a class="tile" href="#read/${b.n}"><em>${num(b)}</em>${figure(b.code)}${b.name}</a>`).join('')||'沒有符合的卦象'}
 $('input').oninput=update;update()
}
function comparison(origin,next,moving,base){
 const column=(b,label)=>`<em>${label} · 第 ${num(b)} 卦</em><strong>${b.name}</strong>${markedFigure(b,moving,b===next)}`
 const positions=order.map(j=>moving.includes(j)
  ? `<span class="changed" aria-label="${'初二三四五上'[j]}爻由${(origin.code>>j&1)?'陽變陰':'陰變陽'}">${'初二三四五上'[j]}爻動 ${icon('arrow')}</span>`
  : `<span>${'初二三四五上'[j]}爻</span>`).join('')
 return `<div class="panel compare">
 <div class="side">${column(origin,'本卦')}<small>動爻共 ${moving.length} 處</small></div>
 <div class="positions">${positions}</div>
 <a class="side" href="${base}/${next.n}">${column(next,'變卦')}<small class="more">查看變卦 ${icon('arrow')}</small></a></div>`
}
function detail(b,moving=[],base='#read',next=null){
 const compare=next&&moving.length
 return `<div class="reading">${compare?comparison(b,next,moving,base):''}${compare?guide(b,next,moving):''}<div class="panel intro${compare?' summary':''}">${compare?'':figure(b.code,6,moving)}<article><div class="between"><em>${compare?'本卦 · ':''}第 ${num(b)} 卦</em>${saveButton(b)}</div><h3>${b.name}</h3>${group(b.code>>3,true)}${group(b.code&7,false)}
 <p>${b.gloss[0]}</p><a class="more" href="#lab" onclick="code=${b.code};historyCodes=[]">在實驗室變爻 →</a></article></div>
 ${next&&!compare?guide(b,next,moving):''}<h4>卦辭</h4><blockquote>${b.quote}</blockquote>
 <h4>六爻導讀</h4><p>由初爻往上讀，灰字為白話導讀。點選右側卦名可查看單爻變化。</p>
 ${b.lines.map((l,j)=>{let next=find(b.code^(1<<j));return `<div class="row ${moving.includes(j)?'activeLine':''}"><div>${moving.includes(j)?'<em>動爻　</em>':''}${l}<p>${b.gloss[j+1]}。</p></div>${link(next,next.name,base)}</div>`}).join('')}
 ${b.n<=2?b.n===1?'<div class="row"><div>用九：見群龍無首，吉。<p>群龍各展所長，沒有誰爭做首領。</p></div></div>':'<div class="row"><div>用六：利永貞。<p>長久守持柔順正固的品德。</p></div></div>':''}
 <div class="between bottom"><a href="#list">全部卦象</a><a target="_blank" rel="noopener" href="${b.url}">維基文庫原文 ↗</a></div></div>`
}
let method='y'
const methods={y:'大衍筮法',c:'三枚銅錢法'}
function draw(mode,random=Math.random){
 if(mode==='y'){
  const r=Math.floor(random()*16)
  return r<1?6:r<6?7:r<13?8:9
 }
 const coin=()=>random()<.5?2:3
 return coin()+coin()+coin()
}
function ritual(mode){
 const symbols=mode==='y'
  ? Array.from({length:11},(_,i)=>`<i style="--angle:${(i-5)*4}deg"></i>`).join('')
  : '<i></i><i></i><i></i>'
 return `<span aria-hidden="true" class="ritual ${mode}">${symbols}</span>`
}
function aiPrompt(origin,next,moving){
 const count=moving.length
 const source=count<3?origin:next
 const focus=priorities(moving).map((j,i)=>
  `${i?'輔助':'主要'}參考（${source.name}）${source.lines[j]}`)
 if(count===6&&origin.n<=2)focus.push(origin.n===1?'用九：見群龍無首，吉。':'用六：利永貞。')
 const lines=throws.map((v,j)=>`${origin.lines[j].slice(0,2)}　${v} ${['老陰 → 陽','少陽','少陰','老陽 → 陰'][v-6]}`)
 return [
  '我的問題與背景（可自行補充）＿＿＿＿',
  '請用繁體中文解讀以下已起好的《周易》卦象，保留原來的六爻順序，不必重新起卦。',
  '', '【起卦資料】',method==='y'?'大衍筮法（1、5、7、3 權重快速模擬）':'三枚銅錢法',
  '由初爻至上爻（由下往上）　'+throws.join(' '),...lines,
  count?`動爻共 ${count} 個　${[...moving].reverse().map(j=>origin.lines[j].slice(0,2)).join('、')}`:'六爻皆靜，無變卦。',
  '',`【本卦】第 ${origin.n} 卦　${origin.name}`,origin.quote,
  ...(count?[`【變卦】第 ${next.n} 卦　${next.name}`,next.quote]:[]),
  '', '【依朱熹變占法的入門讀法】',rules[count][0],...focus,
  ...(count>=3?['','【本卦動爻原文，供對照】',...[...moving].reverse().map(j=>origin.lines[j])]:[]),
  '', '請先說明取卦、取爻的理由，再逐句解釋重點經文，區分原文、白話與你的推論。若有變卦，請比較前後的處境。請依我提供的背景，提出值得留意的風險和具體行動。若未填問題，請先做一般導讀，不要臆測我的處境或把結果當成必然預言。'
 ].join('\n')
}
async function copyReading(button,text){
 try{
  await navigator.clipboard.writeText(text)
  const label=button.querySelector('span')
  label.textContent='已複製，可貼到 AI'
  setTimeout(()=>label.textContent='複製給 AI',3000)
 }catch{
  const dialog=$('#copyFallback'),field=dialog.querySelector('textarea')
  field.value=text
  dialog.showModal()
  field.focus()
  field.select()
 }
}
function cast(snapshot='',target=''){
 if(!snapshot && throws.length===6) throws=[]
 if(/^[yc][6789]{6}$/.test(snapshot)){
  method=snapshot[0]
  throws=Array.from(snapshot.slice(1),Number)
 }
 const n=throws.length
 const moving=order.filter(j=>[6,9].includes(throws[j]))
 if(n===6){
  const base='#cast/'+method+throws.join('')
  const code=throws.reduce((a,v,j)=>a|((v%2)<<j),0)
  const origin=find(code),next=find(moving.reduce((a,j)=>a^(1<<j),code))
  const view=book.find(b=>String(b.n)===target)
  const back=`<a class="more" href="${base}">← 返回本卦・${origin.name}</a>`
  const restartButton=`<button class="btn recast" onclick="restart()">${icon('reset')}重新起卦</button>`
  const copyButton=`<button class="btn light copy-ai" title="複製本次起卦資料、經文和提問範本"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 5V3H3V15H5"/></svg><span aria-live="polite">複製給 AI</span></button>`
  const result=view?back:`<span>${methods[method]} · 由下往上　${throws.join(' ')}</span>${restartButton}`
  main.innerHTML=`<section class="section wrap">${title(view?(moving.length&&view===next?'變卦詳解':'卦象詳解'):'起卦結果')}
  <div class="result">${result}${copyButton}</div>
  ${!view&&!moving.length?'<p class="hint">六爻皆靜，卦象不變。</p>':''}
  ${detail(view||origin,view?[]:moving,base,view?null:next)}
  <div class="result end-actions">${view?back:''}${copyButton}${restartButton}</div>
  <dialog id="copyFallback"><p>瀏覽器無法自動複製，請複製下方已選取的文字。</p><textarea readonly aria-label="起卦資料與 AI 提問"></textarea><form method="dialog"><button class="btn">關閉</button></form></dialog></section>`
  const prompt=aiPrompt(origin,next,moving)
  main.querySelectorAll('.copy-ai').forEach(btn=>btn.onclick=()=>copyReading(btn,prompt))
  return
 }
 main.innerHTML=`<section class="section wrap">${title('靜心起卦')}
 <div class="methods">${Object.keys(methods).map(k=>`<button aria-pressed="${method===k}" ${n?'disabled':''} onclick="method='${k}';cast()">${ritual(k)}<span>${methods[k]}<small>${k==='y'?'快速模擬 · 1 ∶ 5 ∶ 7 ∶ 3':'擲三枚錢 · 1 ∶ 3 ∶ 3 ∶ 1'}</small></span></button>`).join('')}</div>
 <p class="hint">${n?'起卦中，重新開始即可切換方法。':'選擇起卦方式，默想問題，由下往上起六爻。'}</p>
 <div class="casting">
 ${order.map(j=>`<div class="throw ${j>=n?'blank':''} ${j===n-1?'fresh':''}"><span>${'初二三四五上'[j]}爻</span>${bar(j>=n||throws[j]%2,moving.includes(j))}<small>${j>=n?'待起':throws[j]+' '+['老陰','少陽','少陰','老陽'][throws[j]-6]}</small></div>`).join('')}
 <button class="btn" onclick="toss()">${icon('cast')}起第${'一二三四五六'[n]}爻</button><button class="again" onclick="restart()">重新開始</button></div>
 <p class="hint">比例依序為 6 老陰、7 少陽、8 少陰、9 老陽。<br>老陰轉陽，老陽轉陰。少陰與少陽不變。</p></section>`
}
function restart(){
 throws=[]
 if(location.hash!=='#cast')location.hash='cast'
 else {cast();scrollTo(0,0)}
}
function toss(){
 if(throws.length>=6)return
 throws.push(draw(method))
 if(throws.length===6)location.hash='cast/'+method+throws.join('')
 else cast()
}
function learn(){return `<section class="section wrap">${title('易經入門')}<div class="reading">
 <h4>一　從陰陽開始</h4><p>《易經》以卦象和文字記錄人如何面對變化。《周易》的經文中，卦辭講整體情境，爻辭則把眼光拉近，描述不同位置上的處境。</p>
 <p>一條橫線叫作「爻」（ㄧㄠˊ）。連續的陽爻 ⚊ 以九表示，中斷的陰爻 ⚋ 以六表示。讀卦從最下方開始，依序是初、二、三、四、五、上。</p>
 <h4>二　三爻成八卦</h4>
 <p>每一爻有陰、陽兩種選擇，三爻就有八種組合。跟著〈八卦取象歌〉兩兩對照，先數線段，再看碗口，接著看中間，最後看上下。</p>
 <div class="grid eight">${[
  [7,'三連','三條陽爻都不斷'],
  [0,'六斷','三條陰爻分成六段'],
  [1,'仰盂','底部連，碗口朝上'],
  [4,'覆碗','頂部連，碗口朝下'],
  [5,'中虛','上下連，中間斷'],
  [2,'中滿','上下斷，中間連'],
  [3,'上缺','只有最上爻斷開'],
  [6,'下斷','只有最下爻斷開']
 ].map(([t,verse,hint])=>`<a class="tile" href="#lab" onclick="code=${t*9};historyCodes=[]"><small>${trig[t][0]}為${trig[t][1]} · ${trig[t][2]}</small>${figure(t,3)}<strong>${trig[t][0]}${verse}</strong><span>${hint}</span></a>`).join('')}</div>
 <p>試著看「離中虛」和「坎中滿」。「虛」指中間那條爻有空隙，「滿」指中間那條爻完整相連。點選任一卦，看看它上下相疊的模樣。</p>
 <small>口訣出自<a class="more" href="https://zh.wikisource.org/zh-hant/周易本義_(四庫全書本)/卦歌" target="_blank" rel="noopener">《周易本義》卦歌 ↗</a>，原文「盌」今寫作「碗」。</small>
 <h4>三　重卦與變爻</h4><p>下三爻是下卦，上三爻是上卦。上下各有八種選擇，合起來便有六十四卦。例如下乾上坤，先念上面的地，再念下面的天，就是地天泰。</p>
 <p>試著把乾為天最下方的初九改成陰爻。下卦就從乾變成巽，上卦仍是乾，於是得到天風姤。改變前稱本卦，改變後稱變卦。</p>
 <a href="#lab" class="btn" onclick="code=63;historyCodes=[]">動手試一試 →</a><h4>四　六十四卦背誦口訣</h4><p>〈上下經卦名次序歌〉依照文王卦序編排。每句七字，先背上經，再從咸、恆開始背下經。</p>${chant()}${lesson()}</div></section>`}
function route(){
 const [page,id,target]=location.hash.slice(1).split('/')
 document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('active',a.hash==='#'+(page==='read'?'list':page||'home')))
 if(page==='cast')cast(id,target)
 else if(page==='learn')main.innerHTML=learn()
 else if(page==='list')browse(id)
 else if(page==='saved')library(true)
 else if(page==='read'&&book[id-1])main.innerHTML=`<section class="section wrap">${detail(book[id-1])}</section>`
 else if(page==='about')main.innerHTML=`<section class="section wrap">${title('經文與導讀')}<div class="reading"><p>卦辭、爻辭採自維基文庫《周易》，經 <a href="https://github.com/toastedqu/meihua/blob/main/app/data/classics.json">meihua 公版經文資料</a>整理與繁體轉換。不同版本的用字、標點可能有別，各卦附原文連結。</p><p>本站撰寫的白話導讀提供一種閱讀角度。起卦使用隨機模擬，供學習與自我反思。收藏保存在目前瀏覽器。</p><p>字型採用 Ma Shan Zheng 與 Noto Serif TC，依 SIL OFL 1.1 授權使用。</p></div></section>`
 else{main.innerHTML=(page==='lab'?'':hero())+lab();experiment()}
 scrollTo(0,0)
}
window.onhashchange=route
route()



