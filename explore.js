const stories=`從天說起。乾象徵創生的力量，萬物由此發端。
有天，也要有承載生命的大地。乾坤並列，天地就位。
天地之間有了生命，像嫩芽剛破土，生長之初格外艱難。
新生的萬物還不懂周圍的世界，正處在蒙昧之中。
幼小的生命需要養育，飲食成了最先要滿足的需求。
人人都需要飲食，分配不均就容易起爭執。
爭執擴大，各自召集同伴，眾人組織成隊伍。
聚成隊伍之後，還得彼此親近、相互扶持。
彼此親近，便能共同積蓄，一點一滴累積家底。
有了積蓄，往來更頻繁，於是需要禮節來規範腳步。
人人行事有分寸，上下安定，往來也就通暢。
通暢難以永久維持，彼此疏遠時，交流就會閉塞。
閉塞也有盡頭。找到志同道合的人，就能打開局面。
願意與人同行，眾人也來歸附，於是所擁有的愈來愈多。
擁有愈多，愈要給別人留空間，戒除自滿。
有實力又能謙讓，彼此相處就多了一份喜悅。
人們願意追隨帶給自己喜悅的人。
欣然跟隨之後，就有共同的事務和積弊要處理。
事情有人承擔，規模便能擴大。這裡取「臨」盛大的意思。
事物發展到一定規模，便有值得觀察的地方。
看見彼此的長處，便想結合，如同上下齒合攏。
結合後還要講究形式，就像相聚時以禮儀增添美感。
修飾到了極處，光彩開始剝落，露出底下的根本。
剝落到盡頭，新生的力量又從最下方回來。
回到根本，行動自然少了虛妄。
真實不妄，才有能夠長久積蓄的根基。
有了厚實的積蓄，就有餘力養育自己和他人。
養足力量才能有大行動，行動也可能超出平常的負荷。
長久承受過重的負荷，難免陷入險境。
陷入險境時，人會尋找可以依附的支點。「離」在此取依附之意。
下經轉看人與人的關係。從彼此感應、相互吸引，說到夫婦的結合。
感應使人相遇，長久相守還需要恆心。
要在變化中長久相處，有時得從原來的位置退一步。
人不會永遠退避。休養過後，力量重新壯大。
力量壯大之後，便有條件向前發展。
向前走也會碰壁，如同光明受到遮蔽。
在外面受了傷，自然想到回家尋求支持。
家人長期相處，家道走到困處，分歧就浮現了。
彼此背離，想共同前行便處處艱難。
困難終有解開的時候，緊繃的局面逐漸舒緩。
局勢一鬆，若連警覺也放下，就容易有所損失。
減損走到極處，局面轉向增益。
增長不止，像水漲到堤邊，到了必須決斷的時刻。
做出決斷，走上選定的路，便有新的相遇。
先有相遇，才有眾人聚集。
力量聚在一起，便能推動事物向上生長。
一味向上攀升，體力和資源都可能耗盡。
高處受困，轉而向下尋找根源，像從井底汲水。
井要長久供水，就得清除淤泥、更新設施。
鼎把生食煮成熟食，正好呈現革新的力量。
古人以鼎為重器，由長子主持祭祀。震象徵長子，也象徵動。
雷霆般的震動不能一直持續，終有停下來的時候。
停穩之後再出發，這次一步一步地走。
前進總有歸宿，古人用女子出嫁來說明「歸」。
有了安身之處，事業和家業便能日漸豐盛。
盛大到了極點，反可能失去居所，踏上旅途。
旅人無處安身，就得找一條能融入當地的路。「巽」有進入之意。
能夠融入，心裡自然喜悅。
心情愉悅，原本鬱結的情緒也就消散了。
分散不能沒有盡頭，於是需要界線和節度。
行事有節度，承諾有準則，別人才敢信任。
有了誠信就要付諸實行，細節上往往還要多做一點。
跨過眼前的障礙，如同渡過河流，事情終於完成。
一次渡河結束，前方還有新的河流。萬物的變化並未窮盡。`.split('\n')
const modes={order:'文王卦序',pairs:'錯綜配對',matrix:'八卦矩陣',story:'卦序故事',song:'卦序口訣'}
const shortName=b=>b.name[1]==='為'?b.name[0]:b.name.slice(2)
const chapters=render=>[book.slice(0,30),book.slice(30)].map((items,i)=>
 `<h4 class="chapter">${i?'下經':'上經'}<small>${i?'31 — 64':'01 — 30'}</small></h4>${render(items)}`).join('')
function browse(key){
 const mode=Object.hasOwn(modes,key)?key:'order'
 main.innerHTML=`<section class="section wrap directory">${title('六十四卦')}
 <div class="modes">${Object.entries(modes).map(([k,v])=>`<a href="#list/${k}" ${mode===k?'aria-current="page"':''}>${v}</a>`).join('')}</div>
 <div id="catalog"></div></section>`
 const panel=$('#catalog')
 if(mode==='order'){
  panel.innerHTML='<input type="search" placeholder="搜尋卦名或卦序" aria-label="搜尋卦名或卦序"><div id="ordered"></div>'
  const update=()=>{
   const s=$('input').value.trim().replace('遁','遯')
   const tiles=items=>`<div class="grid">${items.map(b=>`<a class="tile" href="#read/${b.n}"><em>${num(b)}</em>${figure(b.code)}${b.name}</a>`).join('')}</div>`
   const matches=book.filter(b=>b.name.includes(s)||num(b).includes(s))
   $('#ordered').innerHTML=!s?chapters(tiles):matches.length?tiles(matches):'沒有符合的卦象'
  }
  $('input').oninput=update;update()
 }else if(mode==='pairs'){
  panel.innerHTML='<p class="hint">點中間的按鈕看變化。綜卦旋轉半圈，錯卦把六爻陰陽全部對調。<br>依卦序兩兩配對，共 28 組綜卦，另有 4 組上下對稱的卦以錯卦配對。</p>'+chapters(items=>`<div class="pairs">${items.filter(b=>b.n%2).map(pair).join('')}</div>`)
 }else if(mode==='story'){
  panel.innerHTML=`<div class="reading"><p>跟著<a class="more" href="https://zh.wikisource.org/zh-hant/周易/序卦" target="_blank" rel="noopener">《序卦傳》↗</a>的線索，讀一遍從乾到未濟的故事。以下是白話改寫，提供一種理解卦序的角度。</p>
  ${chapters(items=>items.map(b=>`<a class="story" href="#read/${b.n}">${figure(b.code)}<div><em>${num(b)}</em> ${b.name}<p>${stories[b.n-1]}</p></div>${icon('arrow')}</a>`).join(''))}</div>`
 }else panel.innerHTML=mode==='matrix'?matrix():chant()
}
function pair(b){
 const other=book[b.n]
 const invert=order.reduce((n,j)=>n*2+(b.code>>(5-j)&1),0)===b.code
 const tile=x=>`<a href="#read/${x.n}"><em>${num(x)}</em>${figure(x.code)}${x.name}</a>`
 return `<div class="pair">${tile(b)}<button onclick="playPair(this,${invert})" aria-label="演示${b.name}變成${other.name}"><b>${invert?'⇄':'↻'}</b>${invert?'錯卦':'綜卦'}</button>${tile(other)}</div>`
}
async function playPair(btn,invert){
 const [left,right]=btn.parentElement.querySelectorAll('.figure')
 const duration=matchMedia('(prefers-reduced-motion: reduce)').matches?0:1000
 btn.disabled=true
 const flip=invert?[{transform:'scaleX(1)'},{transform:'scaleX(0)',offset:.5},{transform:'scaleX(1)'}]:[{transform:'rotate(0)'},{transform:'rotate(180deg)'}]
 const motion=left.animate(flip,{duration,easing:'ease-in-out',fill:'forwards'})
 const original=left.innerHTML
 if(invert)setTimeout(()=>left.innerHTML=right.innerHTML,duration/2)
 await motion.finished
 right.animate([{opacity:.4},{opacity:1}],{duration:300})
 setTimeout(()=>{motion.cancel();left.innerHTML=original;btn.disabled=false},500)
}
function preview(b){
 return `${figure(b.code)}<div><em>第 ${num(b)} 卦</em><strong>${b.name}</strong><p>${b.gloss[0]}</p></div>${link(b,'詳讀')}`
}
function matrix(){
 const sequence=[7,3,5,1,6,2,4,0]
 const head=t=>`<th>${figure(t,3)}${trig[t][0]}</th>`
 return `<p class="hint">頂列選上卦，左欄選下卦。點交會處預覽，選「詳讀」查看六爻。</p>
 <div class="peek" aria-live="polite">${preview(book[0])}</div>
 <table class="matrix"><thead><tr><th>上→<br>下↓</th>${sequence.map(head).join('')}</tr></thead><tbody>
 ${sequence.map(l=>`<tr>${head(l)}${sequence.map(u=>{
 const b=find(u*8+l)
 return `<td><button title="${b.name}" aria-pressed="${b.n===1}" onclick="pick(this,${b.n})" >${shortName(b)}</button></td>`
 }).join('')}</tr>`).join('')}</tbody></table>`
}
function pick(btn,n){
 const root=btn.closest('.chant,.directory')
 root.querySelectorAll('[aria-pressed=true]').forEach(x=>x.setAttribute('aria-pressed','false'))
 btn.setAttribute('aria-pressed','true')
 root.querySelector('.peek').innerHTML=preview(book[n-1])
}
const poem=[
 ['1 2 3 4 5 6 7','8 9 兮 10 11 12','13 14 15 16 17','18 19 20 兮 21 22','23 24 25 26 27','28 29 30 三十備'],
 ['31 32 33 兮及 34','35 與 36 37 38','39 40 41 42 43 44 45','46 47 48 49 50 51 繼','52 53 54 55 56 57','58 59 60 兮 61 至','62 63 兼 64','是為下經三十四']]
function chant(){
 return `<div class="chant"><p class="hint">點選歌中的卦名看卦象，連在一起的兩個字是同一卦。選「詳讀」可看卦辭和六爻。</p>
 <div class="peek" aria-live="polite">${preview(book[0])}</div>
 <div class="poem">${poem.map((lines,i)=>`<div><h4>${i?'下經 · 三十四卦':'上經 · 三十卦'}</h4>${lines.map((line,j)=>`<div>${line.split(' ').map(t=>Number(t)?`<button aria-pressed="${t==='1'}" onclick="pick(this,${t})">${shortName(book[t-1])}</button>`:`<span>${t}</span>`).join('')}${j%2?'。':'，'}</div>`).join('')}</div>`).join('')}</div>
 <p class="hint">〈上下經卦名次序歌〉見<a class="more" href="https://zh.wikisource.org/zh-hant/周易本義_(四庫全書本)/卦歌" target="_blank" rel="noopener">《周易本義》卦歌 ↗</a></p></div>`
}


