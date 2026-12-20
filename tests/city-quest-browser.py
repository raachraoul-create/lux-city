"""Small browser integration for game map and quest controls using local state, not live game login."""
import os, threading
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
class Handler(SimpleHTTPRequestHandler):
 def do_GET(self):
  if self.path=='/quest-test':
   html='''<!doctype html><body class="game-ready"><div id="modal" hidden></div>
<script>
window.LuxWorld={npcs:[],player:{position:{x:0,z:0}},roads:[],houseSites:[]};
window.LuxSystems330={doors:{bakery:{x:-92,z:-85.3},townhall:{x:-150,z:27},colosseum:{x:195,z:135}}};
</script><script src="/navigation-v861.js"></script><script type="module" src="/city-quest-v11546.js"></script>'''
   self.send_response(200);self.send_header('Content-Type','text/html');self.end_headers();self.wfile.write(html.encode());return
  return super().do_GET()
 def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=root))
threading.Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 br=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--disable-background-networking'])
 for mobile in [False,True]:
  context=br.new_context(has_touch=mobile,viewport={'width':844 if mobile else 1280,'height':390 if mobile else 800})
  p=context.new_page()
  p.goto(f'http://127.0.0.1:{server.server_port}/quest-test')
  p.evaluate('LuxNavigation861.open()')
  p.get_by_role('button',name='🥐 Die verschwundene Frühstückstüte').click()
  hud=p.locator('#cityQuest11546')
  assert hud.is_visible()
  assert hud.get_by_role('button',name='Hinweis lesen').is_hidden()
  p.evaluate("window.LuxHomes520={inside:true};Object.assign(LuxWorld.player.position,LuxSystems330.doors.bakery)")
  hud.get_by_text('Geh für die Suche nach draußen').wait_for(timeout=2000)
  assert hud.get_by_role('button',name='Hinweis lesen').is_hidden()
  p.evaluate("window.LuxHomes520.inside=false")
  for i,name in enumerate(['bakery','townhall','colosseum'],start=1):
   p.evaluate('key=>Object.assign(LuxWorld.player.position,LuxSystems330.doors[key])',name)
   hud.get_by_role('button',name='Hinweis lesen').click(timeout=4000)
   assert f'{i} / 3' in hud.inner_text()
  assert 'Backstage' in hud.inner_text()
  hud.get_by_role('button',name='Fertig').click()
  assert hud.is_hidden()
  assert p.locator('#navWay840').is_hidden()
  context.close()
 print('Quest starts from real map UI; proximity, sequential clues, ending and waypoint cleanup passed on desktop and landscape touch.')
