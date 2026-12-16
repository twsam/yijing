// Run from the repo root, optionally passing a deployed URL.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const url=process.argv[2]||require('node:url').pathToFileURL(require('node:path').resolve('index.html')).href
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
  const p=await b.newPage({isMobile:true,hasTouch:true})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(4500)
  await p.goto(url+'#cast')
  await p.evaluate(()=>document.fonts.ready)
  console.log(await p.locator('.release').innerText())
  for(const [width,height] of [[320,568],[390,844],[430,932],[667,375]]){
   await p.setViewportSize({width,height})
   await p.emulateMedia({reducedMotion:width===390?'no-preference':'reduce'})
   for(const [idx,key] of ['y','c'].entries()){
    await p.evaluate(()=>location.hash='cast')
    await p.locator('.methods button').nth(idx).tap()
    await p.waitForSelector('.toss:focus')
    if(width===390)await p.waitForTimeout(650)
    const btn=p.locator('.toss'),box=await btn.boundingBox()
    const x=box.x+box.width/2,y=box.y+box.height/2
    const dock=await p.locator('.dock').boundingBox()
    assert(box.y>0&&box.y+box.height<dock.y)
    if(height>=568)assert((await p.locator('.throw').first().boundingBox()).y>=0)
    for(let n=0;n<6;n++){
     assert.equal(await p.locator('.cast-steps .done').count(),n)
     assert.equal(await p.locator('.throw:not(.blank)').count(),n)
     assert.equal(await btn.innerText(),'起第'+'一二三四五六'[n]+'爻')
     assert.deepEqual(await btn.boundingBox(),box)
     await p.touchscreen.tap(x,y)
    }
    await p.waitForSelector('.reading .panel:focus')
    assert.match(p.url(),new RegExp('#cast/'+key+'[6789]{6}$'))
    if(width===390)await p.waitForTimeout(650)
    const result=await p.locator('.reading .panel:focus').boundingBox()
    assert(result.y<dock.y&&result.y+result.height>0)
    for(const position of [0,1]){
     const recast=p.locator('.recast').nth(position)
     await recast.evaluate(el=>el.scrollIntoView({block:'center'}))
     await recast.tap()
     await p.waitForSelector('.toss:focus')
     if(width===390)await p.waitForTimeout(650)
     assert.equal(await p.locator('.methods button').nth(idx).getAttribute('aria-pressed'),'true')
     assert.equal(await p.locator('.cast-steps .done').count(),0)
     assert.equal(await p.locator('.throw.blank').count(),6)
     assert.equal(await btn.innerText(),'起第一爻')
     assert.deepEqual(await btn.boundingBox(),box)
     for(let n=0;n<6;n++)await p.touchscreen.tap(x,y)
     await p.waitForSelector('.reading .panel:focus')
     assert.match(p.url(),new RegExp('#cast/'+key+'[6789]{6}$'))
     if(width===390)await p.waitForTimeout(650)
    }
    console.log(width,height,key,'3 rounds at',x,y)
   }
  }
  await p.evaluate(()=>location.hash='cast')
  await p.tap('.methods button:first-child')
  await p.tap('.toss')
  await p.tap('.ritual-panel .again')
  assert.equal(await p.locator('.throw.blank').count(),6)
  for(const [method,focus] of [['plum','.plum-tabs button'],['manual','.manual']]){
   await p.tap('.extras a[href="#cast/'+method+'"]')
   await p.waitForSelector(focus+':focus')
   await p.evaluate(()=>location.hash='cast')
  }
  assert.deepEqual(errors,[])
  console.log('PASS')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
