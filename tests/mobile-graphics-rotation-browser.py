"""Full game entry with offline SDK, native Chromium WebGL loss and handset rotation."""
import os
from pathlib import Path
src=Path(__file__).with_name('multiplayer-browser.py').read_text()
exec(src.split('def open_player')[0])
baseline = bool(os.environ.get("EXPECT_BASELINE"))
def routed(route):
    variant = os.getenv('BASELINE_GOVERNOR')
    if variant and '/performance-governor-v1080.js?' in route.request.url:
        return route.fulfill(content_type="text/javascript", body=Path(variant).read_bytes())
    return route.continue_()
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ["CHROMIUM"],args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-background-networking'])
    context=browser.new_context(viewport={'width':844,'height':390},has_touch=True,is_mobile=True,device_scale_factor=3)
    context.route("https://**/*",intercepted)
    context.route(f"http://127.0.0.1:{server.server_port}/**/*",routed)
    page=context.new_page()
    page.add_init_script("""(() => {
      // Advance the real game loop deliberately; retain real WebGL renders and events.
      const nativeRaf=requestAnimationFrame.bind(window);
      window.requestAnimationFrame=callback=>{
        if(callback.name==='loop' && callback.toString().includes('document.hidden')){
          window.frame47=callback;return 0;
        }
        return nativeRaf(callback);
      };
      localStorage.setItem('luxcity_avatar_current',JSON.stringify({gender:'Männlich',hair:'Kurz'}));
    })()""")
    page.goto(f"http://127.0.0.1:{server.server_port}/",wait_until='domcontentloaded',timeout=40000)
    page.locator("#portalLever1500").click(timeout=15000)
    page.locator("#loginEmail").fill("graphics47@fixture.invalid")
    page.locator("#loginPass").fill("local-fixture-test")
    page.wait_for_function("!!window.LuxAccounts794")
    page.locator("#loginBtn").click(no_wait_after=True,timeout=30000)
    page.wait_for_function("document.body.classList.contains('game-ready') && window.LuxSmooth1080",timeout=30000)
    print('entered game',flush=True)
    page.locator("#x").click(no_wait_after=True,timeout=16000)
    page.evaluate("""() => {
      const r=LuxWorld.renderer;
      window.count47={ratio:0,size:0,buffer:0,render:0,lost:false};
      r.domElement.addEventListener('webglcontextlost',()=>count47.lost=true);
      for(const [method,key] of [['setPixelRatio','ratio'],['setSize','size'],['setDrawingBufferSize','buffer'],['render','render']]){
        const original=r[method].bind(r);
        r[method]=(...args)=>{count47[key]++;return original(...args)};
      }
      window.lose47=r.getContext().getExtension('WEBGL_lose_context');
    }""")
    page.evaluate("frame47(performance.now()+100);frame47(performance.now()+300)")
    assert page.evaluate("count47.render")>=1
    page.evaluate("lose47.loseContext()")
    page.get_by_role('button',name='Spiel neu laden').wait_for()
    before=page.evaluate("({...count47})")
    page.set_viewport_size({'width':390,'height':844})
    page.get_by_role('button',name='Spiel neu laden').wait_for()
    page.wait_for_function("innerWidth < innerHeight")
    page.set_viewport_size({'width':844,'height':390})
    page.wait_for_function("innerWidth > innerHeight")
    page.evaluate("dispatchEvent(new Event('resize'))")
    after=page.evaluate("({...count47})")
    print("loss / rotation",before,after, "baseline",baseline, flush=True)
    assert before['render']==after['render']
    if baseline:
        assert after['ratio']>before['ratio'] and after['size']>before['size']
    else:
        assert before['ratio']==after['ratio'] and before['size']==after['size'] and before['buffer']==after['buffer']
    page.evaluate("lose47.restoreContext()")
    page.get_by_role('button',name='Spiel neu laden').wait_for(state='hidden',timeout=15000)
    page.evaluate("frame47(performance.now()+100);frame47(performance.now()+300)")
    assert page.evaluate("count47.render")>after['render']
    resumed=page.evaluate("({ratio:count47.ratio, size:count47.size, buffer:count47.buffer, scale:LuxWorld.renderer.getPixelRatio()})")
    print("renderer resumed",resumed,flush=True)
    if not baseline:
        if page.evaluate('!!LuxWorld.resizeRenderer'):
            assert resumed['ratio']==after['ratio'] and resumed['size']==after['size'] and resumed['buffer']==after['buffer']+1,resumed
        else:
            assert resumed['ratio']==after['ratio']+1,resumed
    # The current landscape UI hides the redundant map button; tap the radar.
    page.locator('#navMini840 .radar840').tap(timeout=10000)
    assert page.get_by_text('Die verschwundene Frühstückstüte',exact=False).is_visible()
    print("map usable after native graphics restoration",flush=True)
    browser.close()
