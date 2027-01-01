import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { test } from "node:test";

// Exercise the production startup routine, not a duplicate implementation.
const source = readFileSync(new URL("../app/HomeClient.js", import.meta.url), "utf8");
const startup = source.slice(source.indexOf("async function loadAuthAndSidebar()"), source.indexOf("// Hydrate the signed-in sidebar"));
const history = [{ role: "user", text: "Previous question" }, { role: "assistant", text: "Previous answer" }];

function makeFixture({ chatId = "last-chat", authenticated = true, sessions = [{ id: "other-chat" }, { id: "last-chat" }], duringConversationFetch, conversationStatus = 200 } = {}) {
  const storage = new Map([["virtus_chat_id", chatId], ["virtus_guest_id", "guest"]]);
  const events = [];
  const requests = [];
  const conversationInteractedRef = { current: false };
  const state = {};
  const setter = (key) => (value) => { state[key] = JSON.parse(JSON.stringify(value)); events.push(key); };
  const response = (data, status = 200) => ({ ok: status >= 200 && status < 300, json: async () => data });
  const localStorage = { getItem: (key) => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, value) };
  const context = {
    mounted: true, conversationInteractedRef, localStorage,
    crypto: { randomUUID: () => "generated" },
    activateRegisteredTrial: async () => false,
    setIsAuthenticated: setter("authenticated"), setCurrentUser: setter("user"),
    setAccountAccess: setter("accountAccess"), setGuestAccess: setter("guestAccess"),
    setRecentConversations: setter("recent"), setConversation: setter("conversation"),
    setActiveChatId: setter("chatId"), setShowPlanOverlay: setter("overlay"),
    getStoredGuestAccess: () => ({ plan: "trial_guest" }), normalizeGuestAccess: (a) => a,
    getGuestSidebarRecentConversations: () => [],
    fetch: async (url, options) => {
      requests.push([url, options?.body ? JSON.parse(options.body) : undefined]);
      if (url === "/api/auth/me") return response({ isAuthenticated: authenticated, user: authenticated ? { id: "account" } : null });
      if (url === "/api/chat-sessions") return response({ sessions });
      if (url === "/api/conversations") {
        duringConversationFetch?.({ storage, conversationInteractedRef });
        return response({ conversation: history, access: { plan: "trial_guest" } }, conversationStatus);
      }
      throw Error(`Unexpected request: ${url}`);
    },
  };
  return { run: runInNewContext(startup + "\nloadAuthAndSidebar", context), state, requests, events, context, storage };
}

test("authenticated startup restores the selected conversation, not just the most recently created", async () => {
  const fixture = makeFixture();
  await fixture.run();
  assert.deepEqual(fixture.state.conversation, history);
  assert.equal(fixture.state.chatId, "last-chat");
  assert.deepEqual(fixture.requests.at(-1), ["/api/conversations", { chatId: "last-chat" }]);
});

test("an explicitly fresh chat stays blank on reopening", async () => {
  const fixture = makeFixture({ chatId: "fresh-id" });
  await fixture.run();
  assert.equal(fixture.state.conversation, undefined);
  assert.equal(fixture.requests.some(([url]) => url === "/api/conversations"), false);
  assert.equal(fixture.storage.get("virtus_chat_id"), "fresh-id");
  assert.match(source, /function openLuxuryHome\(\) \{[\s\S]*?crypto\.randomUUID\(\)[\s\S]*?setConversation\(\[\]\)/);
});

test("a previous account's chat or a deleted chat absent from current sessions is never fetched", async () => {
  const fixture = makeFixture({ sessions: [{ id: "different-account-chat" }] });
  await fixture.run();
  assert.equal(fixture.requests.some(([url]) => url === "/api/conversations"), false);
});

test("New Chat pressed while startup fetch is in flight cannot be overwritten", async () => {
  const fixture = makeFixture({ duringConversationFetch: ({ storage, conversationInteractedRef }) => {
    conversationInteractedRef.current = true;
    storage.set("virtus_chat_id", "new-chat");
  } });
  await fixture.run();
  assert.equal(fixture.state.conversation, undefined);
  assert.equal(fixture.storage.get("virtus_chat_id"), "new-chat");
});

test("a message typed/sent during startup prevents stale history overwriting it", async () => {
  const fixture = makeFixture({ duringConversationFetch: ({ conversationInteractedRef }) => { conversationInteractedRef.current = true; } });
  await fixture.run();
  assert.equal(fixture.state.conversation, undefined);
});

test("guest startup also restores existing permitted conversation history", async () => {
  const fixture = makeFixture({ authenticated: false });
  await fixture.run();
  assert.deepEqual(fixture.state.conversation, history);
  assert.equal(fixture.state.chatId, "last-chat");
  assert.deepEqual(fixture.requests.at(-1), ["/api/conversations", { guestId: "guest", chatId: "last-chat" }]);
});

test("failed conversation retrieval leaves the selected ID intact for retry", async () => {
  const fixture = makeFixture({ conversationStatus: 500 });
  await fixture.run();
  assert.equal(fixture.state.conversation, undefined);
  assert.equal(fixture.storage.get("virtus_chat_id"), "last-chat");
});
