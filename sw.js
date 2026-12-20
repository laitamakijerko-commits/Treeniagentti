const CACHE="treeniagentti-offline-v1";

self.addEventListener("install",event=>{
 event.waitUntil(
  caches.open(CACHE).then(cache=>
   cache.addAll(["./","./index.html"])
  )
 );
 self.skipWaiting();
});

self.addEventListener("activate",event=>{
 event.waitUntil(
  Promise.all([
   caches.keys().then(keys=>
    Promise.all(
     keys.filter(k=>
      k.startsWith("treeniagentti-offline-")&&
      k!==CACHE
     ).map(k=>caches.delete(k))
    )
   ),
   self.clients.claim()
  ])
 );
});

self.addEventListener("fetch",event=>{
 if(event.request.method!=="GET")return;

 const url=new URL(event.request.url);

 if(url.origin!==self.location.origin)return;

 event.respondWith(
  (async()=>{
   const cached=await caches.match(event.request);
   if(cached)return cached;

   try{
    return await fetch(event.request);
   }catch(error){
    if(event.request.mode==="navigate"){
     const fallback=await caches.match("./index.html");
     if(fallback)return fallback;
    }
    return Response.error();
   }
  })()
 );
});
