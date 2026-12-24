// Opens web/index.html in headless Chromium (SwiftShader) with every file served straight from this project through
// Playwright routing (http://s8.local/...): no http.server, no port, so several renders (three authors) can run at once
// without one page loading another project's files.  Used by render.js and render_range.js.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.glb': 'model/gltf-binary',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.otf': 'font/otf', '.ttf': 'font/ttf', '.wav': 'audio/wav', '.bin': 'application/octet-stream' };
async function openPage(W, H, query = '') {
  if (process.env.PULL) query += '&pull=' + process.env.PULL;
  if (process.env.TEST) query += '&test=' + process.env.TEST; // r8 engine tests (web/test/<name>.js)
  if (process.env.LENS) query += '&lens=' + process.env.LENS + (process.env.LENSK ? '&lensk=' + process.env.LENSK : ''); // r8 lens preview
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: W, height: H } });
  const stats = { errors: 0, warnings: 0 };
  await page.route('http://s8.local/**', r => {
    const u = new URL(r.request().url()), fp = path.join(ROOT, decodeURIComponent(u.pathname));
    if (!fp.startsWith(ROOT) || !fs.existsSync(fp) || !fs.statSync(fp).isFile()) return r.fulfill({ status: 404, body: 'not found' });
    r.fulfill({ body: fs.readFileSync(fp), contentType: TYPES[path.extname(fp).toLowerCase()] || 'application/octet-stream' });
  });
  page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') { stats[m.type() === 'error' ? 'errors' : 'warnings']++; console.log('[page]', m.text()); } });
  page.on('pageerror', e => { stats.errors++; console.log('[pageerror]', e.message); });
  await page.goto(`http://s8.local/web/index.html?w=${W}&h=${H}${query}`);
  await page.waitForFunction('window.READY === true', null, { timeout: 180000 });
  // s17 verify: the ground textures (E.tex = TextureLoader.load, not awaited by the build) can still be in flight at READY: a page's
  // first frames then rendered without them (#17 frame 2721: the bus-stop sidewalk dark). Wait until nothing is loading.
  await page.waitForLoadState('networkidle', { timeout: 120000 }).catch(() => {});
  const grab = async t => Buffer.from(await page.evaluate(t => { window.renderFrame(t); return document.getElementById('out').toDataURL('image/jpeg', 0.92).split(',')[1]; }, t), 'base64');
  return { browser, page, grab, stats, ROOT };
}
module.exports = { openPage, ROOT };
