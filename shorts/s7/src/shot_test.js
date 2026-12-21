const { chromium } = require('playwright'); const { spawn } = require('child_process');
(async () => { const srv = spawn('python3', ['-m', 'http.server', '8124'], { cwd: __dirname + '/..', stdio: 'ignore' }); await new Promise(r => setTimeout(r, 700));
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const p = await b.newPage({ viewport: { width: 540, height: 960 } });
  p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('http://localhost:8124/web/' + process.argv[2]); await p.waitForFunction('window.READY', null, { timeout: 60000 });
  console.log(JSON.stringify(await p.evaluate('window.NAMES')).slice(0, 900)); await p.screenshot({ path: 'build/test.png' }); await b.close(); srv.kill(); })();
