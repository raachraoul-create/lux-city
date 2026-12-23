"""Same-camera district palette, geometry and draw-call A/B test in the actual game index.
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
# City services query and update the same isolated fake profile during the scene.
sdk = sdk.replace(b"select(){return this},eq()", b"select(){return this},update(){return this},or(){return this},is(){return this},eq()")
class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass
server = ThreadingHTTPServer(("127.0.0.1", 0), partial(Handler, directory=root))
threading.Thread(target=server.serve_forever, daemon=True).start()

import subprocess
from PIL import Image, ImageChops
out=Path(os.environ.get("LUX_STREET_OUTPUT","/tmp/luxstreet-captures"))
out.mkdir(parents=True,exist_ok=True)
window_finish=os.environ.get("TEST_DISTRICT_WINDOWS")=="1"
turf=os.environ.get("TEST_TURF")=="1"
facades=os.environ.get("TEST_DISTRICT_FACADES")=="1"
masonry=os.environ.get("TEST_DISTRICT_MASONRY")=="1"
dusk=os.environ.get("TEST_DISTRICT_DUSK")=="1"
guards=os.environ.get("TEST_DISTRICT_GUARDS")=="1"
plinth=os.environ.get("TEST_DISTRICT_PLINTH")=="1"
window_trims=os.environ.get("TEST_DISTRICT_TRIMS")=="1"
plinth=plinth or window_trims
facades=facades or plinth
baseline=("61adb00f9f6fb2293ecd783cb8afa5dabb6b7f2c" if window_trims else "7aac907f4eccc69af8cb939fbaed818cf8a977ea" if plinth else "6c11c3b3cc1b9cb8859e360d9f6cf8ab3d955f3e" if guards else "f45688d87b4624d80de1609ff2d382f0f710b9ab" if dusk else "c37f2a7fee9125082b98ca65a436ec04d273739c" if masonry else "d0770f42a53ecdcacc239235678d1fa0c841d809" if facades else "853dcc770571c321a4ebfad1b1d89608d60205b7" if turf else
   "b9e73f82def7150b15fc41f63e4f65ff2e35e468" if window_finish else "c0787d4400662b79b654082ea5a97543f4ed7e09")
base_files={}
for name in (("district-render-v11539.js","verge-surface-v11513.js") if turf else ("district-render-v11539.js",)):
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
            if file=="verge-surface-v11513.js" and turf and previous:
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
    problems=[]
    page.on("console",lambda msg: problems.append(msg.text) if "Shader Error" in msg.text or "VALIDATE_STATUS" in msg.text else None)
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
    if mobile:lever.tap(timeout=65000)
    else:lever.click(no_wait_after=True,timeout=65000)
    page.locator("#loginEmail").fill("Streets@fixture.invalid")
    page.locator("#loginPass").fill("local-fixture-test")
    page.wait_for_function("!!window.LuxAccounts794",timeout=20000,polling=100)
    button=page.locator("#loginBtn")
    if mobile:button.tap(timeout=65000)
    else:button.click(no_wait_after=True,timeout=65000)
    try:
        page.wait_for_function("""graphicsOnly => document.body.classList.contains('game-ready') &&
          !!window.LuxDistrict11539 && (graphicsOnly||window.LuxMultiplayer500?.realtimeStatus==='SUBSCRIBED')""",arg=(dusk or guards or plinth),timeout=100000,polling=150)
    except Exception:
        print("Entry status:", page.evaluate("""() => ({
          body:document.body.className,district:!!window.LuxDistrict11539,
          graphics:!!window.LuxGraphics950, world:!!window.LuxWorld,
          multis:window.LuxMultiplayer500?.realtimeStatus, fixture:!!window.__multiFixture
        })"""), flush=True)
        raise
    if not (dusk or guards or plinth):
        page.locator("#showId415").wait_for(state="visible",timeout=7000)
        page.locator("#modal #x").dispatch_event("click",timeout=30000)
    print("Entered actual local game", "touch" if mobile else "desktop", "baseline" if previous else "candidate",flush=True)
    result=page.evaluate("""async ({position,turf,dusk,guards,plinth,windowTrims,onlyDistrict}) => {
      const W=LuxWorld,D=LuxDistrict11539, roads=LuxRoadNetwork1200.roadPaths;
      let pick=position;
      if(!pick){
       const {streetFacingFacade}=await import('/district-layout-v11539.js?b=2026121902');
       const candidates=guards?D.guardLots:D.lots.filter(b=>b.zone==='block'&&b.style%5===3)
         .concat(D.lots.filter(b=>b.zone==='block'), D.lots.filter(b=>b.zone==='tower'));
       for(const b of candidates){
        const f=streetFacingFacade(b,roads);if(!f)continue;
        const hv=(f.alongX?b.d:b.w)/2,u=f.side*(hv+((guards||plinth)?7:11));
        const point=[b.x+(f.alongX?5:u),turf?4.7:guards?3.4:windowTrims?3.4:plinth?1.65:2.7,b.z+(f.alongX?u:5)];
        if(W.hit(point[0],point[2]))continue;
        pick={eye:point,look:[b.x+(f.alongX?0:f.side*hv),turf?0.6:guards?4.4:windowTrims?4.9:plinth?.72:3.6,b.z+(f.alongX?f.side*hv:0)],lot:b,front:f};break;
       }
      }
      if(!pick)throw Error('No visible downtown street frontage');
      if(guards||plinth){
       // Freeze the compare camera and output dimensions independently of the adaptive governor.
       const width=innerWidth,height=innerHeight;
       W.renderer.setPixelRatio(1);W.renderer.setSize(width,height,false);
       W.camera.aspect=width/height;W.camera.updateProjectionMatrix();
      }
      W.camera.position.set(...pick.eye);W.camera.lookAt(...pick.look);
      const clear=W.hit(pick.eye[0],pick.eye[2]),solid=W.hit(pick.lot.x,pick.lot.z);
      const sun=W.sun, hemi=W.scene.children.find(n=>n.isHemisphereLight);
      sun.intensity=1.18;sun.color.setHex(0xffefd2);
      if(hemi)hemi.intensity=.78;
      W.renderer.toneMappingExposure=.94;
      if(dusk){
       sun.intensity=.22;sun.color.setHex(0xf0af85);
       if(hemi){hemi.intensity=.42;hemi.color.setHex(0xa6b8ee);}
       // Lock the production 21:00 glass value on both candidates for a repeatable photograph.
       for(const entry of D.node.children)if(entry.name==='DistrictGlazing')entry.material.emissiveIntensity=.46;
       W.renderer.toneMappingExposure=.92;
      }
      let fullPng=null, calls=null;
      if(!onlyDistrict){
       W.renderer.render(W.scene,W.camera);
       fullPng=W.renderer.domElement.toDataURL();
       calls=W.renderer.info.render.calls;
      }
      const target=turf?W.ground:D.node;
      const hidden=W.scene.children.filter(node=>node!==target&&!node.isLight&&node.visible);
      const oldShadows=W.renderer.shadowMap.enabled;
      hidden.forEach(node=>{node.visible=false;});
      W.renderer.shadowMap.enabled=false;
      W.renderer.render(W.scene,W.camera);
      const districtCalls=W.renderer.info.render.calls;
      const tris=W.renderer.info.render.triangles;
      const districtPng=W.renderer.domElement.toDataURL();
      if(onlyDistrict)fullPng=districtPng;
      const map=W.ground.material.map;
      const ground=[map.image.width,map.image.height,map.repeat.x,map.repeat.y,map.anisotropy, W.ground.geometry.attributes.position.count];
      const colors=D.node.children.map(n=>Array.from(n.instanceColor.array.slice(0,21)));
      const wallMode=D.node.children.filter(n=>n.name==='DistrictStructures').flatMap(n=>Array.from(n.geometry.getAttribute('luxMasonryMode')?.array??[]));
      const programs=[...new Set(D.node.children.filter(n=>n.name==='DistrictStructures').map(n=>n.material.customProgramCacheKey()))];
      const glazingPrograms=[...new Set(D.node.children.filter(n=>n.name==='DistrictGlazing').map(n=>n.material.customProgramCacheKey()))];
      const maps=[...new Set(D.node.children.filter(n=>n.name==='DistrictGlazing').map(n=>n.material.map).filter(Boolean))].map(m=>[m.image.width,m.image.height,m.image.data.length,m.generateMipmaps]);
      W.renderer.shadowMap.enabled=oldShadows;
      hidden.forEach(node=>{node.visible=true;});
      return {pick,clear,solid,lots:D.lots,footprints:W.districtFootprints,roads,batches:D.batches,
        fullPng,districtPng,colors,tris,maps,wallMode,programs,glazingPrograms,ground,guardLots:D.guardLots??[],shopfronts:D.shopfronts,counts:D.node.children.map(n=>[n.name,n.count]),calls,districtCalls,lotInputs:window.lotInputsForTest,
        gl:W.renderer.getContext().getParameter(W.renderer.getContext().VERSION)};
    }""",{"position":camera,"turf":turf,"dusk":dusk,"guards":guards,"plinth":plinth,"windowTrims":window_trims,"onlyDistrict":(dusk or guards or plinth) and mobile})
    suffix=("touch" if mobile else "desktop")+("-before" if previous else "-after")
    import base64
    for filename,key in ((suffix+".png","fullPng"),(suffix+"-district.png","districtPng")):
        (out/filename).write_bytes(base64.b64decode(result.pop(key).split(",",1)[1]))
    print("Captured",suffix,flush=True)
    assert not problems, problems
    ctx.close()
    return result
with sync_playwright() as pw:
    chrome=pw.chromium.launch(executable_path=os.environ.get("CHROMIUM"),args=[
       "--no-sandbox","--disable-dev-shm-usage","--use-angle=swiftshader","--enable-unsafe-swiftshader","--disable-gpu-sandbox"])
    selected=os.environ.get("TEST_DISTRICT_VIEWPORT")
    for mobile in ((True,) if selected=="touch" else (False,) if selected=="desktop" else (False,True)):
        kind="touch" if mobile else "desktop"
        after=run(chrome,mobile,False)
        before=run(chrome,mobile,True,after["pick"],after["lotInputs"])
        assert before["shopfronts"]==after["shopfronts"]>=4
        for key in ("pick","clear","solid","lots","footprints","roads","batches","gl") if (facades or guards) else ("pick","clear","solid","lots","footprints","roads","batches","gl","counts","tris"):
            assert before[key]==after[key],key
        assert not after["clear"] and after["solid"],after["pick"]
        assert after["districtCalls"]==before["districtCalls"]>0
        if facades:
            assert after["maps"]==before["maps"]
            assert 0<after["tris"]-before["tris"]<=(7200 if window_trims else 3600)
            assert [(n,c) for n,c in after["counts"] if n!="DistrictStructures"]==[(n,c) for n,c in before["counts"] if n!="DistrictStructures"]
        elif guards:
            visible_triangles=after["tris"]-before["tris"]
            assert 0<visible_triangles<=504, visible_triangles
            assert not before["guardLots"] and 1<=len(after["guardLots"])<=3
            assert after["pick"]["lot"] in after["guardLots"]
            assert after["maps"]==before["maps"] and after["glazingPrograms"]==before["glazingPrograms"]
            assert [(n,c) for n,c in after["counts"] if n!="DistrictStructures"]==[(n,c) for n,c in before["counts"] if n!="DistrictStructures"]
            assert sum(c for n,c in after["counts"] if n=="DistrictStructures")-sum(c for n,c in before["counts"] if n=="DistrictStructures")==len(after["guardLots"])*14
        elif dusk:
            for unchanged in ("colors","maps","wallMode","programs"):
                assert after[unchanged]==before[unchanged], unchanged
            assert after["glazingPrograms"]==["lux-district-dusk-v1"]
            assert before["glazingPrograms"]!=after["glazingPrograms"]
        elif masonry:
            assert after["colors"]==before["colors"] and after["maps"]==before["maps"]
            assert before["wallMode"]==[] and set(after["wallMode"])=={0,1,2}
            assert after["programs"]==["lux-district-masonry-v1"]
            assert sum(v!=0 for v in after["wallMode"])==sum(1+(b["zone"]=="tower") for b in after["lots"])
        elif turf:
            assert after["colors"]==before["colors"]
            assert after["ground"]==before["ground"] and after["ground"][:4]==[320,320,85,85]
        elif window_finish:
            assert after["colors"]==before["colors"]
            assert before["maps"]==[] and after["maps"]==[[32,32,4096,True]],after["maps"]
        else:
            assert after["colors"]!=before["colors"]
        before_image=Image.open(out/(kind+"-before-district.png")).convert("RGB")
        after_image=Image.open(out/(kind+"-after-district.png")).convert("RGB")
        if guards:
            assert before_image.size==after_image.size
        diff=ImageChops.difference(before_image,after_image)
        box=diff.getbbox()
        changed=sum(1 for pixel in diff.getdata() if max(pixel)>(3 if masonry else 8))
        assert box and changed>(410 if guards or plinth else 500 if masonry else 900 if window_finish else 2500), (box,changed)
        if turf:
            from PIL import ImageStat
            def foreground_sigma(suffix):
                shot=Image.open(out/(kind+suffix+"-district.png")).convert("L")
                w,h=shot.size
                crop=shot.crop((int(w*.22),int(h*.70),int(w*.78),int(h*.93)))
                return ImageStat.Stat(crop).stddev[0]
            prev_sigma, next_sigma=foreground_sigma("-before"),foreground_sigma("-after")
            assert next_sigma<prev_sigma*.9,(prev_sigma,next_sigma)
            print("Lower grass tonal contrast in near foreground:",prev_sigma,next_sigma,flush=True)
        print(json.dumps({"mode":kind,"batches":after["batches"],"roadCamera":after["pick"],
          "districtCallsBefore":before["districtCalls"],"districtCallsAfter":after["districtCalls"],
          "districtTrianglesBefore":before["tris"],"districtTriangles":after["tris"],"differentPixels":changed,"pixelDiff":box},ensure_ascii=False),flush=True)
    chrome.close()
    server.shutdown()
