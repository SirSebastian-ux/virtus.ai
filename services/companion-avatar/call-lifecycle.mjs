export const SESSION_MS = 5 * 60_000;
export const STARTUP_MS = 45_000;

export function serveCall(ws, companion, startSession, release, clock = globalThis) {
  let session, closed = false, ready = false, viewReady = false, deadline = null, cutoff;
  const now = () => (clock.performance ?? performance).now();
  const send = (event) => {
    if (ws.readyState === 1) ws.send(JSON.stringify(event), error => { if (error) finish(); });
  };
  const finish = (reason) => {
    if (closed) return;
    closed = true;
    clock.clearTimeout(startup);
    clock.clearTimeout(cutoff);
    try {
      if (reason === "time_limit") send({ type: "session_ended", reason });
    } finally {
      try { session?.close(); } catch { /* transport still needs to close */ }
      finally {
        try { ws.close(1000, reason || "closed"); } catch { /* already disconnected */ }
        finally { release(); }
      }
    }
  };
  const startup = clock.setTimeout(() => {
    if (closed) return;
    try { send({ type: "error", message: "The avatar did not become ready in time." }); }
    finally { finish("startup_timeout"); }
  }, STARTUP_MS);
  ws.on("close", () => finish());
  ws.on("error", () => finish());

  function begin(announce) {
    if (!ready || !viewReady || closed) return false;
    if (deadline === null) {
      clock.clearTimeout(startup);
      deadline = now() + SESSION_MS;
      cutoff = clock.setTimeout(() => finish("time_limit"), SESSION_MS);
    }
    const remainingMs = Math.max(0, Math.ceil(deadline - now()));
    if (!remainingMs) { finish("time_limit"); return false; }
    if (announce) send({ type: "session_started", remainingMs });
    return true;
  }

  return (async () => {
    try {
      session = await startSession({
        companion,
        onClose: () => finish(),
        onEvent(event) {
          if (closed) return;
          if (deadline !== null && now() >= deadline) { finish("time_limit"); return; }
          if (event.type === "ready") ready = true;
          send(event);
        }
      });
      if (closed) { session.close(); return; }
      ws.on("message", async (raw) => {
        if (closed) return;
        try {
          if (deadline !== null && now() >= deadline) { finish("time_limit"); return; }
          const e = JSON.parse(raw.toString());
          if (e.type === "begin") begin(true);
          else if (e.type === "audio" && typeof e.audio === "string" && e.audio.length <= 48000) {
            // Previous preview clients send audio once their media is ready.
            if (begin(false)) session.appendAudio(e.audio);
          } else if (e.type === "view") {
            const body = await session.handleView(e.body);
            if (!closed) { viewReady = true; send({ type: "view", id: e.id, body }); }
          } else if (e.type === "end") finish();
        } catch {
          if (!closed) {
            try { send({ type: "error", message: "Session processing failed" }); }
            finally { finish(); }
          }
        }
      });
      send({ type: "connected" });
    } catch {
      if (!closed) {
        try { send({ type: "error", message: "Avatar provider unavailable" }); }
        finally { finish(); }
      }
    }
  })();
}
