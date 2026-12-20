"""Two independent Chromium contexts, actual game entry, pinned local Three JS.

Run with Python Playwright, Chromium and THREE_BUILD=/.../three/package/build.
The SDK module is an isolated deterministic fixture, not a Supabase integration.
No hosted API requests are permitted.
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
    route.abort()

def open_player(browser, person, mobile):
    context = browser.new_context(viewport={"width":844 if mobile else 1050,"height":390 if mobile else 640},
                                  has_touch=mobile)
    context.route("https://**/*", intercepted)
    page = context.new_page()
    # Limit the 3-D frame loop for software-rendered dual-browser QA. Session,
    # network timers, controls, scene creation and avatar groups are unchanged.
    page.add_init_script("""(() => {
      const raf=requestAnimationFrame.bind(window);
      window.requestAnimationFrame=fn=>{
        if(fn.name==='loop' && fn.toString().includes('document.hidden')) {
          window.fixtureFrame=fn; return 0;
        }
        return raf(fn);
      };
      localStorage.setItem('luxcity_avatar_current',JSON.stringify({gender:'Männlich',hair:'Kurz'}));
    })()""")
    page.goto(f"http://127.0.0.1:{server.server_port}/", wait_until="domcontentloaded", timeout=35000)
    page.locator("#portalLever1500").click(timeout=15000)
    page.locator("#loginEmail").fill(f"{person}@fixture.invalid")
    page.locator("#loginPass").fill("local-fixture-test")
    page.wait_for_function("!!window.LuxAccounts794",timeout=20000,polling=100)
    page.locator("#loginBtn").click(no_wait_after=True, timeout=10000)
    page.wait_for_function(
        """id => document.body.classList.contains('game-ready') &&
        LuxMultiplayer500.playerId === id &&
        LuxMultiplayer500.realtimeStatus === 'SUBSCRIBED' &&
        __multiFixture.sent.length > 0""", arg=person, timeout=30000,polling=100)
    assert page.locator("#online432").text_content() == "LIVE 1 · CHAT"
    return page

snapshot = """id => {
    const a=LuxMultiplayer500.remotePlayers.get(id);
    return a ? {x:a.userData.targetPos.x, seen:a.userData.lastSeen, moving:a.userData.moving}
             : null;
}"""
deliver = "p => __multiFixture.channels[0].deliver(p)"
rows = "r => __multiFixture.rows=r"
leave = "({id,remain}) => __multiFixture.channels[0].leave([{id}],remain ? {[id]:[{id}]} : {})"

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM", "/usr/bin/chromium"),
        args=["--no-sandbox","--use-angle=swiftshader","--enable-unsafe-swiftshader","--disable-background-networking"])
    alice = open_player(browser, "Alice", False)
    bob = open_player(browser, "Bob", True)
    a = alice.evaluate("__multiFixture.sent.at(-1)")
    b = bob.evaluate("__multiFixture.sent.at(-1)")
    alice.evaluate(deliver, b)
    bob.evaluate(deliver, a)
    assert alice.locator("#online432").text_content() == bob.locator("#online432").text_content() == "LIVE 2 · CHAT"
    print("Both independent desktop/touch sessions see each other", flush=True)

    newer = bob.evaluate("""() => {
      LuxWorld.player.position.x += 8;
      LuxMultiplayer500.forceSync();
      return __multiFixture.sent.at(-1);
    }""")
    assert b["x"] != newer["x"] and newer["moving"]
    alice.evaluate(deliver, newer)
    alice.evaluate(deliver, b)
    assert alice.evaluate(snapshot, "Bob")["x"] == newer["x"], "out-of-order broadcast rewound Bob"

    stale = dict(b, updated_at=b["sent_at"])
    alice.evaluate(rows, [stale])
    # Force polling while fresh live data is in use, and after the priority window.
    alice.evaluate("LuxMultiplayer500.forceSync()")
    fresh = alice.evaluate(snapshot, "Bob")
    alice.wait_for_timeout(3000)
    assert alice.evaluate(snapshot, "Bob") == fresh, "stale database row changed avatar or heartbeat"
    print("Delayed broadcast and repeated old REST row cannot rewind or refresh the avatar", flush=True)

    alice.evaluate(leave, dict(id="Bob",remain=True))
    assert alice.evaluate(snapshot, "Bob") is not None, "tab leave removed remaining tab"
    alice.evaluate(leave, dict(id="Bob",remain=False))
    assert alice.evaluate(snapshot, "Bob") is None
    alice.evaluate("LuxMultiplayer500.forceSync()")
    alice.wait_for_timeout(1250)
    assert alice.evaluate(snapshot, "Bob") is None, "database resurrected just-departed avatar"

    # With no presence leave event (REST fallback only), an entirely new
    # participant is shown but duplicate polling does not extend its heartbeat.
    fallback = dict(b, id="RestOnly", name="RestOnly", updated_at=alice.evaluate("new Date().toISOString()"))
    alice.evaluate(rows, [fallback])
    alice.evaluate("LuxMultiplayer500.forceSync()")
    alice.wait_for_function("LuxMultiplayer500.remotePlayers.has('RestOnly')",timeout=6000)
    first = alice.evaluate(snapshot, "RestOnly")
    alice.wait_for_timeout(2400)
    assert alice.evaluate(snapshot, "RestOnly") == first
    print("Same-account tab leave, final departure, and REST-only fallback all verified", flush=True)
    for expected in [2,3]:
        alice.evaluate("""() => {
          dispatchEvent(new PageTransitionEvent('pagehide',{persisted:true}));
          if (LuxMultiplayer500.realtimeStatus !== 'CLOSED') throw Error('channel stayed active');
          // Return before the retired channel's server acknowledgement.
          dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}));
          dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}));
        }""")
        alice.wait_for_function(
            """n => __multiFixture.channels.length === n &&
            LuxMultiplayer500.realtimeStatus === 'SUBSCRIBED'""", arg=expected, timeout=6000)
        assert alice.evaluate("__multiFixture.removed") == expected-1
        alice.evaluate("""() => __multiFixture.channels[0].signal('CHANNEL_ERROR')""")
        assert alice.evaluate("LuxMultiplayer500.realtimeStatus") == "SUBSCRIBED"
        peer = bob.evaluate("LuxMultiplayer500.forceSync(); __multiFixture.sent.at(-1)")
        alice.evaluate("p => __multiFixture.channels.at(-1).deliver(p)", peer)
        assert alice.evaluate(snapshot, "Bob")["x"] == peer["x"]
    print("Two simulated browser Back restores reconnect once, ignore retired callbacks and receive a peer", flush=True)
    # SDK recovery within the grace window must not recreate its channel.
    alice.evaluate("""() => {
      const cc=__multiFixture.channels.at(-1);
      cc.signal('CHANNEL_ERROR');
      cc.signal('SUBSCRIBED');
    }""")
    alice.wait_for_timeout(4350)
    assert alice.evaluate("__multiFixture.channels.length") == 3
    assert alice.evaluate("LuxMultiplayer500.realtimeStatus") == "SUBSCRIBED"

    # An unexpected terminal status cannot leave the game in SYNC forever.
    alice.evaluate("""() => {
      __multiFixture.joinStatus='TIMED_OUT';
      const cc=__multiFixture.channels.at(-1);
      cc.signal('CLOSED');
      cc.signal('CLOSED');
    }""")
    assert alice.locator("#online432").text_content().startswith("SYNC ")
    alice.wait_for_function("__multiFixture.channels.length === 4 && LuxMultiplayer500.realtimeStatus === 'TIMED_OUT'",
                            timeout=9500, polling=100)
    assert alice.evaluate("__multiFixture.channels.filter(c=>!c.retired).length") == 1
    alice.evaluate("__multiFixture.channels[2].signal('SUBSCRIBED')")
    assert alice.evaluate("LuxMultiplayer500.realtimeStatus") == "TIMED_OUT"
    alice.wait_for_timeout(4350)
    assert alice.evaluate("__multiFixture.channels.length") == 4, "failed retry did not back off"
    alice.evaluate("__multiFixture.joinStatus='SUBSCRIBED'")
    alice.wait_for_function("__multiFixture.channels.length === 5 && LuxMultiplayer500.realtimeStatus === 'SUBSCRIBED'",
                            timeout=10000, polling=100)
    assert alice.evaluate("__multiFixture.channels.filter(c=>!c.retired).length") == 1
    peer = bob.evaluate("LuxMultiplayer500.forceSync(); __multiFixture.sent.at(-1)")
    alice.evaluate("p => __multiFixture.channels.at(-1).deliver(p)", peer)
    assert alice.evaluate(snapshot, "Bob")["x"] == peer["x"]
    alice.evaluate("id => __multiFixture.channels[3].leave([{id}],{})", "Bob")
    assert alice.evaluate(snapshot, "Bob") is not None, "old presence callback removed Bob"
    print("SDK self-recovery cancels retry; terminal failure reopens once, backs off, then receives fresh position", flush=True)

    # Real Chromium offline toggle suppresses retries; online rearms without reload.
    alice.context.set_offline(True)
    alice.evaluate("__multiFixture.channels.at(-1).signal('CHANNEL_ERROR')")
    alice.wait_for_timeout(4350)
    assert alice.evaluate("__multiFixture.channels.length") == 5
    alice.context.set_offline(False)
    alice.wait_for_function("__multiFixture.channels.length === 6 && LuxMultiplayer500.realtimeStatus === 'SUBSCRIBED'",
                            timeout=9500, polling=100)
    # While an error is pending, pagehide and actual logout cancel the timer.
    alice.evaluate("""() => {
      __multiFixture.channels.at(-1).signal('CHANNEL_ERROR');
      dispatchEvent(new PageTransitionEvent('pagehide',{persisted:true}));
    }""")
    alice.wait_for_timeout(4350)
    assert alice.evaluate("__multiFixture.channels.length") == 6
    alice.evaluate("dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}))")
    alice.wait_for_function("__multiFixture.channels.length === 7 && LuxMultiplayer500.realtimeStatus === 'SUBSCRIBED'",
                            timeout=7500, polling=100)
    alice.evaluate("__multiFixture.channels.at(-1).signal('TIMED_OUT')")
    with alice.expect_navigation(wait_until="domcontentloaded",timeout=12000):
        alice.locator("#logout").evaluate("(el) => el.click()")
    alice.wait_for_timeout(4350)
    assert alice.evaluate("__multiFixture.channels.length") == 0
    assert not alice.evaluate("document.body.classList.contains('game-ready')")
    print("Offline suppressed retry, online rearmed, pagehide cancelled, actual logout stayed disconnected", flush=True)
    browser.close()
server.shutdown()
