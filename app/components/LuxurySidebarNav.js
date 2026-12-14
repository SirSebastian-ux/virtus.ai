"use client";

import Link from "next/link";
import {useEffect,useId,useState} from "react";

// Keep Companion implemented while its menu entry is paused.
const VIRTUS_COMPANIONSHIP_NAV_ENABLED = false;

function NavIcon({ name }) {
  return (
    <svg viewBox="0 0 24 24" width="23" height="23" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
      {name === "home" && <><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1V10Z" /></>}
      {name === "chat" && <><path d="M20 11.4a7.7 7.7 0 0 1-8.1 7.7 9 9 0 0 1-3.7-.8L4 20l1.3-4a7.5 7.5 0 0 1-2.3-5.3 8.2 8.2 0 0 1 8.6-7.8c4.6 0 8.4 3.7 8.4 8.5Z" /></>}
      {name === "library" && <><path d="M12 5c-2.9-2-6-2.3-9-1.6v15.2c3.3-.9 6.4-.4 9 1.4 2.6-1.8 5.7-2.3 9-1.4V3.4c-3-.7-6.1-.4-9 1.6ZM12 5v15" /></>}
      {name === "tools" && <><rect x="3" y="3" width="7" height="7" rx="1.2" /><rect x="14" y="3" width="7" height="7" rx="1.2" /><rect x="3" y="14" width="7" height="7" rx="1.2" /><rect x="14" y="14" width="7" height="7" rx="1.2" /></>}
      {name === "settings" && <><path d="M10.3 2.7 9.7 5a7.7 7.7 0 0 0-1.7.9L5.8 5 3.5 8.8l1.8 1.6a8.8 8.8 0 0 0 0 2l-1.8 1.6L5.8 18l2.2-.9c.6.4 1.1.7 1.7.9l.6 2.3h4.4l.6-2.3a7.7 7.7 0 0 0 1.7-.9l2.2.9 2.3-4-1.8-1.6a8.8 8.8 0 0 0 0-2l1.8-1.6-2.3-3.8-2.2.9c-.6-.4-1.1-.7-1.7-.9l-.6-2.3h-4.4Z"/><circle cx="12.5" cy="11.5" r="2.8"/></>}
    </svg>
  );
}

export default function LuxurySidebarNav({ onHome, onNewChat, onLibrary, onTools, onRecent, recentOpen = false, active = "home", isAdmin = false, tools = null, accountId = null }) {
  const conversationDescriptionId = useId();
  const [notification,setNotification]=useState({account:null,count:0});
  const pending=notification.account===accountId?notification.count:0;
  useEffect(()=>{if(!VIRTUS_COMPANIONSHIP_NAV_ENABLED||!accountId)return;let alive=true,busy=false;const controller=new AbortController();async function refresh(){if(!alive||busy||document.hidden)return;busy=true;try{const r=await fetch("/api/companion/requests?count=1",{cache:"no-store",signal:controller.signal});if(!alive)return;if(r.status===401||r.status===403){setNotification({account:accountId,count:0});return}if(r.ok){const d=await r.json();if(alive)setNotification({account:accountId,count:Number(d.pending)||0})}}catch{}finally{busy=false}}refresh();const timer=setInterval(refresh,5000);window.addEventListener("focus",refresh);document.addEventListener("visibilitychange",refresh);return()=>{alive=false;controller.abort();clearInterval(timer);window.removeEventListener("focus",refresh);document.removeEventListener("visibilitychange",refresh)}},[accountId]);
  const links = [
    { id: "home", title: "Home", action: onHome },
    { id: "chat", title: "New Chat", action: onNewChat },
    { id: "library", title: "Library", action: onLibrary },
    { id: "tools", title: "Tools", action: onTools },
  ];
  return (
    <div className="virtus-luxury-nav-wrap">
      <nav className="virtus-luxury-nav" aria-label="Main navigation">
        {links.map((link) => (
          <button
            key={link.id}
            type="button"
            className={"virtus-luxury-nav-link" + (active === link.id ? " is-active" : "")}
            onClick={link.action}
            aria-current={active === link.id ? "page" : undefined}
          >
            <NavIcon name={link.id} />
            <span>{link.title}</span>
          </button>
        ))}
        <Link className="virtus-luxury-nav-link" href="/organizations">
          <NavIcon name="library" />
          <span>Organizations</span>
        </Link>
        <Link className="virtus-luxury-nav-link" href="/install">
          <svg viewBox="0 0 24 24" width="23" height="23" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 3v12m0 0-4-4m4 4 4-4M4 17v3h16v-3" />
          </svg>
          <span>Install App</span>
        </Link>
        <Link className="virtus-luxury-nav-link" href="/account#my-development">
          <svg viewBox="0 0 24 24" width="23" height="23" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 3v12m-5 0h10M5 19h14M7 15l5-5 5 5" />
          </svg>
          <span>My Development</span>
        </Link>
        {VIRTUS_COMPANIONSHIP_NAV_ENABLED && (
        <Link className="virtus-luxury-nav-link virtus-companionship-nav-link" href="/companion" aria-label="Feel like talking?" aria-describedby={conversationDescriptionId}><NavIcon name="chat"/><span className="virtus-conversations-nav-copy"><strong>Feel like talking?</strong><small id={conversationDescriptionId}>Find someone to talk with for free.</small></span>{pending>0&&<span aria-label={pending+" pending incoming requests"} style={{marginLeft:"auto",flexShrink:0,minWidth:20,height:20,padding:"0 5px",display:"inline-flex",alignItems:"center",justifyContent:"center",borderRadius:20,background:"#e4bf76",color:"#09271e",fontSize:11,fontWeight:800}}>{pending>99?"99+":pending}</span>}</Link>
        )}
        <Link className="virtus-luxury-nav-link" href="/account">
          <NavIcon name="settings" />
          <span>Settings</span>
        </Link>
      </nav>
      {tools}
      <button
        type="button"
        className="virtus-luxury-recent-toggle"
        onClick={onRecent}
        aria-expanded={recentOpen}
      >
        <span>Recent conversations</span>
        <span aria-hidden="true" className={recentOpen ? "virtus-luxury-chevron is-open" : "virtus-luxury-chevron"}>⌄</span>
      </button>
    </div>
  );
}
