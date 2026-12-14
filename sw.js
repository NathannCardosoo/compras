const nomeCache = "contador-v1";

const arquivos = [
    "./",
    "./compras.html",
    "./compras.css",
    "./compras.js",
    "./manifest.json",
    "./icons/icon-192.png",
    "./icons/icon-512.png"
];

self.addEventListener("install", function (evento) {

    evento.waitUntil(
        caches.open(nomeCache).then(function (cache) {
            return cache.addAll(arquivos);
        })
    );

});

self.addEventListener("fetch", function (evento) {

    if (evento.request.method !== "GET") {
        return;
    }

    evento.respondWith(
        caches.match(evento.request).then(function (resposta) {
            return resposta || fetch(evento.request);
        })
    );

});

if ("serviceWorker" in navigator) {

    navigator.serviceWorker.register("./sw.js")

    .then(function () {
        console.log("Service Worker registrado!");
    })

    .catch(function (erro) {
        console.log("Erro ao registrar:", erro);
    });

}