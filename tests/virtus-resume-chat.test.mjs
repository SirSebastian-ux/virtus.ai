import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { test } from "node:test";

// Exercise the production startup routine, not a duplicate implementation.
const source = readFileSync(new URL("../app/HomeClient.js", import.meta.url), "utf8");
const startup = source.slice(source.indexOf("async function loadAuthAndSidebar()"), source.indexOf("// Hydrate the signed-in sidebar"));
const history = [{ role: "user", text: "Previous question" }, { role: "assistant", text: "Previous answer" }];

function makeFixture({ chatId = "last-chat", authenticated = true, accountId = "account", freshOwner = null, previousOwner = null, sessions = [{ id: "other-chat" }, { id: "last-chat" }], duringConversationFetch, conversationStatus = 200 } = {}) {
  const storage = new Map([["virtus_chat_id", chatId], ["virtus_guest_id", "guest"]]);
  if (freshOwner) storage.set("virtus_fresh_chat_owner", freshOwner);
  if (previousOwner) storage.set("virtus_chat_owner_id", previousOwner);
  const events = [];
  const requests = [];
  const conversationInteractedRef = { current: false };
  const state = {};
  const setter = (key) => (value) => { state[key] = JSON.parse(JSON.stringify(value)); events.push(key); };
  const response = (data, status = 200) => ({ ok: status >= 200 && status < 300, json: async () => data });
  const localStorage = { getItem: (key) => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, value), removeItem: (key) => storage.delete(key) };
  const context = {
    mounted: true, conversationInteractedRef, chatResumeValidatedRef: {current:false}, localStorage,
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
      if (url === "/api/auth/me") return response({ isAuthenticated: authenticated, user: authenticated ? { id: accountId } : null });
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
  const fixture = makeFixture({ chatId: "fresh-id", freshOwner: "account:fresh-id" });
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
  assert.deepEqual(fixture.state.conversation, []);
  assert.equal(fixture.storage.get("virtus_chat_id"), "generated");
  assert.equal(fixture.storage.get("virtus_fresh_chat_owner"), "account:generated");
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


test("account B cannot inherit even an unsent draft owned by A", async () => {
  const fixture = makeFixture({ chatId: "draft-a", freshOwner: "account-a:draft-a", previousOwner: "account-a", accountId: "account-b", sessions: [{ id:"chat-b", title:"B title" }] });
  await fixture.run();
  assert.deepEqual(fixture.state.conversation, []);
  assert.equal(fixture.storage.get("virtus_chat_id"), "generated");
  assert.equal(fixture.storage.get("virtus_chat_owner_id"), "account-b");
  assert.equal(fixture.storage.get("virtus_fresh_chat_owner"), "account-b:generated");
  assert.ok(fixture.state.recent.every(chat => chat.id !== "draft-a"));
  assert.equal(fixture.requests.some(([url]) => url === "/api/conversations"), false);
});

test("guest startup after authenticated session expiry never fetches account A's target", async () => {
  const fixture = makeFixture({ authenticated:false, chatId:"chat-a", previousOwner:"account-a" });
  await fixture.run();
  assert.equal(fixture.storage.get("virtus_chat_id"), "generated");
  assert.equal(fixture.storage.has("virtus_chat_owner_id"), false);
  assert.deepEqual(fixture.requests.at(-1), ["/api/conversations", { guestId: "guest", chatId: "generated" }]);
  assert.deepEqual(fixture.state.conversation, []);
});

test("menu logout replaces the previous chat ID and clears its ownership markers", async () => {
  const start = source.indexOf("async function handleLogout(alreadyConfirmed");
  const end = source.indexOf("async function loadUploadedFiles()", start);
  const storage = new Map([["virtus_chat_id","chat-a"],["virtus_chat_owner_id","account-a"],["virtus_fresh_chat_owner","account-a:chat-a"],["virtus_guest_id","guest"]]);
  const state = {};
  let aborted = false;
  const logout = runInNewContext(source.slice(start,end)+"\nhandleLogout", {
    askVirtusConfirm: async()=>true,fetch:async()=>({ok:true}),
    conversationInteractedRef:{current:false},abortControllerRef:{current:{abort:()=>{aborted=true;}}},
    setIsAuthenticated:()=>{},setCurrentUser:()=>{},setAccountAccess:()=>{},
    setConversation:(value)=>{state.conversation=JSON.parse(JSON.stringify(value));},setGuestAccess:()=>{},
    getStoredGuestAccess:()=>null,normalizeGuestAccess:()=>null,
    localStorage:{getItem:(key)=>storage.get(key),setItem:(key,value)=>storage.set(key,value),removeItem:(key)=>storage.delete(key)},
    crypto:{randomUUID:()=>"new-guest-chat"},setActiveChatId:(id)=>{state.chatId=id;},
    setRecentConversations:()=>{},getGuestSidebarRecentConversations:()=>[],window:{location:{replace:()=>{}}},
  });
  await logout(true);
  assert.equal(storage.get("virtus_chat_id"),"new-guest-chat");
  assert.equal(storage.has("virtus_chat_owner_id"),false);
  assert.equal(storage.has("virtus_fresh_chat_owner"),false);
  assert.deepEqual(state.conversation,[]);
  assert.equal(state.chatId,"new-guest-chat");
  assert.equal(aborted,true);
});

test("send before ownership validation selects a newly-generated ID", () => {
  const start = source.indexOf("const shouldStartSafeChat =");
  const end = source.indexOf("setConversation((prev)",start);
  const storage=new Map(); let selected;
  const result=runInNewContext(source.slice(start,end)+"\nchatIdForRequest",{
    chatResumeValidatedRef:{current:false},conversationInteractedRef:{current:false},
    localStorage:{setItem:(key,value)=>storage.set(key,value),removeItem:(key)=>storage.delete(key)},
    stopVirtusVoice:()=>{},setEditingIndex:()=>{},setEditingText:()=>{},
    forceNoProject:false,activeProject:null,projectHomeOpen:false,explicitChatId:"",shouldStartFreshChat:false,
    activeChatId:"stale-account-a-id",crypto:{randomUUID:()=>"new-chat"},setActiveChatId:id=>{selected=id;},setProjectHomeOpen:()=>{},
  });
  assert.equal(result,"new-chat"); assert.equal(selected,"new-chat"); assert.equal(storage.get("virtus_chat_id"),"new-chat");
});

async function exerciseSessionCollision({ concurrentOwnSession = false, insertCode = "23505", lookupFailure = false } = {}) {
  const route = readFileSync(new URL("../app/api/chat/route.js", import.meta.url), "utf8");
  const sessionStart = route.indexOf("const { data: existingChatSession }");
  const sessionEnd = route.indexOf("const allowedMemorySources",sessionStart);
  const historyStart = route.indexOf("const { data: supabaseConversations }");
  const historyEnd = route.indexOf("const mergedFacts",historyStart);
  const userInsertStart = route.indexOf('await supabase.from("conversations").insert({\n  user_id: userId,\n  chat_id: effectiveChatId,\n  role: "user",');
  const userInsertEnd = route.indexOf("const codingReply",userInsertStart);
  assert.ok([sessionStart,sessionEnd,historyStart,historyEnd,userInsertStart,userInsertEnd].every(n=>n>=0));
  const rows={chat_sessions:concurrentOwnSession?[]:[{id:"chat-a",user_id:"A",title:"A title",hidden_from_sidebar:false}],conversations:[{chat_id:"chat-a",user_id:"A",role:"user",content:"Private A"}]};
  const errors=[]; let lookups=0;
  const supabase={from(table){const filters=[];let pendingUpdate;
    const matching=()=>rows[table].filter(row=>filters.every(([k,v])=>row[k]===v));
    return {select(){return this;},eq(k,v){filters.push([k,v]);return this;},order(){return this;},
      async limit(){return {data:matching()};},async maybeSingle(){lookups++; if(lookupFailure&&lookups===2)return {data:null,error:{code:"connection"}}; return {data:matching()[0]??null};},
      async insert(row){row=JSON.parse(JSON.stringify(row));if(table==="chat_sessions"&&concurrentOwnSession){rows.chat_sessions.push({id:"chat-a",user_id:"B",title:"B title",hidden_from_sidebar:false});const error={code:"23505"};errors.push(error);return {error};}if(table==="chat_sessions"&&rows[table].some(x=>x.id===row.id)){const error={code:insertCode};errors.push(error);return {error};}rows[table].push(row);return {error:null};},
      update(row){pendingUpdate=row;return this;},then(resolve){if(pendingUpdate)for(const row of matching())Object.assign(row,pendingUpdate);return Promise.resolve(resolve({error:null}));}
    };}};
  const run=runInNewContext(`(async()=>{ ${route.slice(sessionStart,sessionEnd)}; ${route.slice(historyStart,historyEnd)}; ${route.slice(userInsertStart,userInsertEnd)}; return supabaseConversations; })`,{
    supabase,Response,userId:"B",effectiveChatId:"chat-a",resolvedSessionTitle:"B title",activeProjectId:null,shouldHideFromSidebar:false,chatHistoryEnabled:true,hasSingleChatConversationMemory:true,message:"B message",sanitizeAssistantOutput:(text)=>text,
  });
  return {result:await run(),rows,errors};
}

test("server rejects cross-account duplicate chat ID with conflict before any orphan writes", async () => {
  const {result,rows,errors}=await exerciseSessionCollision();
  assert.equal(result.status,409);
  assert.deepEqual(rows.chat_sessions,[{id:"chat-a",user_id:"A",title:"A title",hidden_from_sidebar:false}]);
  assert.equal(errors[0].code,"23505");
  assert.deepEqual(rows.conversations,[{chat_id:"chat-a",user_id:"A",role:"user",content:"Private A"}]);
});

test("same-account concurrent creation can continue after ownership recheck", async () => {
  const {result,rows}=await exerciseSessionCollision({concurrentOwnSession:true});
  assert.equal(result.length,0);
  assert.deepEqual(rows.conversations.at(-1),{chat_id:"chat-a",user_id:"B",role:"user",content:"B message"});
});

test("unknown session insert errors or ownership verification errors stop before writes", async () => {
  for(const scenario of [{insertCode:"connection"},{lookupFailure:true}]) {
    const {result,rows}=await exerciseSessionCollision(scenario);
    assert.equal(result.status,503);
    assert.equal(rows.conversations.length,1);
  }
});
