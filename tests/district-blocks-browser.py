"""Same-camera connected urban blocks A/B test in the actual game index.
Run from repo using CHROMIUM, THREE_BUILD and LUX_STREET_OUTPUT.
The baseline is the public release HEAD at design time, not live API.
"""
import hashlib
import json
import time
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
window_finish=turf=facades=masonry=dusk=guards=plinth=window_trims=False
fallback_mode=os.environ.get("TEST_DISTRICT_FALLBACK")=="1"
small_mode=os.environ.get("TEST_DISTRICT_SMALL")=="1"
base_dir=Path(os.environ['LUX_ARCH_BASE'])
base_files={name:(base_dir/name).read_bytes() for name in ('district-render-v11539.js','district-skyline-v11564.js','district-window-finish-v11550.js','district-masonry-v11553.js','road-network-v1090.js','performance-governor-v1080.js','collision-v500.js')}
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
            if fallback_mode and file=="emergency-vehicles-premium-v980.js":return route.abort()
            if file=="verge-surface-v11513.js" and turf and previous:
                return route.fulfill(content_type="text/javascript",body=base_files[file])
            if previous and file in base_files and file!="district-render-v11539.js":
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
                if True:
                    insertion=insertion.replace('doors:Object.values(doors)}','doors:Object.values(doors),expand:stableStatic}')
                    replacement=replacement.replace('window.lotFixtureForTest||actualLotInputs','{...(window.lotFixtureForTest||actualLotInputs),expand:stableStatic}')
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
    start_time=time.monotonic()
    button=page.locator("#loginBtn")
    if mobile:button.tap(timeout=65000)
    else:button.click(no_wait_after=True,timeout=65000)
    page.wait_for_function("document.body.classList.contains('game-ready')",timeout=65000,polling=100)
    entry_ms=round((time.monotonic()-start_time)*1000)
    try:
        page.wait_for_function("""graphicsOnly => document.body.classList.contains('game-ready') &&
          !!window.LuxDistrict11539 && (graphicsOnly||window.LuxMultiplayer500?.realtimeStatus==='SUBSCRIBED')""",arg=True,timeout=100000,polling=150)
    except Exception:
        print("Entry status:", page.evaluate("""() => ({
          body:document.body.className,district:!!window.LuxDistrict11539,
          graphics:!!window.LuxGraphics950, world:!!window.LuxWorld,
          multis:window.LuxMultiplayer500?.realtimeStatus, fixture:!!window.__multiFixture
        })"""), flush=True)
        raise
    if False:
        page.locator("#showId415").wait_for(state="visible",timeout=7000)
        page.locator("#modal #x").dispatch_event("click",timeout=30000)
    district_ms=round((time.monotonic()-start_time)*1000)
    if fallback_mode:
        data=page.evaluate("""()=>({stable:LuxDistrict11539.stableStatic,ready:document.body.classList.contains('game-ready'),lots:LuxDistrict11539.lots.length,infill:LuxDistrict11539.infillCount})""")
        assert data["ready"] and data["stable"] is False and data["infill"]==0,data
        assert district_ms<65000,(entry_ms,district_ms)
        print(json.dumps({**data,"entryMs":entry_ms,"districtMs":district_ms}),flush=True);ctx.close();return data
    if small_mode:
        data=page.evaluate("""async()=>{
         const W=LuxWorld,D=LuxDistrict11539,L=await import('/district-layout-v11539.js?b=20261223v64');
         const smalls=D.lots.filter(b=>b.infill&&b.zone==='edge'&&b.h<=8.1);let shot=null;
         for(const b of smalls){const f=L.streetFacingFacade({...b,zone:'block'},LuxRoadNetwork1200.roadPaths)||{alongX:true,side:1};const depth=f.alongX?b.d:b.w;
          for(const d of [8,11,14]){const n=f.side*(depth/2+d),eye=[b.x+(f.alongX?3:n),2.6,b.z+(f.alongX?n:3)];if(W.hit(eye[0],eye[2]))continue;shot={b,eye,look:[b.x,2.7,b.z]};break;}if(shot)break;
         }if(!shot)throw Error('No safe small-house viewpoint');
         W.renderer.setPixelRatio(1);W.renderer.setSize(innerWidth,innerHeight,false);W.camera.aspect=innerWidth/innerHeight;W.camera.updateProjectionMatrix();W.renderer.shadowMap.enabled=false;W.camera.position.set(...shot.eye);W.camera.lookAt(...shot.look);W.renderer.render(W.scene,W.camera);
         return {photo:W.renderer.domElement.toDataURL(),shot,smallCount:smalls.length,streetSafe:!W.hit(shot.eye[0],shot.eye[2]),solid:W.hit(shot.b.x,shot.b.z),stable:D.stableStatic};
        }""")
        import base64
        (out/'new-small-house-street.png').write_bytes(base64.b64decode(data.pop('photo').split(',',1)[1]));assert data['streetSafe'] and data['solid'] and data['stable'];print(json.dumps(data),flush=True);ctx.close();return data
    print("Entered actual local game", "touch" if mobile else "desktop", "baseline" if previous else "candidate",flush=True)
    result=page.evaluate("""async ({position,turf,dusk,guards,plinth,windowTrims,onlyDistrict}) => {
      const W=LuxWorld,D=LuxDistrict11539, roads=LuxRoadNetwork1200.roadPaths;
      let pick=position;
      const L=await import('/district-layout-v11539.js?b=20261223v64');
      const actualInputs=window.lotFixtureForTest||window.lotInputsForTest;
      const roadSafe=L.clearsRoadRectangle?D.lots.filter(b=>b.infill).every(b=>L.clearsRoadRectangle(b,roads)):true;
      const driveSafe=L.protectedResidentialDrives?D.lots.filter(b=>b.infill).every(b=>L.clearsRoadRectangle(b,L.protectedResidentialDrives(actualInputs.houses,roads))):true;
      const blockedInsetCorners=D.lots.every(b=>[-1,1].every(sx=>[-1,1].every(sz=>W.hit(b.x+sx*(b.w/2-.20),b.z+sz*(b.d/2-.20)))));
      if(!pick){
       const {streetFacingFacade}=await import('/district-layout-v11539.js?b=2026121902');
       // A linked shopfront is the main shot of this release. Compare it
       // against the identical baseline camera, not an artist mock-up.
       const preferred=(D.walkLinks||[]).filter(q=>q.lot.zone==='block').sort((a,b)=>b.hx*b.hz-a.hx*a.hz).map(q=>q.lot);
       const candidates=preferred.concat(D.lots.filter(b=>b.zone==='block'&&b.style%5===3))
         .concat(D.lots.filter(b=>b.zone==='block'), D.lots.filter(b=>b.zone==='tower'));
       for(const b of candidates){
        const f=streetFacingFacade(b,roads);if(!f)continue;
        const hv=(f.alongX?b.d:b.w)/2,u=f.side*(hv+15);
        const point=[b.x+(f.alongX?5:u),2.8,b.z+(f.alongX?u:5)];
        if(W.hit(point[0],point[2]))continue;
        pick={eye:point,look:[b.x+(f.alongX?0:f.side*hv),4.3,b.z+(f.alongX?f.side*hv:0)],lot:b,front:f};break;
       }
      }
      if(!pick)throw Error('No visible downtown street frontage');
      const governor=window.LuxSmooth1080,prior=governor.quality,scales={};
      for(const level of ['low','balanced','high']){governor.apply(level);scales[level]=W.renderer.getPixelRatio();}
      governor.apply(prior);
      if(true){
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
      // Hold shadow settings constant for the complete benchmark across entries.
      W.renderer.shadowMap.enabled=false;
      if(dusk){
       sun.intensity=.22;sun.color.setHex(0xf0af85);
       if(hemi){hemi.intensity=.42;hemi.color.setHex(0xa6b8ee);}
       // Lock the production 21:00 glass value on both candidates for a repeatable photograph.
       for(const entry of D.node.children)if(entry.name==='DistrictGlazing')entry.material.emissiveIntensity=.46;
       W.renderer.toneMappingExposure=.92;
      }
      let fullPng=null, calls=null,widePng=null,edgePng=null,skylinePng=null,towerPng=null;
      if(!onlyDistrict){
       W.renderer.render(W.scene,W.camera);
       fullPng=W.renderer.domElement.toDataURL();
       calls=W.renderer.info.render.calls;
       const {lot,front}=pick,delta=front.side*34;
       W.camera.position.set(lot.x+(front.alongX?18:delta),23,lot.z+(front.alongX?delta:18));W.camera.lookAt(lot.x,12,lot.z);W.renderer.render(W.scene,W.camera);widePng=W.renderer.domElement.toDataURL();
       W.camera.position.set(145,80,152);W.camera.lookAt(0,34,0);W.renderer.render(W.scene,W.camera);skylinePng=W.renderer.domElement.toDataURL();
       W.camera.position.set(40,3.2,90);W.camera.lookAt(0,22,0);W.renderer.render(W.scene,W.camera);towerPng=W.renderer.domElement.toDataURL();
       const edge=pick.edge||D.gardens?.find(g=>g.lot.zone==='edge'&&g.wing>=2)?.lot||D.lots.find(b=>b.zone==='edge');pick.edge=edge;
       if(edge){W.camera.position.set(edge.x+19,10,edge.z+20);W.camera.lookAt(edge.x,5,edge.z);W.renderer.render(W.scene,W.camera);edgePng=W.renderer.domElement.toDataURL();}
       W.camera.position.set(...pick.eye);W.camera.lookAt(...pick.look);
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
        walkLinks:(D.walkLinks||[]).length,walkLinkArea:(D.walkLinks||[]).reduce((n,q)=>n+q.hx*q.hz*4,0),walkLinksSafe:(D.walkLinks||[]).every(q=>L.clearsRoadRectangle({...q,w:q.hx*2,d:q.hz*2},roads.map(r=>({...r,sidewalk:false})),.015)&&L.clearsRoadRectangle({...q,w:q.hx*2,d:q.hz*2},L.protectedResidentialDrives(actualInputs.houses,roads),.10)),streetCount:(D.streets||[]).length,streetArea:(D.streets||[]).reduce((n,q)=>n+q.hx*q.hz*4,0),streetSafe:(D.streets||[]).every(q=>L.clearsRoadRectangle({...q,w:q.hx*2,d:q.hz*2},roads,.015)&&L.clearsRoadRectangle({...q,w:q.hx*2,d:q.hz*2},L.protectedResidentialDrives(actualInputs.houses,roads),.10)),gardenCount:D.gardenCount||0,gardenSafe:(D.gardens||[]).every(g=>L.clearsRoadRectangle({...g.box,w:g.box.hx*2,d:g.box.hz*2},roads,.35)&&L.clearsRoadRectangle({...g.box,w:g.box.hx*2,d:g.box.hz*2},L.protectedResidentialDrives(actualInputs.houses,roads),.35)),gardenCollision:(W.districtDecorBoxes||[]).length,allGardenSolid:(W.districtDecorBoxes||[]).every(b=>LuxCollision500.blockedStatic(b.x,b.z,.06)),fullPng,districtPng,widePng,edgePng,skylinePng,towerPng,finish:D.finish??null,scales,roadMapAniso:W.roadSurfaceMaterials[0].map.anisotropy,stableStatic:D.stableStatic??true,blockedLots:D.lots.filter(b=>W.hit(b.x,b.z)).length,roadSafe,driveSafe,blockedInsetCorners,colors,tris,maps,wallMode,programs,glazingPrograms,ground,guardLots:D.guardLots??[],shopfronts:D.shopfronts,counts:D.node.children.map(n=>[n.name,n.count]),calls,districtCalls,lotInputs:window.lotInputsForTest,
        gl:W.renderer.getContext().getParameter(W.renderer.getContext().VERSION)};
    }""",{"position":camera,"turf":turf,"dusk":dusk,"guards":guards,"plinth":plinth,"windowTrims":window_trims,"onlyDistrict":False})
    suffix=("touch" if mobile else "desktop")+("-before" if previous else "-after")
    import base64
    for filename,key in ((suffix+".png","fullPng"),(suffix+"-district.png","districtPng"),(suffix+"-wide.png","widePng"),(suffix+"-edge.png","edgePng"),(suffix+"-skyline.png","skylinePng"),(suffix+"-tower.png","towerPng")):
        (out/filename).write_bytes(base64.b64decode(result.pop(key).split(",",1)[1]))
    result["entryMs"]=entry_ms;result["districtMs"]=district_ms
    print("Captured",suffix,flush=True)
    assert not problems, problems
    ctx.close()
    return result
with sync_playwright() as pw:
    chrome=pw.chromium.launch(executable_path=os.environ.get("CHROMIUM"),args=[
       "--no-sandbox","--disable-dev-shm-usage","--use-angle=swiftshader","--enable-unsafe-swiftshader","--disable-gpu-sandbox"])
    if fallback_mode or small_mode:
        run(chrome,fallback_mode,False);chrome.close();raise SystemExit(0)
    selected=os.environ.get("TEST_DISTRICT_VIEWPORT")
    shared_topology=None
    for mobile in ((True,) if selected=="touch" else (False,) if selected=="desktop" else (False,True)):
        kind="touch" if mobile else "desktop"
        after=run(chrome,mobile,False)
        before=run(chrome,mobile,True,after["pick"],after["lotInputs"])
        for key in ("pick","clear","solid","roads","gl","lots","footprints","shopfronts"):
            assert before[key]==after[key],key
        assert not after["clear"] and after["solid"] and after["blockedLots"]==130
        assert after["stableStatic"] and after["roadSafe"] and after["driveSafe"] and after["blockedInsetCorners"]
        assert len(after["lots"])==130 and len(after["footprints"])==130
        assert after["finish"]["glassTexels"]==256 and after["finish"]["curtainTexels"]==256 and after["finish"]["masonryTexels"]==256 and after["finish"]["sharedForecourt"]
        assert after["walkLinksSafe"] and after["walkLinks"]>3
        assert after["streetSafe"] and after["streetCount"]>before["streetCount"] and after["streetArea"]>before["streetArea"]*1.35
        assert after["gardenCount"]==before["gardenCount"] and after["gardenCollision"]==before["gardenCollision"]
        assert 0<after["gardenCount"] and after["gardenSafe"] and after["allGardenSolid"] and after["gardenCollision"]>0
        print("Geometry budget:",before["tris"],after["tris"],before["districtCalls"],after["districtCalls"],"garden count",after["gardenCount"],flush=True)
        assert after["tris"]<before["tris"]*1.15 and after["districtCalls"]<=before["districtCalls"]+2
        if shared_topology is None: shared_topology=after["lots"]
        else: assert after["lots"]==shared_topology,"Desktop/touch district topology diverged"
        assert after["scales"]["low"]==before["scales"]["low"]
        if mobile:assert after["scales"]==before["scales"],(before["scales"],after["scales"])
        else:assert after["scales"]["balanced"]>=before["scales"]["balanced"] and after["scales"]["high"]>=before["scales"]["high"]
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
        print(json.dumps({"mode":kind,"topologySHA256":hashlib.sha256(json.dumps(after["lots"],sort_keys=True).encode()).hexdigest(),"walkLinks":after["walkLinks"],"walkLinksArea":after["walkLinkArea"],"walkLinksSafe":after["walkLinksSafe"],"streetCountBefore":before["streetCount"],"streetAreaBefore":before["streetArea"],"streetCount":after["streetCount"],"streetArea":after["streetArea"],"streetSafe":after["streetSafe"],"gardenCount":after["gardenCount"],"gardenCollision":after["gardenCollision"],"gardenSafe":after["gardenSafe"],"allGardenSolid":after["allGardenSolid"],"batches":after["batches"],"roadCamera":after["pick"],
          "districtCallsBefore":before["districtCalls"],"districtCallsAfter":after["districtCalls"],
          "fullCallsBefore":before["calls"],"fullCallsAfter":after["calls"],"counts":after["counts"],"districtTrianglesBefore":before["tris"],"districtTriangles":after["tris"],"differentPixels":changed,"pixelDiff":box,"finish":after["finish"],"roadMapAnisoBefore":before["roadMapAniso"],"roadMapAnisoAfter":after["roadMapAniso"],"scalesBefore":before["scales"],"scalesAfter":after["scales"],"entryMs":after["entryMs"],"districtMs":after["districtMs"],"lotsBefore":len(before["lots"]),"lots":len(after["lots"]),"towersBefore":sum(b["zone"]=="tower" for b in before["lots"]),"towers":sum(b["zone"]=="tower" for b in after["lots"]),"shopfronts":after["shopfronts"],"blockedLots":after["blockedLots"],"roadSafe":after["roadSafe"],"driveSafe":after["driveSafe"],"allInsetCornersSolid":after["blockedInsetCorners"],"stableStatic":after["stableStatic"],"maxHeight":max(b["h"] for b in after["lots"])},ensure_ascii=False),flush=True)
    chrome.close()
    server.shutdown()
