const root=self.registration.scope
const prefix='sunskip-'+new URL(root).pathname+'-'
const cacheName=prefix+'0a7aa454a4850cb8'
const files=['index.html','app.webmanifest','icon-48.png','icon-180.png','icon-192.png','icon-512.png']
const url=name=>new URL(name,root).href
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const bucket=await caches.open(cacheName)
 await Promise.all(files.map(async name=>{
  const response=await fetch(url(name)+'?release=0a7aa454a4850cb8',{cache:'no-store'})
  if(!response.ok)throw Error('Missing '+name)
  if(name==='index.html'){
   const digest=await crypto.subtle.digest('SHA-256',await response.clone().arrayBuffer())
   if(Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('')!=='fd8065195139b999f7f4ed231a34987a43f2a277f1bbc857a9afaf5796bde8cf')throw Error('Unexpected game version')
  }
  await bucket.put(url(name),response)
 }))
 await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==cacheName)await caches.delete(key)
 await self.clients.claim()
})()))
self.addEventListener('message',event=>{
 if(event.data==='check')event.waitUntil((async()=>{
  const keys=(await (await caches.open(cacheName)).keys()).map(r=>r.url)
  event.ports[0].postMessage(files.every(n=>keys.includes(url(n)))?'ready':'missing')
 })())
})
self.addEventListener('fetch',event=>{
 const req=event.request,u=new URL(req.url)
 if(req.method!=='GET'||!req.url.startsWith(root))return
 const name=u.pathname.slice(new URL(root).pathname.length)||'index.html'
 if(!files.includes(name))return
 event.respondWith((async()=>{
  const bucket=await caches.open(cacheName)
  const hit=await bucket.match(url(name))
  return hit||fetch(req)
 })())
})
