/** Keep an interrupted WebGL canvas from looking like a permanent input freeze. */
export function installGraphicsRecovery(canvas, opts = {}) {
  const page = opts.page || document;
  const reload = opts.reload || (() => location.reload());
  let phase = 'ready';
  let panel, heading, detail, retry;
  function show(next) {
    phase = next;
    if (!panel) {
      panel = page.createElement('section');
      panel.id = 'graphicsRecovery11545';
      panel.setAttribute('role','region');
      panel.setAttribute('aria-label','Lux City Grafik');
      panel.style.cssText = 'position:fixed;inset:0;z-index:2147483647;display:grid;visibility:visible!important;place-items:center;padding:12px;background:#0a1422d8;color:white;font:16px/1.35 system-ui,sans-serif;pointer-events:auto;';
      const card = page.createElement('div');
      card.style.cssText = 'width:min(420px,90vw);box-sizing:border-box;padding:18px;border:1px solid #8090a9;border-radius:16px;background:#182638;box-shadow:0 12px 38px #0007;max-height:90vh;overflow:auto;text-align:left;';
      heading = page.createElement('strong');
      heading.setAttribute('role','status');
      heading.style.cssText = 'font-size:clamp(17px,4vw,23px);';
      detail = page.createElement('p');
      detail.style.cssText = 'margin:8px 0 12px;';
      retry = page.createElement('button');
      retry.type = 'button';
      retry.textContent = 'Spiel neu laden';
      retry.style.cssText = 'min-height:44px;background:#ffc25b;color:#152233;padding:8px 13px;border:0;border-radius:8px;font-weight:700;';
      retry.addEventListener('click',() => {
        if (phase === 'ready') return;
        reload();
      });
      card.append(heading, detail, retry);
      panel.append(card);
    }
    heading.textContent = next === 'unavailable' ? 'Die Spielgrafik konnte nicht starten' : 'Die Spielgrafik ist kurz unterbrochen';
    detail.textContent = next === 'unavailable'
      ? 'Du kannst es mit Neuladen noch einmal versuchen. Nicht gespeicherter Fortschritt kann verloren gehen.'
      : 'Das Spiel wartet auf die Grafik. Falls das Bild nicht zurückkommt, kannst du neu laden. Nicht gespeicherter Fortschritt kann verloren gehen.';
    if (!panel.isConnected) page.body.append(panel);
  }
  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    if (phase !== 'ready') return;
    show('lost');
    opts.onInterrupted?.();
  });
  canvas.addEventListener('webglcontextrestored', () => {
    if (phase !== 'lost') return;
    phase = 'ready';
    panel?.remove();
    opts.onRestored?.();
  });
  return {
    get paused() { return phase !== 'ready'; },
    unavailable() {
      if (phase === 'unavailable') return;
      show('unavailable');
      opts.onInterrupted?.();
    }
  };
}
