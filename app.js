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
function lab(){return `<section class="wrap section">${title('卦象實驗室')}<p class="hint">點擊任一爻切換陰陽，觀察卦象的變化</p><div id="experiment" class="panel"></div><div id="study"></div></section>`}
function change(c,j){
 if(c!==code)historyCodes.push(code)
 code=c
 experiment()
 if(j!==undefined)document.querySelectorAll('.switch')[5-j].focus({preventScroll:true})
}
function experiment(){
 const b=find(code),last=historyCodes.at(-1)
 if(location.hash.startsWith('#lab')){
  if(location.hash!=='#lab/'+code)history.replaceState(null,'','#lab/'+code)
  $('#study').innerHTML=studyPanel(code)
 }else $('#study').innerHTML=`<div class="manual-link study-link"><a class="more" href="#lab/${code}">查看${b.name}的卦象關係與爻位 →</a></div>`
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
function detail(b,moving=[],base='#read',next=null,plum=false,extra=null){
 const compare=next&&moving.length
 return `<div class="reading">${compare?comparison(b,next,moving,base):''}${compare?(plum&&moving.length===1?plumGuide(b,moving[0])+furtherPanel(extra):guide(b,next,moving)):''}<div class="panel intro${compare?' summary':''}">${compare?'':figure(b.code,6,moving)}<article><div class="between"><em>${compare?'本卦 · ':''}第 ${num(b)} 卦</em>${saveButton(b)}</div><h3>${b.name}</h3>${group(b.code>>3,true)}${group(b.code&7,false)}
 <p>${b.gloss[0]}</p><a class="more" href="#lab" onclick="code=${b.code};historyCodes=[]">在實驗室變爻 →</a></article></div>
 ${next&&!compare?guide(b,next,moving):''}<h4>卦辭</h4><blockquote>${b.quote}</blockquote>
 <h4>六爻導讀</h4><p>由初爻往上讀，灰字為白話導讀。點選右側卦名可查看單爻變化。</p>
 ${b.lines.map((l,j)=>{let next=find(b.code^(1<<j));return `<div class="row ${moving.includes(j)?'activeLine':''}"><div>${moving.includes(j)?'<em>動爻　</em>':''}${l}<p>${b.gloss[j+1]}。</p></div>${link(next,next.name,base)}</div>`}).join('')}
 ${b.n<=2?b.n===1?'<div class="row"><div>用九：見群龍無首，吉。<p>群龍各展所長，沒有誰爭做首領。</p></div></div>':'<div class="row"><div>用六：利永貞。<p>長久守持柔順正固的品德。</p></div></div>':''}
 <div class="between bottom"><a href="#list">全部卦象</a><a target="_blank" rel="noopener" href="${b.url}">維基文庫原文 ↗</a></div></div>`
}
let method='y'
const methods={y:'大衍筮法',c:'三枚銅錢法',m:'手動輸入',d:'每日一卦（舊版農曆午時）',p:'梅花易數',s:'每日一卦（日期種子）'}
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
  '', '【起卦資料】',method==='y'?'大衍筮法（1、5、7、3 權重快速模擬）':methods[method],
  '由初爻至上爻（由下往上）　'+throws.join(' '),...lines,
  count?`動爻共 ${count} 個　${[...moving].reverse().map(j=>origin.lines[j].slice(0,2)).join('、')}`:'六爻皆靜，無變卦。',
  '',`【本卦】第 ${origin.n} 卦　${origin.name}`,origin.quote,
  ...(count?[`【變卦】第 ${next.n} 卦　${next.name}`,next.quote]:[]),
  '', ...(method==='p'&&count===1?plumPrompt(origin,moving[0]):['【依朱熹變占法的入門讀法】',rules[count][0],...focus]),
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
 if(!snapshot && throws.length===6){throws=[];if(!['y','c'].includes(method))method='y'}
 if(snapshot&&!validCast(snapshot)){throws=[];method='y';snapshot=''}
 if(validCast(snapshot)){
  method=snapshot[0]
  throws=Array.from(snapshot.slice(1,7),Number)
 }
 const n=throws.length
 const moving=order.filter(j=>[6,9].includes(throws[j]))
 if(n===6){
  const base='#cast/'+snapshot
  const code=throws.reduce((a,v,j)=>a|((v%2)<<j),0)
  const origin=find(code),next=find(moving.reduce((a,j)=>a^(1<<j),code))
  const view=book.find(b=>String(b.n)===target)
  const extra=furtherData(snapshot)
  const back=`<a class="more" href="${base}">← 返回本卦・${origin.name}</a>`
  const restartButton=`<button class="btn recast" onclick="restart()">${icon('reset')}重新起卦</button>`
  const copyButton=`<button class="btn light copy-ai" title="複製本次起卦資料、經文和提問範本"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 5V3H3V15H5"/></svg><span aria-live="polite">複製給 AI</span></button>`
  const shareButton=`<button class="btn light share-open"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V2M7 7L12 2L17 7M5 10H3V22H21V10H19"/></svg>分享卦象</button>`
  const noteButton=`<button class="btn light note-btn" onclick="editNote('${base.slice(6)}')">儲存卦記</button>`
  const result=view?back:`<span>${methods[method]}${method==='s'?' · '+castStamp(snapshot):''} · 由下往上　${throws.join(' ')}</span>${restartButton}`
  main.innerHTML=`<section class="section wrap">${title(view?(moving.length&&view===next?'變卦詳解':'卦象詳解'):'起卦結果')}
  <div class="result">${result}${copyButton}${noteButton}${shareButton}</div>
  ${!view&&method==='p'?plumInfo(snapshot):''}
  ${!view&&!moving.length?'<p class="hint">六爻皆靜，卦象不變。</p>':''}
  ${detail(view||origin,view?[]:moving,base,view?null:next,method==='p',extra)}
  <div class="result end-actions">${view?back:''}${noteButton}${shareButton}${copyButton}${restartButton}</div>
  <dialog id="copyFallback"><p>瀏覽器無法自動複製，請複製下方已選取的文字。</p><textarea readonly aria-label="起卦資料與 AI 提問"></textarea><form method="dialog"><button class="btn">關閉</button></form></dialog></section>`
  if(extra&&!view)bindSigns(extra.r.body,snapshot)
  const prompt=extra?null:aiPrompt(origin,next,moving)+(castStamp(snapshot)?'\n台灣時間　'+castStamp(snapshot):'')
  main.querySelectorAll('.share-open').forEach(btn=>btn.onclick=()=>shareCard(origin,next,moving))
  main.querySelectorAll('.copy-ai').forEach(btn=>btn.onclick=()=>extra?choosePlumCopy(btn,extra):copyReading(btn,prompt))
  return
 }
 main.innerHTML=`<section class="section wrap">${title('靜心起卦')}
 <div class="methods">${['y','c'].map(k=>`<button aria-pressed="${method===k}" ${n?'disabled':''} onclick="selectRitual('${k}')">${ritual(k)}<span>${methods[k]}<small>${k==='y'?'快速模擬 · 1 ∶ 5 ∶ 7 ∶ 3':'擲三枚錢 · 1 ∶ 3 ∶ 3 ∶ 1'}</small></span></button>`).join('')}</div>
 <div class="extras" ${n?'inert':''}><a href="#cast/plum">${icon('cast')}梅花易數<small>時間、報數、文字</small></a><a href="#cast/manual">${icon('book')}手動輸入<small>輸入六爻數字</small></a></div>
 <div class="casting ritual-panel">
 <strong class="ritual-name">${methods[method]}</strong>
 <p class="hint">靜心默念所問之事，由下往上起六爻。</p>
 ${order.map(j=>`<div class="throw" data-line="${j}"></div>`).join('')}
 <div class="cast-steps" role="progressbar" aria-label="起卦進度" aria-valuemin="0" aria-valuemax="6">${'<i></i>'.repeat(6)}</div>
 <button class="btn toss" onclick="toss()">${icon('cast')}<span></span></button>
 <button class="again" onclick="restart()">重新開始</button></div>
 <p class="hint">比例依序為 6 老陰、7 少陽、8 少陰、9 老陽。<br>老陰轉陽，老陽轉陰。少陰與少陽不變。</p></section>`
 updateRitual()
}
function castSpace(){
 return innerHeight-(parseFloat(getComputedStyle(document.documentElement).scrollPaddingBottom)||0)
}
function focusCast(el,block='start',target=el){
 if(!el)return
 if(!el.matches('button'))el.tabIndex=-1
 el.focus({preventScroll:true})
 target.scrollIntoView({block,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
}
function selectRitual(k){
 method=k
 for(const [i,button] of document.querySelectorAll('.methods button').entries()){
  button.setAttribute('aria-pressed',['y','c'][i]===k)
 }
 $('.ritual-name').textContent=methods[k]
 const panel=$('.ritual-panel')
 const short=panel.offsetHeight>castSpace()
 const button=$('.toss')
 focusCast(button,short?'end':'center',short?button:panel)
}
function updateRitual(){
 const n=throws.length
 for(const row of document.querySelectorAll('.ritual-panel .throw')){
  const j=Number(row.dataset.line),v=throws[j]
  row.classList.toggle('blank',!v)
  row.classList.toggle('fresh',j===n-1)
  if(row.dataset.value===String(v))continue
  row.dataset.value=String(v)
  row.innerHTML=`<span>${'初二三四五上'[j]}爻</span>${bar(!v||v%2,v===6||v===9)}<small>${v?v+' '+['老陰','少陽','少陰','老陽'][v-6]:'待起'}</small>`
 }
 const progress=$('.cast-steps')
 progress.setAttribute('aria-valuenow',n)
 Array.from(progress.children).forEach((dot,i)=>dot.classList.toggle('done',i<n))
 $('.toss span').textContent=n===6?'起卦完成':'起第'+'一二三四五六'[n]+'爻'
}
let focusRecast=false
function restart(){
 focusRecast=location.hash!=='#cast'&&(method==='y'||method==='c')
 if(method==='p'){method='y';throws=[];location.hash='cast/plum';return}
 if(method==='s'||method==='d')method='y'
 throws=[]
 if(method==='m'){method='y';location.hash='cast/manual';return}
 if(location.hash!=='#cast')location.hash='cast'
 else {cast();scrollTo(0,0)}
}
let completedCast=null
function toss(){
 if(throws.length>=6)return
 throws.push(draw(method))
 if(throws.length===1){
  for(const button of document.querySelectorAll('.methods button'))button.disabled=true
  $('.extras').inert=true
 }
 updateRitual()
 if(throws.length===6){
  completedCast=method+throws.join('')
  location.hash='cast/'+completedCast
 }
}
function route(){
 $('.share-dialog')?.close()
 const [page,id,target]=location.hash.slice(1).split('/')
 document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('active',a.hash==='#'+(page==='read'?'list':page==='quiz'?'learn':page||'home')))
 if(page==='quiz')startChapter(Number(id))
 else if(page==='daily')dailyPage()
 else if(page==='me'){main.innerHTML=settingsPage();setupPreferences()}
 else if(page==='journal')journal()
 else if(page==='cast'&&id==='plum')plumPage()
 else if(page==='cast'&&id==='manual')manual()
 else if(page==='cast')cast(id,target)
 else if(page==='learn'){main.innerHTML=learn(id);if($('#plum-book'))$('#plum-book').onchange=updatePlumDemo;if(id==='11')bindSigns(7);if($('#prob-mode'))bindProbability()}
 else if(page==='list')browse(id)
 else if(page==='saved')library(true)
 else if(page==='read'&&book[id-1])main.innerHTML=`<section class="section wrap">${detail(book[id-1])}</section>`
 else if(page==='about')main.innerHTML=`<section class="section wrap">${title('經文與導讀')}<div class="reading"><p>卦辭、爻辭採自維基文庫《周易》，經 <a href="https://github.com/toastedqu/meihua/blob/main/app/data/classics.json">meihua 公版經文資料</a>整理與繁體轉換。不同版本的用字、標點可能有別，各卦附原文連結。</p><p>本站撰寫的白話導讀提供一種閱讀角度。起卦使用隨機模擬，供學習與自我反思。收藏保存在目前瀏覽器。</p><p>字型採用 Ma Shan Zheng 與 Noto Serif TC，依 SIL OFL 1.1 授權使用。</p></div></section>`
 else{
  if(page==='lab'&&/^\d{1,2}$/.test(id)&&Number(id)<64){code=Number(id);historyCodes=[]}
  main.innerHTML=(page==='lab'?'':hero()+dailyView())+lab();experiment()}
 const finished=completedCast&&page==='cast'&&id===completedCast
 completedCast=null
 const recast=focusRecast&&location.hash==='#cast'
 focusRecast=false
 if(recast)selectRitual(method)
 else if(finished){
  const panel=$('.reading .compare')||$('.reading .intro')
  const space=castSpace()
  const fits=panel.getBoundingClientRect().bottom+scrollY<=space
  focusCast(panel,fits||panel.offsetHeight>space?'start':'center',fits?document.body:panel)
 }else if(page==='cast'&&matchMedia('(max-width:760px)').matches&&['plum','manual'].includes(id)){
  focusCast(id==='plum'?$('.plum-tabs button'):$('.manual'))
 }else scrollTo(0,0)
}
