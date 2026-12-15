const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),assert=require('assert')
// Run from the repository root with Playwright and Chrome installed.
const server=http.createServer((req,res)=>{
 const name=req.url.split('?')[0].replace(/^\/yijing\//,'')||'index.html'
 if(!/^[\w.-]+$/.test(name)||!fs.existsSync(name)||!fs.statSync(name).isFile()){res.writeHead(404);return res.end()}
 res.setHeader('Content-Type',({js:'application/javascript',css:'text/css',html:'text/html',png:'image/png',woff2:'font/woff2',webmanifest:'application/manifest+json'})[name.split('.').pop()])
 const buf=fs.readFileSync(name)
 res.end(buf)
})
;(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 const url=process.argv[2]||'http://127.0.0.1:'+server.address().port+'/yijing/'
 const b=await chromium.launch({channel:'chrome'})
 try{
 const c=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
 const p=await c.newPage(),errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
 p.on('requestfailed',r=>console.log('fail',r.url()))
 p.setDefaultTimeout(9000)
 await p.goto(url+'#me')
 console.log(await p.locator('.release').innerText())
 await p.waitForFunction(()=>navigator.serviceWorker.controller&&document.querySelector('#offline-state').innerText.includes('就緒'),null,{timeout:25000})
 await c.setOffline(true)
 await p.reload()
 await p.selectOption('#birth-hour','1')
 await p.click('#birth-save')
 await p.reload()
 assert.equal(await p.inputValue('#birth-hour'),'1')
 const go=async hash=>{await p.evaluate(h=>location.hash=h,hash)}
 await go('cast/plum')
 for(const [mode,count] of [['d',2],['t',3],['a',1],['u',0],['w',0]]){
  await p.click('[data-mode='+mode+']')
  assert.equal(await p.isVisible('#random-report'),!!count)
  if(!count)continue
  const inputs=p.locator('#numbers input'),first=inputs.first()
  assert.equal(await inputs.count(),count)
  assert(await p.isDisabled('.plum-form .btn'))
  await p.click('#random-report')
  assert(await inputs.evaluateAll(xs=>xs.every(x=>Number.isInteger(+x.value)&&+x.value>=1&&+x.value<=99)))
  assert.equal(await first.getAttribute('maxlength'),'2')
  for(const bad of ['0','00','-1','01','x','']){
   await first.fill(bad)
   assert(await p.isDisabled('.plum-form .btn'))
  }
  await first.evaluate(el=>{
   const clipboardData=new DataTransfer()
   clipboardData.setData('text/plain','100')
   el.dispatchEvent(new ClipboardEvent('paste',{clipboardData,bubbles:true,cancelable:true}))
  })
  assert((await p.innerText('#report-error')).includes('未貼上'))
  for(const good of ['1','99']){
   await first.fill(good)
   assert(await p.isEnabled('.plum-form .btn'))
  }
  await first.evaluate(el=>{el.value='100';el.dispatchEvent(new Event('input',{bubbles:true}))})
  assert(await p.isDisabled('.plum-form .btn'))
  await p.click('#random-report')
  assert(await p.isEnabled('.plum-form .btn'))
 }
 await go('learn/13')
 await p.waitForSelector('.practice-link')
 assert((await p.innerText('.reading')).includes('火澤睽'))
 await go('me')
 await p.waitForSelector('#birth-hour')

 let saved
 for(const [k,inputs,up,low,line] of [['u',[],2,6,6],['d',['10','15'],2,7,5],['t',['10','15','12'],2,7,6],['w',['今日宜出行？'],2,3,3],['a',['2'],2,8,2]]){
 for(const h of [0,1]){
 await go('cast/plum')
 await p.click('[data-mode='+k+']')
 await p.fill('[type=date]','2026-12-16')
 await p.fill('[type=time]','05:51')
 assert(!await p.isChecked('#use-birth'))
 if(h)await p.check('#use-birth')
 for(let i=0;i<inputs.length;i++)await p.locator('#numbers input,#numbers textarea').nth(i).fill(inputs[i])
 await p.click('.plum-form .btn')
 await p.waitForSelector('.plum-info')
 const data=await p.evaluate(()=>{const d=furtherData(location.hash.slice(6));return [d.upper,d.lower,d.line,d.kind,d.personal]})
 console.log(p.url(),data)
 assert.deepEqual(data,[up,low,(line+h-1)%6+1,k,!!h])
 await p.locator('.copy-ai').first().click()
 const txt=await p.inputValue('.copy-settings [readonly]')
 assert(!txt.includes('子時')&&!txt.includes('今日宜出行')&&txt.includes('應期參考日期')&&txt.includes('出生時支')===!!h)
 await p.click('.copy-settings .cancel')
 if(k==='w'&&h){
 saved=p.url()
 await p.locator('.note-btn').first().click()
 await p.click('.note-dialog button[type=submit]')
 await p.waitForSelector('.entry')
 assert(!await p.evaluate(()=>JSON.stringify(readJournal()).includes('今日宜出行')))
 }
 }}
 await go('me')
 await p.click('#birth-clear')
 assert.equal(await p.evaluate(()=>birthHour()),0)
 await p.goto(saved);await p.reload();await p.waitForSelector('.plum-info')
 assert((await p.innerText('.plum-info')).includes('第 4 爻動'))
 await go('learn/13');await p.click('.practice-link .btn');await p.waitForSelector('.choices')
 assert.equal(await p.evaluate(()=>bank(13).length),7)
 for(const width of [320,390,1280]){
 await p.setViewportSize({width,height:844})
 for(const hash of ['me','learn/13','quiz/13','cast/plum']){
 await go(hash);await p.waitForTimeout(120)
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),hash+' overflow '+width)
 }}
 assert(!errors.length);console.log('PASS')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close())
