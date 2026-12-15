const lessons=[
 ['從陰陽開始','分辨陰爻和陽爻，從下往上讀。',0],
 ['三爻成八卦','用取象歌記住八種形狀。',5],
 ['重卦與變爻','讀出上下卦，親手改變一爻。',7],
 ['六十四卦背誦口訣','逐字點讀上下經卦名次序歌。',63],
 ['動爻與變占法','用七種範例練習選讀經文。',30],
 ['互卦、錯卦與綜卦','取中爻、反轉陰陽、顛倒或交換。',17],
 ['當位、得中與相應','比較既濟與未濟的六個位置。',21],
 ['承、乘、比','從相鄰兩爻看上下關係。',42],
 ['梅花易數的體與用','切換動爻，比較五行生剋與互變。',56],
 ['時令旺衰','換一個月份，看五行的強弱變化。',18],
 ['外應與取象','分清當時見聞與自己的聯想。',9],
 ['應期與卦氣','用干支日練習選擇觀察時間。',45]
]
function learn(id){
 const i=Number(id)-1
 const index=lessons.map(([name,note,c],j)=>`<a href="#learn/${j+1}">${figure(c,j<2?3:6)}<div><em>第 ${j+1} 章</em><strong>${name}</strong><span>${note}</span></div>${icon('arrow')}</a>`)
 if(!lessons[i])return `<section class="section wrap">${title('易經學堂')}<p class="hint">從第一章開始，或直接選擇想練習的主題</p><div class="quiz-actions"><a class="btn" href="#quiz">章節測驗與成績 →</a><a class="more" href="#daily">每日一卦</a></div>
 ${[0,3,5,8].map((start,j)=>`<h4 class="chapter">${['入門 · 認識卦象','應用 · 背卦與解卦','進階 · 卦象與爻位','專題 · 梅花易數'][j]}</h4><div class="syllabus">${index.slice(start,[3,5,8,lessons.length][j]).join('')}</div>`).join('')}</section>`
 const jump=k=>lessons[k]?`<a href="#learn/${k+1}">${k<i?'← 上一章':'下一章 →'}</a>`:'<span></span>'
 return `<section class="section wrap course"><div class="between"><a href="#learn">← 章節目錄</a><em>第 ${i+1} 章 ／ ${lessons.length}</em></div>
 <h2>${lessons[i][0]}</h2><div class="reading">${chapterBody(i)}<div class="practice-link"><span>本章練習 · 5 題</span><a class="btn" href="#quiz/${i+1}">開始測驗 →</a></div></div>
 <div class="between pager">${jump(i-1)}<a href="#learn">回目錄</a>${jump(i+1)}</div></section>`
}
function relations(c){
 const swap=((c&7)<<3)|(c>>3)
 const mutual=((c>>1)&7)|(((c>>2)&7)<<3)
 const reverse=order.reduce((r,j)=>r*2+((c>>(5-j))&1),0)
 return [['互卦',mutual,'二三四爻作下卦，三四五爻作上卦'],['錯卦',63-c,'每一爻的陰陽都反轉'],['綜卦',reverse,'整個卦象旋轉半圈'],['交卦',swap,'交換上下卦，各自的爻序不變']]
}
function studyCards(c){
 return `<div class="related">${relations(c).map(([name,value,info])=>`<a href="#lab/${value}"><em>${name}</em>${figure(value)}<strong>${find(value).name}</strong><small>${info}</small></a>`).join('')}</div>`
}
function positions(c){
 const labels=find(c).lines.map(l=>l.slice(0,2))
 const yang=j=>(c>>j)&1
 return `<div class="position-list">${order.map(j=>{
  const other=(j+3)%6
  return `<div><strong>${labels[j]}</strong>${bar(yang(j))}<span>${yang(j)===(j%2)?'失位':'當位'}${j%3===1?' · 得中':''}</span><span>與${labels[other]}${yang(j)!==yang(other)?'相應':'無應'}</span></div>`
 }).join('')}</div>`
}
function studyPanel(c){
 return `<div class="study"><h4 class="chapter">${find(c).name} · 卦象關係</h4><p>點選下方卦象，載入實驗室繼續變爻。<a href="#learn/6">看圖解 →</a></p>${studyCards(c)}
 <h4 class="chapter">爻位分析</h4><p>逐爻切換陰陽，觀察位置與相應關係。<a href="#learn/7">讀爻位教學 →</a></p>${positions(c)}</div>`
}
function advanced(i){
 if(i===5)return `<p>以地天泰為例，下三爻全陽、上三爻全陰。同一卦可以用四種方式重新排列。先猜猜哪幾種變化會得到一樣的結果，再看下圖。</p>${previewBox(7)}${studyCards(7)}<p>泰卦的錯卦、綜卦和交卦都是天地否。因為上下兩組各自都由同一種爻組成，反轉陰陽和上下翻轉在這裡恰巧得到相同結果。</p><p>互卦只取中間四爻。從下往上看，二、三、四是陽陽陰（兌），三、四、五是陽陰陰（震），合起來是雷澤歸妹。試試點入另一卦再比較。</p>`
 if(i===6)return `<p>從下往上數，初、三、五是陽位，二、四、上是陰位。陰陽與位置相符就是「當位」，不符稱「失位」。第二爻和第五爻各在下卦與上卦中央，稱為「得中」。</p><p>上下卦的相同位置兩兩相對。初與四、二與五、三與上，陰陽不同稱為有應，相同則無應。</p>
 <div class="samples"><button aria-pressed="true" onclick="positionExample(this,21)">既濟</button><button aria-pressed="false" onclick="positionExample(this,42)">未濟</button></div>
 <div id="placement">${positions(21)}</div><p>切換看看。既濟六爻皆當位，未濟六爻皆失位，兩卦卻都有三組相應。這些是觀察角度，不能只憑當位與否判定吉凶。</p><a class="more" href="#lab/21">試改一爻 →</a>`
 return `<p>選一對緊鄰的爻，先認識三種說法。「比」指兩爻相鄰，從下往上看叫「承」，從上往下看叫「乘」。</p><p>以地天泰為例，試著切換下面的爻位，看看同一對爻怎麼讀。</p>
 <div class="samples">${[0,1,2,3,4].map(j=>`<button aria-pressed="${j===2}" onclick="changeNeighbor(this,${j})">${'初二三四五'[j]}・${'二三四五上'[j]}</button>`).join('')}</div><div id="neighbor">${neighbors(2)}</div>
 <p>「應」看上下卦相隔三位的兩爻，「比」看緊鄰的兩爻。讀爻辭時，可以先辨認和哪一爻有關，再結合整體卦意。</p>${previewBox(7)}`
}
function previewBox(c){return `<div class="peek">${preview(find(c))}</div>`}
function selectChoice(btn){
 for(const el of btn.parentElement.children)el.setAttribute('aria-pressed',el===btn)
}
function positionExample(btn,c){selectChoice(btn);$('#placement').innerHTML=positions(c)}
function neighbors(j){
 const names=find(7).lines.map(l=>l.slice(0,2)),a=names[j],b=names[j+1]
 return `<div class="guide">${[j+1,j].map(k=>`<div class="throw">${names[k]}${bar(k<3)}${k===j?'下':'上'}</div>`).join('')}<p>${a}與${b}相鄰，兩爻相比。${a}在下承${b}，${b}在上乘${a}。</p></div>`
}
function changeNeighbor(btn,j){selectChoice(btn);$('#neighbor').innerHTML=neighbors(j)}

function chapterBody(i){
 if(i===0)return `<p>《易經》以卦象和文字記錄人如何面對變化。《周易》的經文中，卦辭講整體情境，爻辭則把眼光拉近，描述不同位置上的處境。</p>
 <p>一條橫線叫作「爻」（ㄧㄠˊ）。連續的陽爻 ⚊ 以九表示，中斷的陰爻 ⚋ 以六表示。讀卦從最下方開始，依序是初、二、三、四、五、上。</p>`
 if(i===1)return `<p>每一爻有陰、陽兩種選擇，三爻就有八種組合。跟著〈八卦取象歌〉兩兩對照，先數線段，再看碗口，接著看中間，最後看上下。</p>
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
 <small>口訣出自<a class="more" href="https://zh.wikisource.org/zh-hant/周易本義_(四庫全書本)/卦歌" target="_blank" rel="noopener">《周易本義》卦歌 ↗</a>，原文「盌」今寫作「碗」。</small>`
 if(i===2)return `<p>下三爻是下卦，上三爻是上卦。上下各有八種選擇，合起來便有六十四卦。例如下乾上坤，先念上面的地，再念下面的天，就是地天泰。</p>
 <p>試著把乾為天最下方的初九改成陰爻。下卦就從乾變成巽，上卦仍是乾，於是得到天風姤。改變前稱本卦，改變後稱變卦。</p>
 <a href="#lab" class="btn" onclick="code=63;historyCodes=[]">動手試一試 →</a>`
 if(i===3)return `<p>〈上下經卦名次序歌〉依照文王卦序編排。每句七字，先背上經，再從咸、恆開始背下經。</p>${chant()}`
 if(i===4)return `${lesson()}`
 if(i===8)return plumLesson()
 if(i>=9)return furtherLesson(i+1)
 return advanced(i)
}
