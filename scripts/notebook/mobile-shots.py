"""Schermate mobile (390x844 @2x) dei siti live, via Chrome headless. Rifiuta i banner cookie.
uso: python3 scripts/notebook/mobile-shots.py <cartella-uscita>"""
import asyncio, json, base64, subprocess, sys, tempfile, time, urllib.request, websockets
OUT = sys.argv[1]
SITES = {'vibesout': 'https://vibesout.com', 'mopass': 'https://mopass.app', 'tropicalontour': 'https://tropicalontour.com',
         'dottordifonza': 'https://dottordifonza.com', 'budokan': 'https://karatecampobasso.it'}
UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1'
CLICK = """(()=>{for(const b of document.querySelectorAll('button,a')){const t=(b.textContent||'').trim().toLowerCase();if(['rifiuta','rifiuta tutto','rifiuta i non necessari','solo necessari'].includes(t)){b.click();return t}}return ''})()"""
async def main():
    p = subprocess.Popen(['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '--headless=new', '--remote-debugging-port=9333', '--user-data-dir=' + tempfile.mkdtemp(), '--hide-scrollbars', 'about:blank'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try:
        for _ in range(50):
            try: tabs = json.load(urllib.request.urlopen('http://127.0.0.1:9333/json')); break
            except Exception: time.sleep(.2)
        for name, url in SITES.items():
            async with websockets.connect(next(t for t in tabs if t['type'] == 'page')['webSocketDebuggerUrl'], max_size=2**28) as ws:
                n = 0
                async def call(m, **a):
                    nonlocal n; n += 1; await ws.send(json.dumps({'id': n, 'method': m, 'params': a}))
                    while True:
                        r = json.loads(await ws.recv())
                        if r.get('id') == n: return r.get('result', {})
                await call('Emulation.setDeviceMetricsOverride', width=390, height=844, deviceScaleFactor=2, mobile=True)
                await call('Emulation.setUserAgentOverride', userAgent=UA); await call('Emulation.setTouchEmulationEnabled', enabled=True)
                await call('Page.navigate', url=url); await asyncio.sleep(7)
                print(name, (await call('Runtime.evaluate', expression=CLICK, returnByValue=True)).get('result', {}).get('value')); await asyncio.sleep(1.5)
                shot = await call('Page.captureScreenshot', format='png'); open(f'{OUT}/{name}.png', 'wb').write(base64.b64decode(shot['data']))
    finally: p.terminate()
asyncio.run(main())
