"""Actual local game entry with native Chromium WebAudio and isolated API fixtures.
Run: CHROMIUM=/... THREE_BUILD=/.../build python tests/weather-audio-browser.py
No real account, weather or multiplayer requests, no physical iPhone claim."""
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

def run(browser, mobile):
    weather = {"current": {"weather_code": 0, "rain": 0, "cloud_cover": 8}}
    def intercepted(route):
        url = route.request.url
        if url.startswith("https://cdn.jsdelivr.net/npm/three@0.180.0/build/"):
            file = three / urlparse(url).path.rsplit("/", 1)[-1]
            if file.is_file():
                return route.fulfill(content_type="text/javascript", body=file.read_bytes(),
                                     headers={"Access-Control-Allow-Origin":"*"})
        if url == "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm":
            return route.fulfill(content_type="text/javascript", body=sdk,
                                 headers={"Access-Control-Allow-Origin":"*"})
        if url.startswith("https://api.open-meteo.com/v1/forecast?"):
            return route.fulfill(json=weather, headers={"Access-Control-Allow-Origin":"*"})
        route.abort()
    ctx = browser.new_context(viewport={"width":844 if mobile else 1050,"height":390 if mobile else 640},
                              has_touch=mobile)
    ctx.route("https://**/*", intercepted)
    page = ctx.new_page()
    fixture_id = "WeatherTouch" if mobile else "WeatherDesktop"
    page.add_init_script("""(() => {
      const qa=window.weatherAudioFixture={contexts:[],tick:null};
      localStorage.setItem('luxcity_avatar_current',JSON.stringify({gender:'Männlich',hair:'Kurz'}));
      // Park the expensive renderer under software WebGL. Use the actual audio tick
      // registered by the game and native browser AudioContext, Biquad and analyser.
      const raf=window.requestAnimationFrame.bind(window);
      window.requestAnimationFrame=fn=>fn.name==='loop' && fn.toString().includes('document.hidden')?0:raf(fn);
      const define=Object.defineProperty;
      Object.defineProperty=function(obj,key,desc){
        if(obj===window && key==='LuxWorld' && desc.value?.registerTick){
          const W=desc.value, reg=W.registerTick;
          W.registerTick=function(fn){
            if(fn.toString().includes('nextMixAt')&&fn.toString().includes('LuxPlayerCar840'))qa.tick=fn;
            return reg.call(this,fn);
          };
        }
        return define.apply(this,arguments);
      };
      const Native=window.AudioContext;
      window.AudioContext=class extends Native{
        constructor(...args){super(...args);this.qa={gains:[],filters:[],changes:[]};qa.contexts.push(this);}
        createGain(){
          const n=super.createGain(),i=this.qa.gains.length;
          this.qa.gains.push(n);const p=n.gain,orig=p.setTargetAtTime.bind(p);
          p.setTargetAtTime=(x,...args)=>{this.qa.changes.push([i,x]);return orig(x,...args);};return n;
        }
        createBiquadFilter(){const n=super.createBiquadFilter();this.qa.filters.push(n);return n;}
      };
      qa.sample=i=>{
        const c=qa.contexts[0],node=c.qa.gains[i];
        if(!node.qaAna){node.qaAna=c.createAnalyser();node.qaAna.fftSize=2048;node.connect(node.qaAna);}
        const b=new Float32Array(node.qaAna.fftSize);node.qaAna.getFloatTimeDomainData(b);
        return Math.sqrt(b.reduce((s,x)=>s+x*x,0)/b.length);
      };
      qa.state=()=>{const c=qa.contexts[0],g=c.qa.gains,f=c.qa.filters;return {
        master:g[0].gain.value,engine:g[1].gain.value,road:g[2].gain.value,
        ambient:g[3].gain.value,rain:g[4].gain.value,roadFrequency:f[0].frequency.value,
        sample:qa.sample(0)};};
    })()""")
    page.goto(f"http://127.0.0.1:{server.server_port}/", wait_until="domcontentloaded", timeout=35000)
    page.locator("#portalLever1500").click(timeout=15000)
    page.locator("#loginEmail").fill(f"{fixture_id}@fixture.invalid")
    page.locator("#loginPass").fill("local-fixture-test")
    page.wait_for_function("!!window.LuxAccounts794",timeout=20000,polling=100)
    page.locator("#loginBtn").click(no_wait_after=True, timeout=10000)
    page.wait_for_function("""() => document.body.classList.contains('game-ready') &&
      !!window.LuxConcert11521 && !!window.LuxWeather770 && !!window.LuxAudio840 &&
      LuxMultiplayer500.realtimeStatus==='SUBSCRIBED' && !!weatherAudioFixture.tick""",timeout=32000,polling=100)
    print(f"{fixture_id}: actual portal entered; no audio context on entry",flush=True)
    assert page.evaluate("weatherAudioFixture.contexts.length") == 0
    page.locator("#showId415").wait_for(state="visible",timeout=5500)
    page.locator("#modal #x").click(timeout=6500)
    assert page.locator("#sound840").get_attribute("aria-pressed") == "false"
    sound = page.locator("#sound840")
    def tap_sound():
        if mobile:
            sound.tap(timeout=6500)
        else:
            if not sound.is_visible():
                page.locator('#luxMenuToggle').click(timeout=6500)
            sound.click(timeout=6500)
    if mobile:
        assert sound.inner_text() == "Ton an"
    tap_sound()
    page.wait_for_function("LuxAudio840.active",timeout=5000)
    page.evaluate("weatherAudioFixture.sample(0)")
    page.evaluate("""() => {
      window.weatherAudioFixture.fixtureCar={driving:true,speed:14,vehicleType:'car',fuelType:'diesel'};
      window.LuxPlayerCar840=weatherAudioFixture.fixtureCar;
      window.weatherAudioFixture.interior=null;
      Object.defineProperty(LuxInteriors530,'inside',{configurable:true,get:()=>weatherAudioFixture.interior});
      LuxLife.state.hour=14;
      window.weatherAudioFixture.tickTimer=setInterval(()=>weatherAudioFixture.tick(.016),17);
    }""")
    def capture(wait=550):
        page.wait_for_timeout(wait)
        return page.evaluate("weatherAudioFixture.state()")
    print(f"{fixture_id}: actual portal entered and opted in",flush=True)
    dry = capture()
    assert dry["sample"] > .0003 and dry["rain"] < .0005 and dry["road"] > .012, dry
    weather["current"] = {"weather_code":61,"rain":1,"cloud_cover":95}
    page.evaluate("LuxWeather770.refresh()")
    page.wait_for_function("LuxWeather770.state==='rain'")
    wet = capture(700)
    assert wet["rain"] > .016 and wet["roadFrequency"] > dry["roadFrequency"] + 450 and wet["road"] > dry["road"],(dry,wet)
    page.evaluate("weatherAudioFixture.fixtureCar.driving=false;LuxLife.state.hour=23")
    night = capture(700)
    assert .010 < night["rain"] < wet["rain"]*.85 and night["ambient"] < dry["ambient"],night
    page.evaluate("weatherAudioFixture.interior='colosseum'")
    indoors = capture(700)
    assert .002 < indoors["rain"] < night["rain"]*.45,indoors
    print(f"{fixture_id}: dry, wet, night and indoor verified",flush=True)
    page.locator("#luxConcert11521 .concert-play").click(timeout=8000)
    page.wait_for_function("LuxConcert11521.playing",timeout=12000)
    concert = capture(650)
    assert concert["rain"] < .0002 and concert["ambient"] < .0004 and concert["road"] < .0002,concert
    page.evaluate("weatherAudioFixture.interior=null;LuxLife.state.hour=14")
    page.wait_for_function("!LuxConcert11521.playing",timeout=5000)
    assert capture(700)["rain"] > .016
    page.evaluate("""() => {
      Object.defineProperty(document,'hidden',{configurable:true,value:true});
      document.dispatchEvent(new Event('visibilitychange'));
    }""")
    hidden = capture(240)
    assert hidden["master"] == 0 and hidden["sample"] < .00001,hidden
    page.evaluate("""() => {
      delete document.hidden;document.dispatchEvent(new Event('visibilitychange'));
      dispatchEvent(new PageTransitionEvent('pagehide',{persisted:true}));
    }""")
    away=capture(220)
    assert away["master"] == 0 and away["sample"] < .00001,away
    page.evaluate("dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}))")
    back=capture(460)
    assert back["master"] > .3 and back["sample"] > .0002,back
    tap_sound()
    muted=capture(480)
    assert muted["master"] < .0001 and muted["sample"] < .00001 and not page.evaluate("LuxAudio840.active"),muted
    page.reload(wait_until="domcontentloaded",timeout=35000)
    page.wait_for_selector("#portalLever1500",state="visible",timeout=18000)
    assert page.evaluate("weatherAudioFixture.contexts.length") == 0
    print(json.dumps({"client":"landscape touch" if mobile else "desktop","dry":dry,"wet":wet,
                      "night":night,"indoors":indoors,"concertCityBus":concert,
                      "hidden":hidden,"pagehide":away,"restored":back,"muted":muted}),flush=True)
    ctx.close()

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM"),
        args=["--no-sandbox","--use-angle=swiftshader","--enable-unsafe-swiftshader","--disable-background-networking"])
    for mobile in (False,True): run(browser,mobile)
    browser.close()
server.shutdown()
