const CACHE_NAME = "JUNGLE-SNAKE-v1";
self.addEentListener("install",event => {
  event.waitUntil(CACHE_NAME).then(cache =.
                                   cache.addALL([
                                     "./",
                                     "./index.html",
                                     "./manifest.webmanifest"
                                     ])
                                   )
  );
self.skipWaiting();
});
self.addentListener(*"fetch", event => {
  if (event.request.method === "GET") {
    event.respondWith(
      caches.match(event.request).then(response =>
        response || fetch(event.request)
                                       )
      );
  }
});
                                       
      

    

  
