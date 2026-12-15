const mobileIcons={
 home:'M3 10L12 3L21 10V21H15V14H9V21H3Z',
 list:'M3 5H10M14 5H21M3 12H21M3 19H10M14 19H21',
 me:'M8 7a4 4 0 1 0 8 0a4 4 0 1 0-8 0M4 21v-2a8 6 0 0 1 16 0v2Z'
}
Object.assign(paths,mobileIcons)
const bottomBar=document.createElement('div')
bottomBar.className='dock'
bottomBar.setAttribute('role','navigation')
bottomBar.setAttribute('aria-label','手機導覽')
bottomBar.innerHTML=[['home','首頁','home'],['learn','學堂','book'],['cast','起卦','cast'],['list','查卦','list'],['me','我的','me']].map(([href,text,key])=>`<a href="#${href}">${href==='cast'?'<img src="icon-192.png" alt="">':icon(key)}${text}</a>`).join('')
document.body.append(bottomBar)
function highlightTab(){
 const key=location.hash.slice(1).split('/')[0]
 const tab=({read:'list',quiz:'learn',saved:'me',journal:'me',about:'me',daily:'home'})[key]||key||'home'
 for(const a of bottomBar.children){
  if(a.hash==='#'+tab)a.setAttribute('aria-current','page')
  else a.removeAttribute('aria-current')
 }
}
window.addEventListener('hashchange',highlightTab)
highlightTab()
const personalLinks=[['journal','我的卦記','查看筆記與匯出備份'],['saved','我的收藏','重讀收藏的卦象'],['quiz','測驗成績','查看章節進度'],['daily','每日一卦','閱讀與練習'],['lab','卦象實驗室','變爻與爻位分析']]
function settingsPage(){
 return `<section class="wrap section course">${title('我的易境')}
 <div class="reading"><h4>閱讀設定</h4>
 <div class="pref-line"><label for="theme">外觀</label><select id="theme"><option value="light">宣紙白</option><option value="dark">夜墨綠</option><option value="auto">跟隨系統</option></select></div>
 <div class="pref-line"><label for="size">內文字級</label><select id="size"><option value="1">標準</option><option value="1.15">大</option><option value="1.3">特大</option></select></div>
 <blockquote>一爻知天地</blockquote><p>從陰陽的變化，讀懂易經的智慧。</p>
 ${birthSettings()}
 <h4>個人空間</h4>${personalLinks.map(([url,name,info])=>`<a class="quiz-row" href="#${url}">${name}<small>${info} →</small></a>`).join('')}
 <h4>安裝與離線</h4><div class="guide"><div class="app-label"><img src="icon-192.png" width="52" alt="">易境 · 易經互動研習</div>
 <p id="offline-state" role="status"></p>
 <button id="install" class="btn" hidden>安裝易境</button>
 <p id="install-help">iPhone 或 iPad 可用 Safari 開啟本站，點「分享」再選「加入主畫面」。Android 可在 Chrome 選單選擇「安裝應用程式」或「加到主畫面」。</p>
 <p>首次連網完成下載後，即可離線閱讀、起卦、測驗及寫卦記。外部網站需要網路。不同瀏覽器或主畫面 App 的卦記可能分開保存，切換前請先匯出。</p>
 <button id="check-update" class="more" hidden>檢查更新</button></div></div></section>`
}
let prefs={theme:'light',size:'1'}
try{Object.assign(prefs,JSON.parse(localStorage.getItem('yijing.reading')||'{}'))}catch{}
const systemDark=matchMedia('(prefers-color-scheme: dark)')
function applyReading(){
 const dark=prefs.theme==='dark'||(prefs.theme==='auto'&&systemDark.matches)
 document.documentElement.classList.toggle('night',dark)
 document.documentElement.style.setProperty('--read-size',['1','1.15','1.3'].includes(prefs.size)?prefs.size:'1')
 $('meta[name=theme-color]').content=dark?'#132321':'#194e47'
}
applyReading()
systemDark.addEventListener('change',applyReading)
let installRequest,registration,offlineState='準備離線資料中…'
function setupPreferences(){
 if(!$('#offline-state'))return
 bindBirth()
 for(const key of ['theme','size']){
  const el=$('#'+key)
  el.value=prefs[key]
  el.onchange=()=>{
   prefs[key]=el.value
   applyReading()
   try{localStorage.setItem('yijing.reading',JSON.stringify(prefs))}catch{}
  }
 }
 const installed=matchMedia('(display-mode: standalone)').matches||navigator.standalone
 $('#offline-state').textContent=offlineState
 $('#install-help').hidden=!!installed
 $('#install').hidden=!!installed||!installRequest
 $('#install').onclick=async()=>{
  const req=installRequest
  if(!req)return
  installRequest=null
  await req.prompt()
  setupPreferences()
 }
 $('#check-update').hidden=!registration
 $('#check-update').onclick=async()=>{
  try{
   await registration.update()
   offlineState=registration.waiting?'新版本已就緒。':registration.installing?'正在下載更新…':'已完成檢查，尚無新版本。'
   if(registration.waiting)offerUpdate(registration.waiting)
  }catch{offlineState='無法檢查更新，請確認網路連線。'}
  setupPreferences()
 }
}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installRequest=e;setupPreferences()})
window.addEventListener('appinstalled',()=>{installRequest=null;setupPreferences()})
function offerUpdate(worker){
 if($('#upgrade'))return
 const notice=document.createElement('aside')
 notice.id='upgrade'
 notice.innerHTML='<span>易境有新版本，更新會重新載入頁面。</span><button>稍後</button><button>更新</button>'
 notice.querySelector('button').onclick=()=>notice.remove()
 notice.lastElementChild.onclick=()=>{
  navigator.serviceWorker.addEventListener('controllerchange',()=>location.reload(),{once:true})
  worker.postMessage('activate')
 }
 document.body.append(notice)
}
async function prepareApp(){
 if(location.protocol==='file:'){offlineState='目前是本機檔案。安裝請使用線上版。';return}
 if(!('serviceWorker' in navigator)){offlineState='這個瀏覽器未提供離線功能。';return}
 try{
  registration=await navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'})
  const watch=worker=>{
   if(!worker)return
   worker.addEventListener('statechange',()=>{
    if(worker.state==='installed'&&navigator.serviceWorker.controller)offerUpdate(worker)
    if(worker.state==='redundant')offlineState='離線下載未完成，請連網重試。'
    setupPreferences()
   })
  }
  if(registration.waiting)offerUpdate(registration.waiting)
  watch(registration.installing)
  registration.addEventListener('updatefound',()=>watch(registration.installing))
  await navigator.serviceWorker.ready
  offlineState='離線資料已就緒，可在沒有網路時開啟。'
 }catch{offlineState='離線下載未完成，請連網重試。'}
 setupPreferences()
}
prepareApp()

// Render an independent, shareable card without copying form data or private notes.
function drawShare(origin,next,moving){
 const canvas=document.createElement('canvas')
 canvas.width=1080;canvas.height=1350
 const g=canvas.getContext('2d'),green='#164a43',gold='#946732',red='#b3442d',paper='#faf3e2'
 g.fillStyle=paper;g.fillRect(0,0,1080,1350)
 let seed=21
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 function write(text,x,y,size,ink=green,type='Song'){
  g.font=size+'px '+type+', serif'
  g.textAlign='center';g.fillStyle=ink;g.fillText(text,x,y)
 }
 g.fillStyle='#ce5638';g.beginPath();g.arc(775,1050,85,0,Math.PI*2);g.fill()
 for(let i=0;i<6;i++){
  g.beginPath();g.moveTo(0,1350)
  let ripple=0
  for(let x=0;x<=1080;x+=3){
   ripple=ripple*.92+rand()*9-4.5
   g.lineTo(x,1050+i*49+Math.sin(x/145+i)*58+Math.sin(x/51+i*2)*17+ripple)
  }
  g.lineTo(1080,1350);g.fillStyle='rgba(20,71,64,'+(.13+i*.09)+')';g.fill()
 }
 g.strokeStyle='#b5935c';g.lineWidth=2;g.strokeRect(32,32,1016,1286)
 for(let i=0;i<54000;i++){g.fillStyle='rgba(97,73,33,.08)';g.fillRect(rand()*1080,rand()*1350,2,2)}
 write('易境',540,116,72,green,'Brush')
 write('—　周 易 研 習　—',540,174,29,gold)
 const pair=moving.length>0
 function column(b,x,label){
  write(label+' · 第 '+num(b)+' 卦',x,263,32,red)
  write(b.name,x,350,64)
  order.forEach((j,k)=>{
   g.fillStyle=moving.includes(j)?red:green
   const y=403+k*49
   if(b.code>>j&1)g.fillRect(x-148,y,296,24)
   else{g.fillRect(x-148,y,126,24);g.fillRect(x+22,y,126,24)}
  })
 }
 column(origin,pair?302:540,'本卦')
 if(pair){
  column(next,778,'變卦')
  order.forEach((j,k)=>write(moving.includes(j)?'→':'·',540,428+k*49,36,moving.includes(j)?red:gold))
 }
 write(pair?'動爻　'+[...moving].reverse().map(j=>origin.lines[j].slice(0,2)).join('、'):'六 爻 皆 靜',540,754,34,red)
 const text=origin.gloss[0]
 const n=Math.ceil(text.length/22),width=Math.ceil(text.length/n)
 for(let i=0;i<n;i++)write(text.slice(i*width,(i+1)*width),540,831+i*58,40)
 write('twsam.github.io/yijing',540,1280,33,paper,'Georgia')
 return canvas
}
async function shareCard(origin,next,moving){
 const dialog=document.createElement('dialog')
 dialog.className='note-dialog share-dialog'
 dialog.innerHTML=`<div class="between"><h4>分享卦象</h4><button>關閉 ×</button></div>
 <p>僅含卦象、動爻與本卦導讀，不含卦記或外應。</p>
 <div class="image-box">製作圖片中…</div><div class="quiz-actions"><a class="btn" hidden>下載 PNG</a><button class="btn light" hidden>分享圖片</button></div><small role="status"></small>`
 main.append(dialog)
 let objectURL
 dialog.querySelector('button').onclick=()=>dialog.close()
 dialog.onclose=()=>{if(objectURL)URL.revokeObjectURL(objectURL);dialog.remove()}
 dialog.showModal()
 const status=dialog.querySelector('small')
 try{
  await Promise.all([document.fonts.load('64px Song'),document.fonts.load('72px Brush')])
  const canvas=drawShare(origin,next,moving)
  const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'))
  if(!dialog.open||!dialog.isConnected)return
  objectURL=URL.createObjectURL(blob)
  const img=new Image()
  img.alt='易境 · '+origin.name
  img.src=objectURL
  dialog.querySelector('.image-box').replaceChildren(img)
  const a=dialog.querySelector('a')
  a.download='易境-'+origin.name+(moving.length?'-'+next.name:'')+'.png'
  a.href=objectURL;a.hidden=false
  const share=dialog.querySelector('.quiz-actions button')
  const data={files:[new File([blob],a.download,{type:'image/png'})]}
  if(navigator.canShare?.(data)){
   share.hidden=false
   share.onclick=async()=>{
    try{await navigator.share(data)}catch(e){if(e.name!=='AbortError')status.textContent='無法開啟分享，請下載圖片後分享。'}
   }
  }else status.textContent='下載或長按圖片保存，再用通訊軟體分享。'
 }catch{status.textContent='圖片製作失敗，請重新開啟。'}
}

window.onhashchange=route
route()
