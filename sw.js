// Bump RELEASE with every deployment, including asset-only fixes.
const RELEASE='1.10.1'
const prefix='twsam-yijing-'
const cacheName=prefix+RELEASE
const root=self.registration.scope

self.addEventListener('install',event=>event.waitUntil((async()=>{
 const html=await fetch(root+'?release='+RELEASE,{cache:'reload'})
 if(!html.ok)throw Error('Missing index')
 const markup=await html.clone().text()
 if(!markup.includes('v'+RELEASE+' ·'))throw Error('Release not published yet')
 const assets=[...markup.matchAll(/<(?:link|script) [^>]*?(?:href|src)="([^"]+)"/g)].map(m=>m[1])
 const cache=await caches.open(cacheName)
 await cache.addAll(assets.map(url=>new Request(url,{cache:'reload'})))
 const css=await cache.match(assets.find(url=>url.startsWith('style.css')))
 const media=[...(await css.text()).matchAll(/url\(([\w.]+(?:\?v=\w+)?)\)/g)].map(m=>m[1])
 await cache.addAll([...new Set([...media,'icon-512.png'])].map(url=>new Request(url,{cache:'reload'})))
 await cache.put(root,html)
})()))
self.addEventListener('message',event=>{
 if(event.data==='activate')event.waitUntil(self.skipWaiting())
})
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==cacheName)await caches.delete(key)
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 const req=event.request
 if(req.method!=='GET'||!req.url.startsWith(root))return
 const url=req.url.split('?')[0]
 const key=req.mode==='navigate'&&(url===root||url===root+'index.html')?root:req
 event.respondWith(caches.open(cacheName).then(async cache=>(await cache.match(key))||fetch(req)))
})
