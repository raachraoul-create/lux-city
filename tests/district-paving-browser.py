"""Actual game-index screenshots, before/after, with pinned Three/native WebGL.
Run from repo using CHROMIUM, THREE_BUILD and LUX_STREET_OUTPUT.
The baseline is the public release HEAD at design time, not live API.
"""
import json
import os
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
three = Path(os.environ["THREE_BUILD"])
assert (three / "three.module.js").exists()
sdk = (root / "tests/fixtures/multiplayer-sdk.mjs").read_bytes()
class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass
server = ThreadingHTTPServer(("127.0.0.1", 0), partial(Handler, directory=root))
threading.Thread(target=server.serve_forever, daemon=True).start()

import subprocess
from PIL import Image, ImageChops
out=Path(os.environ.get("LUX_STREET_OUTPUT","/tmp/luxstreet-captures"))
out.mkdir(parents=True,exist_ok=True)
baseline="7d04e8d9db4c0347a9dcb079ba0276a671b0d8ab"
base_files={}
for name in ("district-render-v11539.js","district-layout-v11539.js"):
    base_files[name]=subprocess.check_output(["git","show",f"{baseline}:{name}"],cwd=root)
def run(browser, mobile, previous, camera=None, lot_fixture=None):
    viewport={"width":844 if mobile else 1050,"height":390 if mobile else 640}
    ctx=browser.new_context(viewport=viewport,has_touch=mobile)
    def intercepted(route):
        url=route.request.url
        if url.startswith("https://cdn.jsdelivr.net/npm/three@0.180.0/build/"):
            file=three/urlparse(url).path.rsplit("/",1)[-1]
            if file.is_file():
                return route.fulfill(content_type="text/javascript",body=file.read_bytes(),
                                     headers={"Access-Control-Allow-Origin":"*"})
        if url=="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm":
            return route.fulfill(content_type="text/javascript",body=sdk,headers={"Access-Control-Allow-Origin":"*"})
        if url.startswith("https://api.open-meteo.com/v1/forecast?"):
            return route.fulfill(json={"current":{"weather_code":0,"rain":0,"cloud_cover":8}},headers={"Access-Control-Allow-Origin":"*"})
        if url.startswith(f"http://127.0.0.1:{server.server_port}/"):
            file=urlparse(url).path.rsplit("/",1)[-1]
            if file=="district-layout-v11539.js" and previous:
                return route.fulfill(content_type="text/javascript",body=base_files[file])
            if file=="district-render-v11539.js":
                source=base_files[file].decode() if previous else (root/file).read_text()
                insertion="const lots=generateDistrictLayout({roads:R.roadPaths,houses:W.houseSites,buildings:S.buildings,obstacles:W.obstacles,doors:Object.values(doors)});"
                # Obstacle readiness can differ between asynchronous game starts:
                # export one input and replay it without replacing the real layout code.
                replacement="""const actualLotInputs={roads:R.roadPaths,houses:W.houseSites,buildings:S.buildings,obstacles:W.obstacles,doors:Object.values(doors)};
                window.lotInputsForTest={roads:R.roadPaths,houses:W.houseSites.map(({x,z,w,d,rot})=>({x,z,w,d,rot})),
                buildings:S.buildings.map(({x,z,w,l})=>({x,z,w,l})),
                obstacles:W.obstacles.map(({x,z,r,legacyHouse})=>({x,z,r,legacyHouse})),
                doors:Object.values(doors).map(({x,z})=>({x,z}))};
                const lots=generateDistrictLayout(window.lotFixtureForTest||actualLotInputs);"""
                assert source.count(insertion)==1
                return route.fulfill(content_type="text/javascript",body=source.replace(insertion,replacement))
            return route.continue_()
        route.abort()
    ctx.route("**/*",intercepted)
    page=ctx.new_page()
    if lot_fixture:
        page.add_init_script("window.lotFixtureForTest="+json.dumps(lot_fixture))
    page.add_init_script("""(() => {
      localStorage.setItem('luxcity_avatar_current',JSON.stringify({gender:'Männlich',hair:'Kurz'}));
      let seed=5;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
      const raf=window.requestAnimationFrame.bind(window);
      window.requestAnimationFrame=fn=>fn.name==='loop' && fn.toString().includes('document.hidden')?0:raf(fn);
    })()""")
    page.goto(f"http://127.0.0.1:{server.server_port}/",wait_until="domcontentloaded",timeout=35000)
    lever=page.locator("#portalLever1500")
    if mobile:lever.tap(timeout=15000)
    else:lever.click(timeout=15000)
    page.locator("#loginEmail").fill("Streets@fixture.invalid")
    page.locator("#loginPass").fill("local-fixture-test")
    page.wait_for_function("!!window.LuxAccounts794",timeout=20000,polling=100)
    button=page.locator("#loginBtn")
    if mobile:button.tap(timeout=15000)
    else:button.click(no_wait_after=True,timeout=15000)
    page.wait_for_function("""() => document.body.classList.contains('game-ready') &&
      !!window.LuxDistrict11539 && LuxMultiplayer500.realtimeStatus==='SUBSCRIBED'""",timeout=32000,polling=100)
    page.locator("#showId415").wait_for(state="visible",timeout=7000)
    page.locator("#modal #x").click(timeout=7000)
    result=page.evaluate("""async (position) => {
      const W=LuxWorld,D=LuxDistrict11539, roads=LuxRoadNetwork1200.roadPaths;
      let pick=position;
      if(!pick){
       const {streetFacingFacade}=await import('/district-layout-v11539.js?b=2026121902');
       for(const p of D.paths){
        const b=p.lot,f=streetFacingFacade(b,roads);
        const e=(f.alongX?p.hz:p.hx)+2.4;
        const point=[p.x+(f.alongX?2.1:f.side*e),2.8,p.z+(f.alongX?f.side*e:2.1)];
        if(LuxCollision500.blockedStatic(point[0],point[2]))continue;
        pick={eye:point,look:[p.x,.7,p.z],lot:b,front:f};break;
       }
      }
      if(!pick)throw Error('No visible downtown street frontage');
      W.camera.position.set(...pick.eye);W.camera.lookAt(...pick.look);
      const clear=LuxCollision500.blockedStatic(pick.eye[0],pick.eye[2]),solid=LuxCollision500.blockedStatic(pick.lot.x,pick.lot.z);
      const old= document.getElementById('photoFixture');
      if(old)old.remove();
      W.renderer.render(W.scene,W.camera);
      const img=document.createElement('img');img.id='photoFixture';img.src=W.renderer.domElement.toDataURL();
      const calls=W.renderer.info.render.calls;
      const hidden=W.scene.children.filter(node=>node!==D.node&&!node.isLight&&node.visible);
      const oldShadows=W.renderer.shadowMap.enabled;
      hidden.forEach(node=>{node.visible=false;});
      W.renderer.shadowMap.enabled=false;
      W.renderer.render(W.scene,W.camera);
      const districtCalls=W.renderer.info.render.calls;
      W.renderer.shadowMap.enabled=oldShadows;
      hidden.forEach(node=>{node.visible=true;});
      img.style.cssText='position:fixed;inset:0;width:100vw;height:100vh;z-index:3000';
      document.body.appendChild(img);
      await img.decode();
      return {pick,clear,solid,lots:D.lots,footprints:W.districtFootprints,roads,batches:D.batches,
        shopfronts:D.shopfronts,paths:D.paths,traffic:LuxRoadNetwork1200.trafficRoutes,
        pathCentersOpen:D.paths?.every(p=>!LuxCollision500.blockedStatic(p.x,p.z,.18)),counts:D.node.children.map(n=>[n.name,n.count]),calls,districtCalls,lotInputs:window.lotInputsForTest,
        gl:W.renderer.getContext().getParameter(W.renderer.getContext().VERSION)};
    }""",camera)
    suffix=("touch" if mobile else "desktop")+("-before" if previous else "-after")
    page.locator("#photoFixture").screenshot(path=out/(suffix+".png"))
    ctx.close()
    return result
with sync_playwright() as pw:
    chrome=pw.chromium.launch(executable_path=os.environ.get("CHROMIUM"),args=[
       "--no-sandbox","--disable-dev-shm-usage","--use-angle=swiftshader","--enable-unsafe-swiftshader","--disable-gpu-sandbox"])
    for mobile in (False,True):
        kind="touch" if mobile else "desktop"
        after=run(chrome,mobile,False)
        before=run(chrome,mobile,True,after["pick"],after["lotInputs"])
        assert len(after["paths"])>=3 and before.get("paths") is None and after["pathCentersOpen"],after["paths"]
        assert after["shopfronts"]==before["shopfronts"]
        assert sum(c for n,c in after["counts"])-sum(c for n,c in before["counts"])==len(after["paths"])
        for k in ("pick","clear","solid","lots","footprints","roads","traffic","batches","gl"):
            assert before[k]==after[k],k
        assert not after["clear"] and after["solid"],after["pick"]
        assert after["districtCalls"]==before["districtCalls"]>0,(before["districtCalls"],after["districtCalls"])
        diff=ImageChops.difference(Image.open(out/(kind+"-before.png")).convert("RGB"),Image.open(out/(kind+"-after.png")).convert("RGB"))
        box=diff.getbbox()
        assert box and (box[2]-box[0])>25,box
        print(json.dumps({"mode":kind,"paths":after["paths"],"shopfronts":after["shopfronts"],"batches":after["batches"],
         "roadCamera":after["pick"],"callsBefore":before["calls"],"callsAfter":after["calls"],"pixelDiff":box,
         "districtCallsBefore":before["districtCalls"],"districtCallsAfter":after["districtCalls"],
         "fullDistrictInstancesBefore":sum(c for n,c in before["counts"]),"fullDistrictInstancesAfter":sum(c for n,c in after["counts"])},ensure_ascii=False),flush=True)
    chrome.close()
    server.shutdown()
