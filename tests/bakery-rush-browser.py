"""Full local game-portal and bakery mini-game test, no live accounts or traffic."""
import os
from pathlib import Path
src=Path(__file__).with_name('multiplayer-browser.py').read_text()
exec(src.split('snapshot =')[0])

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ["CHROMIUM"],
        args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-background-networking'])
    for mobile in [False,True]:
        page=open_player(browser,'BakerTouch' if mobile else 'BakerDesk',mobile)
        if page.locator('#x').is_visible():
            page.locator('#x').click(timeout=15000)
        if mobile:
            page.locator('#navMini840 .radar840').tap(timeout=10000)
        else:
            page.keyboard.press('m')
        entry=page.get_by_role('button',name='🥨 Backstuben-Chaos')
        (entry.tap if mobile else entry.click)(timeout=10000)
        dialog=page.get_by_role('dialog',name='Backstuben-Chaos',exact=False)
        def select(text):
            btn=dialog.get_by_role('button',name=text,exact=True)
            (btn.tap if mobile else btn.click)(timeout=10000)
        assert not page.locator('#navBig840').is_visible()
        select('Bestellung abdecken')
        assert not dialog.get_by_text('Bestellung: Brezel → Croissant').is_visible()
        select('Bestellung zeigen')
        select('Baguette')
        assert 'Probier' in dialog.get_by_role('status').inner_text()
        select('Brezel')
        select('Croissant')
        assert 'Pünktlich' in dialog.get_by_role('status').inner_text()
        for item in ['Baguette','Baguette','Croissant','Brezel','Croissant','Brezel']:
            select(item)
        assert 'Schicht geschafft' in dialog.inner_text()
        select('Nochmal spielen')
        assert 'Kunde 1 / 3' in dialog.inner_text()
        if mobile:
            select('Zur Stadt')
        else:
            page.keyboard.press('Escape')
        assert dialog.is_hidden()
        if mobile:
            page.locator('#navMini840 .radar840').tap(timeout=10000)
        else:
            page.keyboard.press('m')
        (entry.tap if mobile else entry.click)(timeout=10000)
        dialog.wait_for(state='visible',timeout=10000)
        page.evaluate("window.dispatchEvent(new Event('pagehide'))")
        assert dialog.is_hidden()
        page.context.close()
        print('full portal, real map, wrong/right choices, all orders, reset, close and pagehide: '+('landscape touch' if mobile else 'desktop'),flush=True)
    browser.close()
