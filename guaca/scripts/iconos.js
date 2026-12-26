// Genera los PNG del icono desde web/img/icono.svg. Uso: node scripts/iconos.js (necesita Playwright)
const { chromium } = require('playwright'), fs = require('fs'), dir = __dirname + '/../web/img/';
(async () => {
  const b = await chromium.launch(), p = await b.newPage(), svg = fs.readFileSync(dir + 'icono.svg', 'utf8');
  // maskable: Android recorta en círculo, por eso el dibujo va al 80%
  for (const [n, s, k] of [['icono-32', 32, 1], ['icono-180', 180, 1], ['icono-192', 192, 1], ['icono-512', 512, 1], ['icono-maskable', 512, .8]]) {
    await p.setViewportSize({ width: s, height: s });
    await p.setContent(`<style>body{margin:0;background:#ffc21a;overflow:hidden}svg{display:block;width:${s * k}px;height:${s * k}px;margin:${s * (1 - k)}px auto 0}</style>${svg}`);
    await p.screenshot({ path: dir + n + '.png' });
  }
  await b.close();
})();
