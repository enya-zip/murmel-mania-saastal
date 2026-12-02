"use strict";
(() => {
  var __defProp = Object.defineProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };

  // app/pages/web-shim.js
  var NativeRequest = globalThis.Request;
  var NativeResponse = globalThis.Response;
  function copyHeaders(target, source) {
    if (!source) return;
    new Headers(source).forEach((value, key) => target.set(key, value));
  }
  var Request = class _Request extends NativeRequest {
    constructor(input, init) {
      let bodyInit;
      let method;
      const headers = new Headers();
      if (input instanceof _Request) {
        copyHeaders(headers, input._h);
        bodyInit = input._body;
        method = input.method;
      } else if (input instanceof NativeRequest) {
        copyHeaders(headers, input.headers);
        method = input.method;
      }
      if (init instanceof _Request) {
        init = { method: init.method, body: init._body, headers: init._h };
      }
      if (init) {
        if (init.headers !== void 0) {
          const fresh = new Headers();
          copyHeaders(fresh, init.headers);
          headers.forEach((_, key) => headers.delete(key));
          fresh.forEach((value, key) => headers.set(key, value));
        }
        if (init.method !== void 0) method = init.method;
        if (init.body !== void 0) bodyInit = init.body;
      }
      const url = typeof input === "string" || input instanceof URL ? String(input) : input.url;
      const m = String(method || "GET").toUpperCase();
      super(url, { method: m, body: m === "GET" || m === "HEAD" ? void 0 : bodyInit });
      this._h = headers;
      this._body = m === "GET" || m === "HEAD" ? void 0 : bodyInit;
    }
    get headers() {
      return this._h;
    }
    clone() {
      return new _Request(this);
    }
  };
  var Response = class _Response extends NativeResponse {
    constructor(body, init = {}) {
      const upgrade = init && init.status === 101;
      super(upgrade ? null : body, upgrade ? { status: 200 } : init);
      this.webSocket = init && init.webSocket || null;
      if (upgrade) Object.defineProperty(this, "status", { value: 101 });
    }
    static json(data, init = {}) {
      const headers = new Headers(init.headers);
      if (!headers.has("content-type")) headers.set("content-type", "application/json");
      return new _Response(JSON.stringify(data), { ...init, headers });
    }
  };
  var SocketEnd = class {
    constructor() {
      this.readyState = 1;
      this.peer = null;
      this.listeners = {};
      this._att = null;
      this.onDeliver = null;
      this.onPeerClose = null;
    }
    accept() {
    }
    addEventListener(type, fn) {
      var _a;
      ((_a = this.listeners)[type] || (_a[type] = [])).push(fn);
    }
    removeEventListener(type, fn) {
      this.listeners[type] = (this.listeners[type] || []).filter((f) => f !== fn);
    }
    dispatch(type, event) {
      for (const fn of this.listeners[type] || []) {
        try {
          fn(event);
        } catch (err) {
          console.error(err);
        }
      }
    }
    send(data) {
      if (this.readyState !== 1) throw new Error("WebSocket is closed");
      const peer = this.peer;
      setTimeout(() => {
        if (peer.readyState !== 1) return;
        if (peer.onDeliver) peer.onDeliver(data);
        else peer.dispatch("message", { type: "message", data });
      }, 0);
    }
    close(code = 1e3, reason = "") {
      if (this.readyState === 3) return;
      this.readyState = 3;
      const peer = this.peer;
      if (peer && peer.readyState !== 3) {
        peer.readyState = 3;
        setTimeout(() => {
          if (peer.onPeerClose) peer.onPeerClose(code, reason);
          else peer.dispatch("close", { type: "close", code, reason, wasClean: true });
        }, 0);
      }
    }
    serializeAttachment(value) {
      this._att = value === void 0 ? null : JSON.parse(JSON.stringify(value));
    }
    deserializeAttachment() {
      return this._att === null ? null : JSON.parse(JSON.stringify(this._att));
    }
  };
  var WebSocketPair = class {
    constructor() {
      const a = new SocketEnd();
      const b = new SocketEnd();
      a.peer = b;
      b.peer = a;
      this[0] = a;
      this[1] = b;
    }
  };
  var WebSocketRequestResponsePair = class {
    constructor(request, response) {
      this.request = request;
      this.response = response;
    }
  };

  // app/src/worker.ts
  var worker_exports = {};
  __export(worker_exports, {
    Room: () => Room,
    default: () => worker_default
  });

  // app/pages/cf-shim.js
  var DurableObject = class {
    constructor(ctx, env) {
      this.ctx = ctx;
      this.env = env;
    }
  };

  // app/src/logic.js
  var meta = { game: "Murmel Mania", minPlayers: 1, maxPlayers: 1 };
  var LEVELS = [{ "id": 1, "target": { "x": 290, "y": 360, "width": 110 }, "wind": 0, "rocks": [], "flowers": [{ "x": 116, "y": 219.47500000000014 }, { "x": 170, "y": 107.74999999999979 }, { "x": 217.25, "y": 136.97499999999954 }] }, { "id": 2, "target": { "x": 275, "y": 300, "width": 108.4 }, "wind": 0, "rocks": [], "flowers": [{ "x": 111.5, "y": 238.52291666666684 }, { "x": 161.75, "y": 120.342361111111 }, { "x": 206, "y": 127.26666666666631 }] }, { "id": 3, "target": { "x": 310, "y": 385, "width": 106.8 }, "wind": 0, "rocks": [], "flowers": [{ "x": 121.25, "y": 178.77777777777814 }, { "x": 180.5, "y": 57.9187500000003 }, { "x": 232.25, "y": 104.82916666666694 }] }, { "id": 4, "target": { "x": 250, "y": 275, "width": 105.2 }, "wind": -18, "rocks": [{ "x": 206, "y": 309, "r": 19 }], "flowers": [{ "x": 114.8937499999999, "y": 210.20486111111146 }, { "x": 161.66249999999957, "y": 80.72916666666687 }, { "x": 197.97124999999906, "y": 88.24236111111122 }] }, { "id": 5, "target": { "x": 300, "y": 340, "width": 103.6 }, "wind": 12, "rocks": [{ "x": 168, "y": 390, "r": 19 }], "flowers": [{ "x": 112.53749999999987, "y": 254.84374999999994 }, { "x": 167.4549999999995, "y": 149.22083333333282 }, { "x": 218.71249999999904, "y": 163.78124999999912 }] }, { "id": 6, "target": { "x": 270, "y": 255, "width": 102 }, "wind": -8, "rocks": [{ "x": 185, "y": 363, "r": 19 }], "flowers": [{ "x": 114.86944444444453, "y": 204.37152777777814 }, { "x": 165.71333333333368, "y": 68.18958333333364 }, { "x": 207.82166666666737, "y": 72.38750000000027 }] }, { "id": 7, "target": { "x": 315, "y": 370, "width": 100.4 }, "wind": 15, "rocks": [{ "x": 202, "y": 336, "r": 19 }], "flowers": [{ "x": 115.44374999999998, "y": 247.22083333333327 }, { "x": 173.70416666666662, "y": 146.5194444444439 }, { "x": 228.15624999999994, "y": 171.0208333333324 }] }, { "id": 8, "target": { "x": 265, "y": 315, "width": 98.8 }, "wind": -15, "rocks": [{ "x": 164, "y": 309, "r": 19 }], "flowers": [{ "x": 117.58645833333334, "y": 198.6131944444448 }, { "x": 168.26875, "y": 69.70416666666686 }, { "x": 208.08125000000004, "y": 91.37083333333344 }] }, { "id": 9, "target": { "x": 290, "y": 352, "width": 97.2 }, "wind": 10, "rocks": [{ "x": 181, "y": 390, "r": 22 }], "flowers": [{ "x": 111.44444444444436, "y": 265.4444444444443 }, { "x": 163.73333333333298, "y": 167.1999999999993 }, { "x": 212.69791666666595, "y": 182.67708333333223 }] }, { "id": 10, "target": { "x": 275, "y": 292, "width": 95.6 }, "wind": -15, "rocks": [{ "x": 198, "y": 363, "r": 22 }], "flowers": [{ "x": 119.68750000000001, "y": 207.32500000000036 }, { "x": 172.825, "y": 78.4500000000002 }, { "x": 214.25520833333331, "y": 91.51736111111121 }] }, { "id": 11, "target": { "x": 310, "y": 377, "width": 94 }, "wind": 22.5, "rocks": [{ "x": 160, "y": 336, "r": 22 }], "flowers": [{ "x": 111.55156249999999, "y": 280.8187499999997 }, { "x": 168.05468749999997, "y": 189.9062499999991 }, { "x": 222.45312499999997, "y": 207.4374999999986 }] }, { "id": 12, "target": { "x": 250, "y": 267, "width": 92.4 }, "wind": -22.5, "rocks": [{ "x": 177, "y": 309, "r": 22 }], "flowers": [{ "x": 116.134375, "y": 218.8875000000003 }, { "x": 163.6796875, "y": 88.98541666666685 }, { "x": 199.5171875, "y": 92.54375000000007 }] }, { "id": 13, "target": { "x": 300, "y": 332, "width": 90.8 }, "wind": 15, "rocks": [{ "x": 194, "y": 390, "r": 22 }], "flowers": [{ "x": 112.16666666666666, "y": 260.111111111111 }, { "x": 166.59999999999997, "y": 156.53333333333273 }, { "x": 218.67187499999997, "y": 167.26041666666566 }] }, { "id": 14, "target": { "x": 270, "y": 247, "width": 89.2 }, "wind": -10, "rocks": [{ "x": 156, "y": 363, "r": 22 }], "flowers": [{ "x": 115.52291666666676, "y": 207.36458333333368 }, { "x": 166.44305555555593, "y": 69.96527777777808 }, { "x": 208.04166666666745, "y": 69.54166666666694 }] }, { "id": 15, "target": { "x": 315, "y": 362, "width": 87.6 }, "wind": 18.75, "rocks": [{ "x": 173, "y": 336, "r": 22 }], "flowers": [{ "x": 113.54296875, "y": 260.26041666666646 }, { "x": 171.5078125, "y": 160.13749999999928 }, { "x": 227.12890625, "y": 179.5312499999989 }] }, { "id": 16, "target": { "x": 265, "y": 307, "width": 86 }, "wind": -18.75, "rocks": [{ "x": 190, "y": 309, "r": 22 }], "flowers": [{ "x": 119.02187499999994, "y": 210.28333333333364 }, { "x": 170.14375000000015, "y": 84.4083333333335 }, { "x": 208.75651041666706, "y": 100.05902777777783 }] }, { "id": 17, "target": { "x": 290, "y": 344, "width": 84.4 }, "wind": 12, "rocks": [{ "x": 207, "y": 390, "r": 25 }, { "x": 250, "y": 170, "r": 18 }], "flowers": [{ "x": 110.92999999999988, "y": 267.9499999999999 }, { "x": 164.02333333333289, "y": 167.79444444444377 }, { "x": 212.37749999999903, "y": 179.44374999999891 }] }, { "id": 18, "target": { "x": 275, "y": 284, "width": 82.8 }, "wind": -18, "rocks": [{ "x": 169, "y": 363, "r": 25 }, { "x": 110, "y": 188, "r": 18 }], "flowers": [{ "x": 119.3299999999999, "y": 254.82500000000002 }, { "x": 171.69874999999956, "y": 142.1687499999996 }, { "x": 213.36124999999916, "y": 140.71736111111042 }] }, { "id": 19, "target": { "x": 310, "y": 369, "width": 81.2 }, "wind": 27, "rocks": [{ "x": 186, "y": 336, "r": 25 }, { "x": 250, "y": 206, "r": 18 }], "flowers": [{ "x": 111.04374999999989, "y": 297.9374999999997 }, { "x": 166.61437499999965, "y": 213.82152777777694 }, { "x": 219.9093749999993, "y": 224.87152777777652 }] }, { "id": 20, "target": { "x": 250, "y": 259, "width": 79.6 }, "wind": -27, "rocks": [{ "x": 203, "y": 309, "r": 25 }, { "x": 110, "y": 170, "r": 18 }], "flowers": [{ "x": 115.56875000000007, "y": 263.14583333333337 }, { "x": 163.11062500000034, "y": 146.77986111111073 }, { "x": 198.7531250000007, "y": 135.885416666666 }] }, { "id": 21, "target": { "x": 300, "y": 324, "width": 78 }, "wind": 18, "rocks": [{ "x": 165, "y": 390, "r": 25 }, { "x": 250, "y": 188, "r": 18 }], "flowers": [{ "x": 111.59500000000007, "y": 300.32499999999976 }, { "x": 166.10125000000028, "y": 207.50208333333256 }, { "x": 216.20375000000058, "y": 205.2562499999988 }] }, { "id": 22, "target": { "x": 270, "y": 239, "width": 76.4 }, "wind": -12, "rocks": [{ "x": 182, "y": 363, "r": 25 }, { "x": 110, "y": 206, "r": 18 }], "flowers": [{ "x": 114.34166666666675, "y": 284.48611111111103 }, { "x": 165.0450000000003, "y": 172.1166666666662 }, { "x": 206.42500000000055, "y": 150.33333333333252 }] }, { "id": 23, "target": { "x": 315, "y": 354, "width": 74.8 }, "wind": 22.5, "rocks": [{ "x": 199, "y": 336, "r": 25 }, { "x": 250, "y": 170, "r": 18 }], "flowers": [{ "x": 112.39999999999999, "y": 270.57499999999976 }, { "x": 169.95, "y": 173.0861111111103 }, { "x": 224.5203125, "y": 187.0270833333321 }] }, { "id": 24, "target": { "x": 265, "y": 299, "width": 73.19999999999999 }, "wind": -22.5, "rocks": [{ "x": 161, "y": 309, "r": 25 }, { "x": 110, "y": 188, "r": 18 }], "flowers": [{ "x": 118.69999999999999, "y": 257.45 }, { "x": 169.19843749999998, "y": 147.41874999999956 }, { "x": 208.8796875, "y": 149.1104166666659 }] }];
  function setup(players) {
    return { players: [...players], owner: players[0], phase: "playing", level: 1, map: LEVELS[0], shots: 3, score: 0, seq: 0, won: false, last: null };
  }
  function validateAction(s, p, a) {
    if (!s || p !== s.owner || !a || typeof a !== "object" || Array.isArray(a)) return { ok: false, error: "Kein Spielzugriff." };
    if (a.type === "level" && s.seq === 0 && Number.isInteger(a.level) && a.level >= 1 && a.level <= 24) return { ok: true };
    if (s.phase !== "playing" || a.type !== "shoot" || a.seq !== s.seq) return { ok: false, error: "Sprung noch nicht bereit." };
    return Number.isFinite(a.vx) && a.vx >= 70 && a.vx <= 340 && Number.isFinite(a.vy) && a.vy >= -620 && a.vy <= -140 ? { ok: true } : { ok: false, error: "Ung\xFCltiger Sprung." };
  }
  function simulate(s, a) {
    const dt = 1 / 120, map = s.map;
    let x = 62, y = 486, vx = a.vx, vy = a.vy, hit = false, reason = "miss", landing = 0;
    const frames = [[0, x, y]], collected = [];
    for (let i = 1; i <= 600; i++) {
      const px = x, py = y;
      vx += map.wind * dt;
      vy += 430 * dt;
      x += vx * dt;
      y += vy * dt;
      for (let k = 0; k < map.flowers.length; k++) if (!collected.includes(k) && Math.hypot(x - map.flowers[k].x, y - map.flowers[k].y) < 23) collected.push(k);
      frames.push([i * dt, x, y]);
      if (map.rocks.some((r) => Math.hypot(x - r.x, y - r.y) < r.r + 11)) {
        reason = "rock";
        break;
      }
      const surface = map.target.y - 14;
      if (vy > 0 && py <= surface && y >= surface) {
        const f = (surface - py) / (y - py), land = px + (x - px) * f;
        if (Math.abs(land - map.target.x) <= map.target.width / 2 - 8) {
          x = land;
          y = surface;
          frames[frames.length - 1] = [i * dt, x, y];
          hit = true;
          landing = Math.abs(land - map.target.x);
          reason = "land";
          break;
        }
      }
      if (y > 600 || x > 420 || x < -25 || y < -200) break;
    }
    const precision = hit && landing < 14, score = hit ? 1e3 + (s.shots - 1) * 150 + collected.length * 100 + (precision ? 200 : 0) : 0;
    return { frames, hit, reason, collected, precision, score, duration: frames.at(-1)[0], vx: a.vx, vy: a.vy };
  }
  function applyAction(s, p, a) {
    if (!validateAction(s, p, a).ok) return s;
    if (a.type === "level") return { ...s, level: a.level, map: LEVELS[a.level - 1] };
    const last = simulate(s, a), shots = s.shots - 1;
    return { ...s, shots, seq: s.seq + 1, last, score: last.score, won: last.hit, phase: last.hit || shots === 0 ? "final" : "playing" };
  }
  function isGameOver(s) {
    return { over: s.phase === "final", winner: s.won ? s.owner : null };
  }
  function viewFor(s, p) {
    return { ...s, yourTurn: p === s.owner && s.phase === "playing" };
  }

  // app/src/protocol.ts
  var MAX_FRAME_BYTES = 16 * 1024;
  var MAX_PLAYER_ID = 64;
  var MAX_ACTION_BYTES = 4 * 1024;
  function isRecord(v) {
    return typeof v === "object" && v !== null && !Array.isArray(v);
  }
  function parseClientMessage(raw) {
    if (typeof raw !== "string") return { ok: false, error: "expected a text frame" };
    if (new TextEncoder().encode(raw).byteLength > MAX_FRAME_BYTES) {
      return { ok: false, error: "message too large" };
    }
    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch {
      return { ok: false, error: "invalid json" };
    }
    if (!isRecord(parsed)) return { ok: false, error: "expected a json object" };
    switch (parsed.type) {
      case "join": {
        const rawId = parsed.playerId;
        if (typeof rawId !== "string" && typeof rawId !== "number") {
          return { ok: false, error: "playerId required" };
        }
        const playerId = String(rawId).slice(0, MAX_PLAYER_ID);
        if (!playerId) return { ok: false, error: "playerId required" };
        return { ok: true, msg: { type: "join", playerId } };
      }
      case "action": {
        if (!("action" in parsed)) return { ok: false, error: "action required" };
        let size;
        try {
          size = new TextEncoder().encode(JSON.stringify(parsed.action) ?? "").byteLength;
        } catch {
          return { ok: false, error: "action is not serializable" };
        }
        if (size > MAX_ACTION_BYTES) return { ok: false, error: "action too large" };
        return { ok: true, msg: { type: "action", action: parsed.action } };
      }
      case "reset":
        return { ok: true, msg: { type: "reset" } };
      default:
        return { ok: false, error: `unknown message type: ${String(parsed.type)}` };
    }
  }

  // app/src/room.ts
  function freshGame() {
    return { status: "waiting", seats: [], state: null, result: null };
  }
  function resolveMeta(raw) {
    const meta2 = raw ?? {};
    const players = Array.isArray(meta2.players) ? meta2.players : [];
    const seats = (value, fallback) => Number.isInteger(value) && value >= 1 ? value : fallback;
    const minPlayers = seats(meta2.minPlayers, seats(players[0], 1));
    const maxPlayers = seats(meta2.maxPlayers, seats(players[1], minPlayers));
    const named = [meta2.game, meta2.name, meta2.title].find(
      (value) => typeof value === "string" && value.trim().length > 0
    );
    return {
      game: named ?? "Game",
      minPlayers,
      // A declared max below the min would wedge the room the same way.
      maxPlayers: Math.max(minPlayers, maxPlayers)
    };
  }
  var META = resolveMeta(meta);
  var PING = "__ping";
  var PONG = "__pong";
  var Room = class extends DurableObject {
    constructor(ctx, env) {
      super(ctx, env);
      ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair(PING, PONG));
    }
    // ── persistence ────────────────────────────────────────────────────────
    async load() {
      const [game, conns] = await Promise.all([
        this.ctx.storage.get("game"),
        this.ctx.storage.get("conns")
      ]);
      return { game: game ?? freshGame(), conns: conns ?? {} };
    }
    async save(game, conns) {
      await this.ctx.storage.put({ game, conns });
    }
    // ── protocol helpers ───────────────────────────────────────────────────
    /** Everyone's view of the room. Each player sees only `viewFor(state, them)`. */
    broadcast(game, conns) {
      const connected = Object.keys(conns).length;
      return Object.entries(conns).map(([connId, playerId]) => ({
        to: connId,
        data: {
          type: "state",
          status: game.status,
          seats: game.seats,
          you: playerId,
          connected,
          serverNow: Date.now(),
          view: game.state ? viewFor(game.state, playerId) : null,
          result: game.result,
          meta: META
        }
      }));
    }
    error(connId, error) {
      return [{ to: connId, data: { type: "error", error } }];
    }
    // ── connection lifecycle ───────────────────────────────────────────────
    /**
     * The only entry point: a WebSocket upgrade routed here by the Worker
     * (`/ws/<room>`). Anything else is a routing bug in the Worker, not a client
     * error, so it fails loudly rather than quietly serving something.
     */
    async fetch(request) {
      const path = new URL(request.url).pathname;
      if (path === "/internal/board") {
        const records = await this.ctx.storage.get("board-v2") ?? [];
        if (request.method === "GET") return Response.json({ season: "Murmel Mania \xB7 2026", records: records.map(({ id, ...r }) => r) }, { headers: { "Cache-Control": "no-store" } });
        if (request.method === "POST") {
          const entry = await request.json();
          const rateKey = request.headers.get("X-Rate-Key") || entry.id;
          const bucketKey = "rate:" + rateKey;
          const now = Date.now();
          const recent = (await this.ctx.storage.get(bucketKey) ?? []).filter((t) => now - t < 36e5);
          if (recent.length >= 20) return Response.json({ error: "Zu viele Eintr\xE4ge. Bitte sp\xE4ter erneut versuchen." }, { status: 429 });
          await this.ctx.storage.put(bucketKey, [...recent, now]);
          const old = records.find((r) => r.id === entry.id);
          const next = old && (old.score > entry.score || old.score === entry.score && old.floors >= entry.floors) ? records : [...records.filter((r) => r.id !== entry.id), entry].sort((a, b) => b.score - a.score || b.floors - a.floors || a.date - b.date).slice(0, 100);
          await this.ctx.storage.put("board-v2", next);
          return Response.json({ ok: true, rank: next.findIndex((r) => r.id === entry.id) + 1 });
        }
        return new Response("method not allowed", { status: 405 });
      }
      if (path === "/submit") {
        if (request.method !== "POST") return new Response("method not allowed", { status: 405 });
        const raw = await request.text();
        if (raw.length > 512) return new Response("too large", { status: 413 });
        let body;
        try {
          body = JSON.parse(raw);
        } catch {
          return new Response("invalid JSON", { status: 400 });
        }
        if (!body || typeof body !== "object") return new Response("invalid body", { status: 400 });
        const { game } = await this.load();
        const state = game.state;
        if (!state || game.status !== "over" || state.phase !== "final" || body.playerId !== state.owner) return Response.json({ error: "Beende zuerst deine Runde." }, { status: 400 });
        const name = (typeof body.name === "string" ? body.name : "").trim().replace(/[<>\x00-\x1f]/g, "").slice(0, 20);
        if (name.length < 2) return Response.json({ error: "Bitte mindestens zwei Zeichen eingeben." }, { status: 400 });
        if (!Number.isInteger(state.score) || state.score < 0 || state.score > 1800 || state.shots < 0 || state.shots > 2 || state.level < 1 || state.level > 24) return Response.json({ error: "Dieses Ergebnis kann nicht gespeichert werden." }, { status: 400 });
        const run = await this.ctx.storage.get("runid");
        const previous = await this.ctx.storage.get("submitted-v2");
        if (run !== void 0 && previous === run) return Response.json({ ok: true, alreadySaved: true });
        const last = await this.ctx.storage.get("submit-at");
        if (last && Date.now() - last < 5e3) return Response.json({ error: "Bitte kurz warten und nochmals versuchen." }, { status: 429 });
        const board = this.env.ROOMS.get(this.env.ROOMS.idFromName("__board_v2_murmel_l" + state.level + (request.headers.get("X-Game-QA") === "1" ? "_qa" : "")));
        const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(request.headers.get("X-Game-IP") || state.owner));
        const rateKey = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
        const response = await board.fetch(new Request("https://internal/internal/board", { method: "POST", headers: { "X-Rate-Key": rateKey }, body: JSON.stringify({ id: state.owner, name, score: state.score, date: Date.now(), floors: state.shots }) }));
        if (response.status === 429) return response;
        if (!response.ok) return Response.json({ error: "Speichern fehlgeschlagen. Bitte erneut versuchen." }, { status: 503 });
        await this.ctx.storage.put({ "submitted-v2": run, "submit-at": Date.now() });
        return response;
      }
      if (request.headers.get("Upgrade") !== "websocket") {
        return new Response("expected a websocket upgrade", { status: 426 });
      }
      const pair = new WebSocketPair();
      const server = pair[1];
      this.ctx.acceptWebSocket(server);
      const connId = crypto.randomUUID().slice(0, 8);
      server.serializeAttachment({ connId });
      return new Response(null, { status: 101, webSocket: pair[0] });
    }
    connIdOf(ws) {
      const att = ws.deserializeAttachment();
      return att?.connId;
    }
    async webSocketMessage(ws, raw) {
      const connId = this.connIdOf(ws);
      if (!connId) return;
      try {
        await this.dispatch(await this.onMessage(connId, raw));
      } catch (err) {
        console.error("room message failed:", err instanceof Error ? err.stack : String(err));
        try {
          ws.send(JSON.stringify({ type: "error", error: "server error" }));
        } catch {
        }
      }
    }
    async webSocketClose(ws) {
      const connId = this.connIdOf(ws);
      if (!connId) return;
      const { game, conns } = await this.load();
      if (conns[connId] === void 0) return;
      const departing = conns[connId];
      delete conns[connId];
      const current = game.state;
      if (current?.phase === "active" && current.owner === departing && !Object.values(conns).includes(departing)) {
        const pause = { type: "pause", seq: current.seq, now: Date.now() };
        if (validateAction(game.state, departing, pause).ok) game.state = applyAction(game.state, departing, pause);
        await this.ctx.storage.deleteAlarm();
      }
      await this.save(game, conns);
      await this.dispatch(this.broadcast(game, conns));
    }
    async webSocketError(ws) {
      await this.webSocketClose(ws);
    }
    /**
     * Timer tick, requested by a handler returning `wakeIn`. The turn-based kernel
     * never schedules one; real-time games (countdowns, tick loops) do.
     */
    async alarm() {
      try {
        await this.dispatch(await this.onWake());
      } catch (err) {
        console.error("room alarm failed:", err instanceof Error ? err.stack : String(err));
      }
    }
    // ── game semantics (the previous engine's kernel, behaviour preserved) ──
    async onMessage(connId, raw) {
      const parsed = parseClientMessage(raw);
      if (!parsed.ok) return this.error(connId, parsed.error);
      const msg = parsed.msg;
      const { game, conns } = await this.load();
      if (msg.type === "join") {
        conns[connId] = msg.playerId;
        if (!game.seats.includes(msg.playerId) && game.seats.length < META.maxPlayers) {
          game.seats.push(msg.playerId);
        }
        if (game.status === "waiting" && game.seats.length >= META.minPlayers) {
          game.state = setup(game.seats);
          await this.ctx.storage.put({ "runid": Date.now(), "next-shot-at": 0 });
          game.status = "playing";
        }
        await this.save(game, conns);
        return this.broadcast(game, conns);
      }
      const playerId = conns[connId];
      if (!playerId) return this.error(connId, "join first");
      if (msg.type === "action") {
        if (game.status !== "playing") return this.error(connId, "game is not in progress");
        if (!game.seats.includes(playerId)) return this.error(connId, "spectators cannot act");
        const input = msg.action;
        const receivedAt = Date.now();
        const timedAction = { ...input, now: receivedAt };
        const nextShotAt = await this.ctx.storage.get("next-shot-at") ?? 0;
        if (input.type === "shoot" && receivedAt + 150 < nextShotAt) return this.error(connId, "Dein Murmeli ist noch unterwegs.");
        const verdict = validateAction(game.state, playerId, timedAction);
        if (!verdict.ok) return this.error(connId, verdict.error ?? "invalid action");
        game.state = applyAction(game.state, playerId, timedAction);
        const shot = game.state;
        if (shot.last) await this.ctx.storage.put("next-shot-at", receivedAt + shot.last.duration * 1e3);
        const end = isGameOver(game.state);
        if (end.over) {
          game.status = "over";
          game.result = end;
        }
        await this.save(game, conns);
        return { out: this.broadcast(game, conns), wakeIn: null };
      }
      if (!game.seats.includes(playerId)) return this.error(connId, "spectators cannot reset");
      const enough = game.seats.length >= META.minPlayers;
      game.state = enough ? setup(game.seats) : null;
      game.status = enough ? "playing" : "waiting";
      game.result = null;
      await this.ctx.storage.put({ "runid": Date.now(), "next-shot-at": 0 });
      await this.save(game, conns);
      return this.broadcast(game, conns);
    }
    /** Turn-based games schedule no timers; override for real-time loops. */
    async onWake() {
      return { wakeIn: null };
    }
    // ── fan-out ────────────────────────────────────────────────────────────
    /**
     * Send a handler's messages to their target sockets and apply any `wakeIn`.
     * Sockets are matched by the connId on their attachment, because after
     * hibernation `ctx.getWebSockets()` is the only handle we have on them.
     */
    async dispatch(res) {
      if (!res) return;
      const msgs = Array.isArray(res) ? res : res.out ?? [];
      const wakeIn = Array.isArray(res) ? void 0 : res.wakeIn;
      if (msgs.length) {
        const sockets = this.ctx.getWebSockets();
        const byId = /* @__PURE__ */ new Map();
        for (const s of sockets) {
          const id = this.connIdOf(s);
          if (id) byId.set(id, s);
        }
        for (const m of msgs) {
          if (!m) continue;
          const data = typeof m.data === "string" ? m.data : JSON.stringify(m.data);
          const targets = m.to === "*" ? sockets : Array.isArray(m.to) ? m.to.map((id) => byId.get(id)).filter((s) => Boolean(s)) : [byId.get(m.to)].filter((s) => Boolean(s));
          for (const t of targets) {
            try {
              t.send(data);
            } catch {
            }
          }
        }
      }
      if (wakeIn === null) await this.ctx.storage.deleteAlarm();
      else if (typeof wakeIn === "number") await this.ctx.storage.setAlarm(Date.now() + wakeIn);
    }
  };

  // app/src/worker.ts
  var WS_PREFIX = "/ws";
  var ROOM_RE = /^[A-Za-z0-9_-]{1,64}$/;
  var DEFAULT_ROOM = "main";
  var worker_default = {
    async fetch(request, env) {
      const url = new URL(request.url);
      if (url.pathname === "/api/leaderboard" && request.method === "GET") {
        return env.ROOMS.get(env.ROOMS.idFromName("__board_v2_murmel_l" + Math.max(1, Math.min(24, Math.floor(Number(url.searchParams.get("level")) || 1))) + (url.searchParams.get("qa") === "1" ? "_qa" : ""))).fetch(new Request("https://internal/internal/board"));
      }
      if (url.pathname.startsWith("/api/submit/")) {
        if (request.method !== "POST") return new Response("method not allowed", { status: 405 });
        if (request.headers.get("Origin") !== url.origin) return new Response("invalid origin", { status: 403 });
        const room = url.pathname.slice("/api/submit/".length);
        if (!/^solo-v2-[a-f0-9-]{36}$/.test(room)) return new Response("invalid room", { status: 400 });
        const forwarded = new Request("https://internal/submit", request);
        forwarded.headers.set("X-Game-QA", url.searchParams.get("qa") === "1" ? "1" : "0");
        forwarded.headers.set("X-Game-IP", request.headers.get("CF-Connecting-IP") || "unknown");
        return env.ROOMS.get(env.ROOMS.idFromName(room)).fetch(forwarded);
      }
      if (url.pathname === WS_PREFIX || url.pathname.startsWith(WS_PREFIX + "/")) {
        if (request.headers.get("Upgrade") !== "websocket") {
          return new Response("expected a websocket upgrade", { status: 426 });
        }
        const raw = url.pathname.slice(WS_PREFIX.length).replace(/^\/+/, "");
        const room = raw === "" ? DEFAULT_ROOM : raw;
        if (!ROOM_RE.test(room) || room.startsWith("__")) {
          return new Response("invalid room name", { status: 400 });
        }
        const id = env.ROOMS.idFromName(room);
        return env.ROOMS.get(id).fetch(request);
      }
      if (request.method === "GET" && request.headers.get("Accept")?.includes("text/html")) {
        return env.ASSETS.fetch(new Request(new URL("/", url), request));
      }
      return new Response("not found", { status: 404 });
    }
  };

  // app/pages/runtime.js
  (() => {
    const host = location.hostname;
    const params = new URLSearchParams(location.search);
    if (!(host.endsWith("github.io") || params.get("local") === "1")) return;
    const NativeWebSocket = globalThis.WebSocket;
    const NativeRequest2 = globalThis.Request;
    const nativeFetch = globalThis.fetch.bind(globalThis);
    const script = document.currentScript;
    const BASE = new URL("./", script && script.src || location.href);
    const basePath = BASE.pathname;
    const PREFIX = "hf-local:" + basePath + ":";
    const clone = (v) => v === void 0 ? void 0 : JSON.parse(JSON.stringify(v));
    class Storage {
      constructor(key, owner) {
        this.key = key;
        this.owner = owner;
        let data = null;
        try {
          data = JSON.parse(localStorage.getItem(key) || "null");
        } catch {
        }
        this.kv = data && data.kv || {};
        this.alarmAt = data && data.alarm || null;
        this.timer = null;
        if (this.alarmAt !== null) this.schedule();
      }
      save() {
        try {
          localStorage.setItem(this.key, JSON.stringify({ kv: this.kv, alarm: this.alarmAt }));
        } catch (err) {
          console.warn("Spielstand konnte nicht gespeichert werden", err);
        }
      }
      async get(key) {
        if (Array.isArray(key)) {
          const out = /* @__PURE__ */ new Map();
          for (const k of key) if (k in this.kv) out.set(k, clone(this.kv[k]));
          return out;
        }
        return clone(this.kv[key]);
      }
      async put(key, value) {
        if (typeof key === "object" && key !== null) {
          for (const [k, v] of Object.entries(key)) if (v !== void 0) this.kv[k] = clone(v);
        } else if (value !== void 0) {
          this.kv[key] = clone(value);
        }
        this.save();
      }
      async delete(key) {
        if (Array.isArray(key)) {
          let n = 0;
          for (const k of key) if (k in this.kv) {
            delete this.kv[k];
            n++;
          }
          this.save();
          return n;
        }
        const had = key in this.kv;
        delete this.kv[key];
        this.save();
        return had;
      }
      async deleteAll() {
        this.kv = {};
        this.save();
      }
      async list(options = {}) {
        let keys = Object.keys(this.kv).sort();
        if (options.prefix) keys = keys.filter((k) => k.startsWith(options.prefix));
        if (options.start) keys = keys.filter((k) => k >= options.start);
        if (options.startAfter) keys = keys.filter((k) => k > options.startAfter);
        if (options.end) keys = keys.filter((k) => k < options.end);
        if (options.reverse) keys.reverse();
        if (options.limit) keys = keys.slice(0, options.limit);
        return new Map(keys.map((k) => [k, clone(this.kv[k])]));
      }
      async transaction(fn) {
        return fn(this);
      }
      async sync() {
      }
      async getAlarm() {
        return this.alarmAt;
      }
      async setAlarm(at) {
        this.alarmAt = at instanceof Date ? at.getTime() : Number(at);
        this.save();
        this.schedule();
      }
      async deleteAlarm() {
        this.alarmAt = null;
        clearTimeout(this.timer);
        this.save();
      }
      schedule() {
        clearTimeout(this.timer);
        if (this.alarmAt === null) return;
        const due = this.alarmAt;
        this.timer = setTimeout(() => {
          if (this.alarmAt !== due) return;
          this.alarmAt = null;
          this.save();
          this.owner.run(async () => {
            if (this.owner.instance && typeof this.owner.instance.alarm === "function") {
              await this.owner.instance.alarm({ retryCount: 0, isRetry: false });
            }
          });
        }, Math.max(0, due - Date.now()));
      }
    }
    class Host {
      constructor(Klass, nsName, id) {
        this.queue = Promise.resolve();
        this.sockets = [];
        this.autoResponse = null;
        const host2 = this;
        const storage = new Storage(PREFIX + nsName + ":" + id.toString(), this);
        this.ctx = {
          id,
          storage,
          waitUntil() {
          },
          blockConcurrencyWhile: (fn) => fn(),
          acceptWebSocket(ws, tags = []) {
            ws._tags = tags;
            host2.sockets.push(ws);
            ws.onDeliver = (data) => {
              const auto = host2.autoResponse;
              if (auto && data === auto.request) {
                try {
                  ws.send(auto.response);
                } catch {
                }
                return;
              }
              host2.run(() => host2.instance.webSocketMessage && host2.instance.webSocketMessage(ws, data));
            };
            ws.onPeerClose = (code, reason) => {
              host2.sockets = host2.sockets.filter((s) => s !== ws);
              host2.run(() => host2.instance.webSocketClose && host2.instance.webSocketClose(ws, code, reason, true));
            };
          },
          getWebSockets(tag) {
            return host2.sockets.filter((s) => s.readyState === 1 && (!tag || (s._tags || []).includes(tag)));
          },
          getTags(ws) {
            return ws._tags || [];
          },
          setWebSocketAutoResponse(pair) {
            host2.autoResponse = pair || null;
          },
          getWebSocketAutoResponse() {
            return host2.autoResponse;
          },
          abort() {
          }
        };
        this.instance = new Klass(this.ctx, env);
      }
      run(fn) {
        const next = this.queue.then(fn);
        this.queue = next.catch((err) => console.error(err));
        return next;
      }
    }
    function makeNamespace(name, Klass) {
      const hosts = /* @__PURE__ */ new Map();
      const idFor = (key) => ({ name: key, toString: () => key, equals: (o) => o && o.toString() === key });
      const ns = {
        idFromName: (n) => idFor(String(n)),
        idFromString: (s) => idFor(String(s)),
        newUniqueId: () => idFor(crypto.randomUUID().replace(/-/g, "")),
        get(id) {
          const key = id.toString();
          if (!hosts.has(key)) hosts.set(key, new Host(Klass, name, id));
          const h = hosts.get(key);
          const stub = {
            id,
            name: id.name,
            fetch(input, init) {
              const req = input instanceof Request && !init ? input : new Request(input, init);
              return h.run(() => h.instance.fetch(req));
            }
          };
          return new Proxy(stub, {
            get(target, prop) {
              if (prop in target || typeof prop === "symbol") return target[prop];
              if (prop === "then") return void 0;
              return (...args) => h.run(() => h.instance[prop](...args));
            }
          });
        }
      };
      ns.getByName = (n) => ns.get(ns.idFromName(n));
      return ns;
    }
    const env = {
      HF_ENV: "prod",
      APP_SLUG: basePath.replace(/\//g, "") || "game",
      ASSETS: {
        fetch(input) {
          const u = new URL(typeof input === "string" ? input : input.url);
          return nativeFetch(new URL("." + u.pathname, BASE));
        }
      }
    };
    const classes = Object.values(worker_exports).filter(
      (v) => typeof v === "function" && v.prototype instanceof DurableObject
    );
    const roomClass = Room || classes[0];
    if (roomClass) env.ROOMS = makeNamespace("ROOMS", roomClass);
    for (const k of classes) {
      const n = k.name.toUpperCase();
      if (!env[n]) env[n] = makeNamespace(n, k);
    }
    const execCtx = { waitUntil() {
    }, passThroughOnException() {
    } };
    const def = worker_default;
    let entry = def;
    if (typeof def === "function") entry = new def(execCtx, env);
    const callWorker = (req) => typeof entry.fetch === "function" && entry.fetch.length >= 2 ? entry.fetch(req, env, execCtx) : entry.fetch(req, env, execCtx);
    function route(raw) {
      let u;
      try {
        u = new URL(raw, location.href);
      } catch {
        return null;
      }
      if (u.host !== location.host) return null;
      let p = u.pathname;
      if (p.startsWith(basePath)) p = "/" + p.slice(basePath.length);
      if (!/^\/(ws|api)(\/|$)/.test(p)) return null;
      return location.origin + p + u.search;
    }
    globalThis.fetch = async function(input, init) {
      const isReq = input instanceof NativeRequest2;
      const target = route(isReq ? input.url : String(input));
      if (!target) return nativeFetch(input, init);
      try {
        const method = String(init && init.method || (isReq ? input.method : "GET")).toUpperCase();
        const headers = new Headers(isReq ? input.headers : void 0);
        if (init && init.headers) new Headers(init.headers).forEach((v, k) => headers.set(k, v));
        let body = init && init.body !== void 0 ? init.body : void 0;
        if (body === void 0 && isReq && method !== "GET" && method !== "HEAD") body = await input.text();
        if (body instanceof Blob) body = await body.text();
        headers.set("Origin", location.origin);
        if (!headers.has("CF-Connecting-IP")) headers.set("CF-Connecting-IP", "127.0.0.1");
        const req = new Request(target, { method, headers, body });
        const res = await callWorker(req);
        return res || new Response("not found", { status: 404 });
      } catch (err) {
        console.error(err);
        return new Response(JSON.stringify({ error: "Lokaler Spielserver: Fehler" }), {
          status: 500,
          headers: { "content-type": "application/json" }
        });
      }
    };
    class LocalWebSocket {
      constructor(url, protocols) {
        const target = route(String(url).replace(/^ws(s?):/, "http$1:"));
        if (!target) return new NativeWebSocket(url, protocols);
        this.url = String(url);
        this.readyState = 0;
        this.protocol = "";
        this.extensions = "";
        this.bufferedAmount = 0;
        this.binaryType = "blob";
        this.onopen = this.onmessage = this.onclose = this.onerror = null;
        this._listeners = {};
        this._end = null;
        this._connect(target);
      }
      async _connect(target) {
        try {
          const res = await callWorker(new Request(target, { headers: { Upgrade: "websocket" } }));
          if (this.readyState === 3) return;
          if (!res || res.status !== 101 || !res.webSocket) throw new Error("upgrade refused");
          const end = res.webSocket;
          this._end = end;
          end.onDeliver = (data) => this._emit("message", { data });
          end.onPeerClose = (code, reason) => {
            this.readyState = 3;
            this._emit("close", { code, reason, wasClean: true });
          };
          this.readyState = 1;
          this._emit("open", {});
        } catch (err) {
          console.error(err);
          this.readyState = 3;
          this._emit("error", {});
          this._emit("close", { code: 1006, reason: "", wasClean: false });
        }
      }
      _emit(type, extra) {
        const event = Object.assign({ type, target: this, currentTarget: this }, extra);
        const handler = this["on" + type];
        if (typeof handler === "function") {
          try {
            handler.call(this, event);
          } catch (err) {
            console.error(err);
          }
        }
        for (const fn of this._listeners[type] || []) {
          try {
            typeof fn === "function" ? fn.call(this, event) : fn.handleEvent(event);
          } catch (err) {
            console.error(err);
          }
        }
      }
      addEventListener(type, fn, opts) {
        var _a;
        if (!fn) return;
        const once = opts && opts.once;
        const wrapped = once ? (e) => {
          this.removeEventListener(type, wrapped);
          typeof fn === "function" ? fn.call(this, e) : fn.handleEvent(e);
        } : fn;
        ((_a = this._listeners)[type] || (_a[type] = [])).push(wrapped);
      }
      removeEventListener(type, fn) {
        this._listeners[type] = (this._listeners[type] || []).filter((f) => f !== fn);
      }
      send(data) {
        if (this.readyState !== 1 || !this._end) return;
        if (typeof data !== "string") data = String(data);
        this._end.send(data);
      }
      close(code = 1e3, reason = "") {
        if (this.readyState === 3) return;
        this.readyState = 3;
        if (this._end) this._end.close(code, reason);
        setTimeout(() => this._emit("close", { code, reason, wasClean: true }), 0);
      }
    }
    for (const [k, v] of Object.entries({ CONNECTING: 0, OPEN: 1, CLOSING: 2, CLOSED: 3 })) {
      LocalWebSocket[k] = v;
      LocalWebSocket.prototype[k] = v;
    }
    globalThis.WebSocket = LocalWebSocket;
  })();
})();
