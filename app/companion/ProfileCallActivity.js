export function formatCallTime(seconds) {
  if (!Number.isSafeInteger(seconds) || seconds < 0) return "Not measured";
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor(seconds / 60) % 60;
  return [hours ? hours + " hr" : null, minutes + " min", seconds % 60 + " sec"].filter(Boolean).join(" ");
}

export default function ProfileCallActivity({host = false, history, loaded, onViewAll}) {
  // Show only pilot records with confirmed zero rates. Future paid records
  // need their own settled amounts, not an amount inferred from duration.
  const calls = history.filter(call => call.direction === (host ? "incoming" : "outgoing") && call.free === true);
  return <section className="cm-panel cm-stack" style={{margin:"20px 0"}} aria-label={host ? "Host call activity" : "Customer call activity"}>
    <h2>Call activity</h2>
    <p className="cm-muted">Conversations are free during the pilot.</p>
    <h3>{host ? "Recent calls hosted" : "Recent calls as a customer"}</h3>
    {!loaded ? <p>Call history is not available yet.</p> : !calls.length ? <p>No past conversations in this role yet.</p> :
      calls.slice(0,5).map(call => {
        const duration = formatCallTime(call.session?.observedSeconds);
        const date = new Date(call.session?.endedAt || call.createdAt);
        return <article key={call.id} className="cm-card">
          <h4>Conversation with {call.name}</h4>
          <p>{call.status === "cancelled" ? "canceled" : call.status} · {Number.isNaN(date.getTime()) ? "Date unavailable" : date.toLocaleString()}</p>
          <p>Connection time: {duration} · Free</p>
        </article>;
      })
    }
    {calls.length > 0 && <p className="cm-muted">Connection time is a pilot estimate.</p>}
    <div><button className="cm-btn" type="button" onClick={onViewAll}>View all conversations</button></div>
  </section>;
}
