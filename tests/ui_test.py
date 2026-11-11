"""End-to-end UI test (Playwright): examples, linking, link editor, undo, download, v2 migration.
   pip install playwright && playwright install chromium && python3 tests/ui_test.py"""
import asyncio, zipfile, json, sys
from playwright.async_api import async_playwright
import os
HERE = os.path.dirname(os.path.abspath(__file__))
URL = 'file://' + os.path.join(HERE, '..', 'dist', 'index.html')
CHROME = os.environ.get('CHROME')  # optional path to a Chrome/Chromium binary
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
async def center(pg, sel):
    b = await pg.locator(sel).first.bounding_box(); return b['x']+b['width']/2, b['y']+b['height']/2
async def drag_to(pg, a, x2, y2):
    x1,y1 = await center(pg, a)
    await pg.mouse.move(x1,y1); await pg.mouse.down(); await pg.mouse.move((x1+x2)/2,(y1+y2)/2, steps=6); await pg.mouse.move(x2,y2, steps=6); await pg.mouse.up(); await pg.wait_for_timeout(200)
async def drag(pg, a, b):
    x2,y2 = await center(pg, b); await drag_to(pg, a, x2, y2)
async def proj(pg): return await pg.evaluate("JSON.parse(localStorage.getItem('ros2-nocode-project-v1'))")
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=CHROME, args=['--no-sandbox']) if CHROME else await p.chromium.launch()
        pg = await b.new_page(viewport={'width':1500,'height':920}, accept_downloads=True)
        errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(URL); await pg.wait_for_timeout(600)
        await pg.screenshot(path=HERE + '/out/v3_welcome.png')
        await pg.click('#m-ex'); await pg.click('.tcard >> nth=0'); await pg.wait_for_timeout(500)
        await pg.screenshot(path=HERE + '/out/v3_tour.png')
        # select the monitor's aclient link
        pr = await proj(pg); l = [x for x in pr['links'] if x['role']=='aclient'][0]
        await pg.click(f'.gnode[data-id="{l["node"]}"] .nm'); await pg.click(f'.lrow[data-link="{l["id"]}"]'); await pg.wait_for_timeout(200)
        await pg.screenshot(path=HERE + '/out/v3_link.png')
        await pg.click('.tab[data-tab=interfaces]'); await pg.wait_for_timeout(200); await pg.screenshot(path=HERE + '/out/v3_ifaces.png')
        await pg.click('.tab[data-tab=graph]')
        # PLC example
        await pg.click('#b-templates'); await pg.click('.tcard >> nth=1'); await pg.wait_for_timeout(500)
        await pg.screenshot(path=HERE + '/out/v3_plc.png')
        # build from scratch
        await pg.click('#b-new'); await pg.click('#m-yes'); await pg.wait_for_timeout(200)
        await pg.click('.blk[data-type=custom]'); await pg.wait_for_timeout(200)
        pr = await proj(pg); fn = pr['nodes'][0]
        # drag + output to empty space -> menu -> new service
        await drag_to(pg, f'.port.plus[data-node="{fn["id"]}"][data-dir="out"] .pplus', 1000, 300)
        print('menu visible:', await pg.is_visible('#ctx'))
        await pg.click('#ctx .mi[data-k=service]'); await pg.wait_for_timeout(200)
        # add a modbus driver (auto channels) and link its speed topic into the function node's + input
        await pg.click('.blk[data-type=modbus]'); await pg.wait_for_timeout(300)
        await pg.click('#b-fit'); await pg.wait_for_timeout(200)
        pr = await proj(pg); sp = [c for c in pr['channels'] if c['name'].endswith('/speed')][0]
        await drag(pg, f'.chh[data-ch="{sp["id"]}"][data-side="out"] .pdot', f'.gnode[data-id="{fn["id"]}"] .body')
        pr = await proj(pg)
        print('links:', [(l['role'], [c['name'] for c in pr['channels'] if c['id']==l['channel']][0]) for l in pr['links'] if l['node']==fn['id']])
        # edit sub link: store speed
        sub = [l for l in pr['links'] if l['node']==fn['id'] and l['role']=='sub'][0]
        await pg.click(f'.gnode[data-id="{fn["id"]}"] .nm'); await pg.wait_for_timeout(150)
        await pg.click(f'.lrow[data-link="{sub["id"]}"]'); await pg.wait_for_timeout(150)
        await pg.click('[data-sadd]'); await pg.wait_for_timeout(150)
        await pg.screenshot(path=HERE + '/out/v3_scratch.png')
        pr = await proj(pg); print('sub cfg store:', [l['cfg']['store'] for l in pr['links'] if l['id']==sub['id']][0])
        print('status:', await pg.text_content('#status'))
        # incompatible: try linking service channel to a driver
        srv = [c for c in pr['channels'] if c['kind']=='service'][0]; mb=[n for n in pr['nodes'] if n['type']=='modbus'][0]
        await drag(pg, f'.chh[data-ch="{srv["id"]}"][data-side="out"] .pdot', f'.gnode[data-id="{mb["id"]}"] .body'); print('toast:', await pg.text_content('#toast'))
        # undo
        await pg.keyboard.press('Escape'); n1 = len((await proj(pg))['links']); await pg.keyboard.press('Control+z'); await pg.wait_for_timeout(200); print('undo links', n1, '->', len((await proj(pg))['links']))
        # download tour zip
        await pg.click('#b-templates'); await pg.click('.tcard >> nth=0'); await pg.wait_for_timeout(300)
        async with pg.expect_download() as dl: await pg.click('#b-zip')
        d = await dl.value; path = await d.path(); import shutil; shutil.copy(path, os.path.join(HERE, 'out', 'tour_from_ui.zip')) if os.path.isdir(os.path.join(HERE, 'out')) else None
        z = zipfile.ZipFile(path); print('zip', len(z.namelist()), [n for n in z.namelist() if 'interfaces' in n][:4])
        await pg.click('.tab[data-tab=files]'); await pg.wait_for_timeout(300); await pg.screenshot(path=HERE + '/out/v3_files.png')
        await pg.click('.tab[data-tab=wiring]'); await pg.wait_for_timeout(200)
        await pg.click('#b-templates'); await pg.click('.tcard >> nth=1'); await pg.wait_for_timeout(300); await pg.screenshot(path=HERE + '/out/v3_wiring.png')
        # old v2 project migration
        v2 = json.load(open(os.path.join(HERE, 'fixtures', 'v2_project.nocode.json')))
        await pg.evaluate("p => localStorage.setItem('ros2-nocode-project-v1', JSON.stringify(p))", v2); await pg.reload(); await pg.wait_for_timeout(500)
        pr = await proj(pg); print('migrated v2:', pr['version'], len(pr['nodes']), 'nodes', len(pr['channels']), 'channels', len(pr['links']), 'links; status', await pg.text_content('#status'))
        await pg.screenshot(path=HERE + '/out/v3_migrated.png')
        print('ERRORS', errs); await b.close()
asyncio.run(main())
