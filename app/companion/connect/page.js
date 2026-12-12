"use client";
import {useEffect,useState} from "react";
export default function StripeConnectHost(){
  const [info,setInfo]=useState(null),[country,setCountry]=useState(""),[error,setError]=useState(""),[busy,setBusy]=useState(false),[consent,setConsent]=useState(false);
  useEffect(()=>{
    const abort=new AbortController();
    fetch("/api/companion/connect",{cache:"no-store",signal:abort.signal})
      .then(async r=>{const d=await r.json();if(!r.ok)throw new Error(d.error);setInfo(d);setCountry(d.country??"");})
      .catch(e=>{if(e.name!=="AbortError")setError(e.message||"Could not check setup.");});
    return ()=>abort.abort();
  },[]);
  async function open(){
    setBusy(true);setError("");
    try{
      const r=await fetch("/api/companion/connect",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({country,consent})});
      const d=await r.json();if(!r.ok)throw new Error(d.error);location.assign(d.url);
    }catch(e){setError(e.message||"Could not open Stripe.");setBusy(false);}
  }
  const labels={not_started:"Not started",incomplete:"More information needed",under_review:"Under review",transfer_enabled:"Stripe can receive host transfers",unavailable:"Account unavailable"};
  const regions=new Intl.DisplayNames(["en"],{type:"region"});
  return <main style={{padding:24,maxWidth:560,margin:"auto"}}>
    <h1>Connect your host account to Stripe</h1>
    <p>Stripe handles verification. Completing this setup does not start paid calls.</p>
    {info?.onboardingEnabled?<><p>Status: {labels[info.state]??"Not confirmed"}</p>
      <label>Country or region <select value={country} disabled={busy||Boolean(info.country)} onChange={e=>setCountry(e.target.value)}>
        <option value="">Choose a country or region</option>
        {info.countries.map(c=><option key={c} value={c}>{regions.of(c)}</option>)}
      </select></label>
      <p><label><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)} /> I want to connect my host account to live Stripe.</label></p>
      <button disabled={busy||!consent||!country||["unavailable","transfer_enabled"].includes(info.state)} onClick={open}>Continue on Stripe</button>
      </>:info?<p role="status">Read-only check passed against live Stripe. This preview cannot create host accounts.</p>:!error?<p role="status">Checking Stripe Connect…</p>:null}
    {error?<p role="alert">{error}</p>:null}
    <p><a href="/companion">Back to Virtus Companion</a></p>
  </main>;
}
