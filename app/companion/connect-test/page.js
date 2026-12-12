"use client";
import {useEffect,useState} from "react";
export default function StripeConnectTest() {
  const [info,setInfo]=useState(null);
  const [country,setCountry]=useState("");
  const [error,setError]=useState("");
  const [busy,setBusy]=useState(false);
  useEffect(()=>{
    const abort=new AbortController();
    fetch("/api/companion/connect-test",{cache:"no-store",signal:abort.signal})
      .then(async r=>{const d=await r.json();if(!r.ok)throw new Error(d.error);setInfo(d);setCountry(d.country??"");})
      .catch(e=>{if(e.name!=="AbortError")setError(e.message||"Could not load sandbox onboarding.");});
    return ()=>abort.abort();
  },[]);
  async function open(){
    setBusy(true);setError("");
    try {
      const r=await fetch("/api/companion/connect-test",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({country})});
      const d=await r.json();if(!r.ok)throw new Error(d.error);
      location.assign(d.url);
    } catch(e){setError(e.message||"Could not open Stripe.");setBusy(false);}
  }
  const labels={not_started:"Not started",incomplete:"More information needed",under_review:"Under review",transfer_enabled:"Sandbox transfers capability enabled",unavailable:"Account unavailable"};
  const regions=new Intl.DisplayNames(["en"],{type:"region"});
  return <main style={{padding:24,maxWidth:560,margin:"auto"}}>
    <h1>Test host setup with Stripe</h1>
    <p>Sandbox only. Use test information. This does not enable paid calls or real payouts.</p>
    {info?<><p>Status: {labels[info.state]??"Not confirmed"}</p>
      <label>Country or region <select value={country} disabled={busy||Boolean(info.country)} onChange={e=>setCountry(e.target.value)}>
        <option value="">Choose a country or region</option>
        {info.countries.map(c=><option key={c} value={c}>{regions.of(c)}</option>)}
      </select></label>
      <p><button disabled={busy||!country||info.state==="unavailable"||info.state==="transfer_enabled"} onClick={open}>Continue on Stripe</button></p>
    </>:!error?<p role="status">Checking sandbox access…</p>:null}
    {error?<p role="alert">{error}</p>:null}
    <p><a href="/companion">Back to Virtus Companion</a></p>
  </main>;
}
