const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

(async () => {
  const timers = new Map(), channels = [], events = {};
  let id = 0, removed = 0;
  let online = true, loggedIn = true;
  const setTimeout = (fn, delay) => (timers.set(++id, { fn, delay }), id);
  const indicator = {};
  const sb = {
    channel() {
      assert.equal(channels.filter(c => !c.removed).length, 0,
        "replacement created before active channel retires");
      const c = { on: () => c, subscribe: fn => { c.code = fn; } };
      channels.push(c);
      return c;
    },
    async removeChannel(c) {
      c.removed = true;
      removed++;
      c.code("CLOSED");
    }
  };
  const ctx = vm.createContext({
    setTimeout, clearTimeout: handle => timers.delete(handle),
    setInterval() {}, console, queueMicrotask,
    navigator: { get onLine() { return online; } },
    document: {
      body: { classList: { contains: () => loggedIn } },
      getElementById: () => indicator, querySelector: () => null
    },
    window: { LuxWorld: { scene: {}, player: {} },
      LuxAccount: { session: { user: { id: "local-fixture" } } },
      addEventListener(name, fn) { events[name] = fn; }
    }
  });
  const source = fs.readFileSync("multiplayer-v432.js", "utf8")
    .replace(/^import .*?;\n/, "const createClient = () => ({});\n");
  vm.runInContext(source + "\n;globalThis.run = { startRealtime, init(c){ client=c; } };", ctx);
  ctx.run.init(sb);
  ctx.run.startRealtime();
  for (const delay of [4000, 8000, 16000, 30000, 30000]) {
    const owner = channels.at(-1), before = channels.length;
    owner.code("CHANNEL_ERROR");
    owner.code("TIMED_OUT");
    assert.equal(timers.size, 1, "duplicate errors must not stack timers");
    const [[handle, pending]] = timers;
    assert.equal(pending.delay, delay);
    timers.delete(handle);
    pending.fn();
    // Retirement Promise must settle before replacement.
    for (let i=0; i<10; i++) await Promise.resolve();
    assert.equal(channels.length, before + 1);
    owner.code("CLOSED");
    assert.equal(timers.size, 0, "stale channel armed a retry");
  }
  assert.equal(removed, 5);
  const owner = channels.at(-1);
  owner.code("CHANNEL_ERROR");
  assert.equal(timers.size, 1);
  online = false;
  events.offline();
  assert.equal(timers.size, 0);
  online = true;
  loggedIn = false;
  events.online();
  assert.equal(timers.size, 0);
  console.log("PASS multiplayer retries are single, bounded 4/8/16/30/30s, stale-safe, offline/logout guarded");
})().catch(error => { console.error(error); process.exitCode = 1; });
