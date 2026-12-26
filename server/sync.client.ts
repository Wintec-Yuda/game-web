// Skrip peramban: menyamakan localStorage dengan database di server.
// Berjalan sinkron di <head> supaya data sudah siap sebelum game membacanya.
(() => {
  const MINE = /^(warna-ceria|kuas-ajaib|roket-hitung|balon-huruf|lab-warna|dunia-boneka|capit-boneka|jalan-hitung|warung-monster|pabrik-angka)-/;
  const store = window.localStorage;
  const setItem = Storage.prototype.setItem;
  const removeItem = Storage.prototype.removeItem;
  const send = (method: string, key: string, body?: string) => {
    fetch(`/api/store/${encodeURIComponent(key)}`, { method, body, keepalive: true }).catch(() => {});
  };

  try {
    const request = new XMLHttpRequest();
    request.open("GET", "/api/store", false);
    request.send();
    if (request.status !== 200) return;
    const server: Record<string, string> = JSON.parse(request.responseText);

    // Data lama yang baru ada di peramban diunggah sekali ke server.
    for (let i = 0; i < store.length; i++) {
      const key = store.key(i);
      if (key && MINE.test(key) && !(key in server)) send("PUT", key, store.getItem(key) ?? "");
    }
    // Selebihnya, isi server yang menang.
    for (const key in server) setItem.call(store, key, server[key]);

    Storage.prototype.setItem = function (key: string, value: string) {
      setItem.call(this, key, value);
      if (this === store && MINE.test(key)) send("PUT", key, String(value));
    };
    Storage.prototype.removeItem = function (key: string) {
      removeItem.call(this, key);
      if (this === store && MINE.test(key)) send("DELETE", key);
    };
  } catch {
    // Server tidak ada: game tetap memakai localStorage biasa.
  }
})();
