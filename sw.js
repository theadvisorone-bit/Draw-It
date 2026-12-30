// uses the internet first, and the saved copy when offline
const C='drawit-v6';
onfetch=e=>{if(e.request.method!=='GET'||!e.request.url.startsWith('http'))return;
  e.respondWith(fetch(e.request).then(r=>{if(r.ok){const c=r.clone();caches.open(C).then(x=>x.put(e.request,c))}return r}).catch(()=>caches.match(e.request)))};
// save everything on first visit so the app works offline
const FILES=[
 "https://cdn.jsdelivr.net/npm/dejavu-fonts-ttf@2.37.3/ttf/DejaVuSans-Bold.ttf",
 "https://cdn.jsdelivr.net/npm/@fontsource/amiri@5/files/amiri-arabic-700-normal.woff",
 "https://cdn.jsdelivr.net/npm/@fontsource/cairo@5/files/cairo-arabic-700-normal.woff",
 "https://cdn.jsdelivr.net/npm/@fontsource/lateef@5/files/lateef-arabic-700-normal.woff",
 "https://cdn.jsdelivr.net/npm/@fontsource/reem-kufi@5/files/reem-kufi-arabic-700-normal.woff",
 "https://cdn.jsdelivr.net/npm/@fontsource/anton@5/files/anton-latin-400-normal.woff",
 "https://cdn.jsdelivr.net/npm/@fontsource/archivo-black@5/files/archivo-black-latin-400-normal.woff",
 "https://cdn.jsdelivr.net/npm/@fontsource/stardos-stencil@5/files/stardos-stencil-latin-700-normal.woff",
 "https://cdn.jsdelivr.net/npm/@fontsource/allerta-stencil@5/files/allerta-stencil-latin-400-normal.woff",
 "https://cdn.jsdelivr.net/npm/@fontsource/black-ops-one@5/files/black-ops-one-latin-400-normal.woff",
 "https://cdn.jsdelivr.net/npm/@fontsource/bebas-neue@5/files/bebas-neue-latin-400-normal.woff",
 "https://cdn.jsdelivr.net/npm/@fontsource/oswald@5/files/oswald-latin-700-normal.woff",
 "https://cdn.jsdelivr.net/npm/@fontsource/poppins@5/files/poppins-latin-700-normal.woff",
 "https://cdn.jsdelivr.net/npm/@fontsource/roboto@5/files/roboto-latin-900-normal.woff",
 "https://cdn.jsdelivr.net/npm/@fontsource/montserrat@5/files/montserrat-latin-800-normal.woff",
 "https://cdn.jsdelivr.net/npm/@fontsource/playfair-display@5/files/playfair-display-latin-700-normal.woff",
 "https://cdn.jsdelivr.net/npm/@fontsource/merriweather@5/files/merriweather-latin-700-normal.woff",
 "https://cdn.jsdelivr.net/npm/@fontsource/lobster@5/files/lobster-latin-400-normal.woff",
 "https://cdn.jsdelivr.net/npm/@fontsource/pacifico@5/files/pacifico-latin-400-normal.woff",
 "https://cdn.jsdelivr.net/npm/@fontsource/dancing-script@5/files/dancing-script-latin-700-normal.woff",
 "https://cdn.jsdelivr.net/npm/opentype.js@1.3.4/dist/opentype.min.js",
 "./",
 "index.html",
 "app.js",
 "corel.js",
 "manifest.json",
 ];
oninstall=e=>{skipWaiting();e.waitUntil(caches.open(C).then(c=>Promise.allSettled(FILES.map(f=>c.add(f)))))};
onactivate=e=>e.waitUntil(clients.claim());
