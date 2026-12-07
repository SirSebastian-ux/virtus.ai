"use client";

import Link from "next/link";
import { useState } from "react";
import styles from "./FirstThought.module.css";

const homeChoices = [
  ["I’m in trouble", "You heard a warning. The message doesn’t tell you something went wrong."],
  ["They need my help", "You heard a request. The message doesn’t say what they need or whether they need help."],
  ["I don’t know yet", "You left the question open. Notice how that changes the way you might respond."],
];

const teamChoices = [
  ["I must have done badly", "You heard criticism. They haven’t told you what they thought of the meeting."],
  ["They’re looking for my input", "You heard a request for input. That’s possible, but the message doesn’t say why they want to talk."],
  ["I’ll ask what they mean", "You left room for more information. A neutral question can make the conversation clearer."],
];

const sample = { event: "My friend hasn’t replied to my message.", thought: "Maybe they’re upset with me.", example: true };
const managerStats = [["24", "Team members"], ["18", "Completed a practice"], ["12", "Came back to practise"]];
const practiceRates = [["Feedback", 75], ["Conflict", 58], ["Decisions under pressure", 50]];
const demoEmail = "mailto:support@virtusaiworld.com?subject=Virtus%20AI%20organizational%20demo&body=Hello%20Virtus%20AI%2C%0A%0AI%E2%80%99d%20like%20to%20see%20an%20organizational%20demo.%0A%0AName%3A%0AOrganization%3A%0ATeam%20size%3A%0A";

function ChoiceList({ items, onChoose }) {
  return <div className={styles.choices}>{items.map((item, index) => (
    <button key={item[0]} type="button" onClick={() => onChoose(index)}>
      <span className={styles.dot} aria-hidden="true" />{item[0]}
    </button>
  ))}</div>;
}

function Facts({ rows }) {
  return <dl className={styles.facts}>{rows.map(([label, value]) => (
    <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
  ))}</dl>;
}

function PersonIcon({ team = false }) {
  return <svg viewBox="0 0 32 26" width="30" height="26" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
    {team ? <><circle cx="10" cy="7" r="4" /><circle cx="22" cy="7" r="4" /><path d="M2 23v-2a8 8 0 0 1 16 0v2H2Zm18 0h10v-2a8 8 0 0 0-11-7.4" /></> :
      <><circle cx="16" cy="7" r="4.5" /><path d="M6 23v-2a10 10 0 0 1 20 0v2H6Z" /></>}
  </svg>;
}

export default function FirstThought() {
  const [view, setView] = useState("home");
  const [choice, setChoice] = useState(0);
  const [reflection, setReflection] = useState(null);
  const [nextStep, setNextStep] = useState(0);
  const [error, setError] = useState("");

  function go(next) {
    setView(next);
    setError("");
    if (next === "home") setReflection(null);
    requestAnimationFrame(() => document.getElementById("first-thought-title")?.focus());
  }

  function choose(index, result) {
    setChoice(index);
    go(result);
  }

  function reflect(event) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const observed = String(fields.get("event") || "").trim().slice(0, 500);
    const thought = String(fields.get("thought") || "").trim().slice(0, 500);
    if (!observed || !thought) {
      setError("Enter both answers, or try the sample.");
      return;
    }
    setReflection({ event: observed, thought, example: false });
    go("reflect");
  }

  const routes = <div className={styles.routes}>
    <button type="button" onClick={() => go("personal")}><PersonIcon /><strong>For me</strong><span>Try it with my situation</span></button>
    <button type="button" onClick={() => go("employee")}><PersonIcon team /><strong>For my organization</strong><span>See how a team practises</span></button>
  </div>;

  function screen(kicker, title, description, children, back = "home") {
    return <>
      <button className={styles.back} type="button" onClick={() => go(back)}>{back === "home" ? "Back to the guest page" : "Back"}</button>
      <p className={styles.kicker}>{kicker}</p>
      <h1 id="first-thought-title" tabIndex={-1}>{title}</h1>
      {description && <p className={styles.intro}>{description}</p>}
      {children}
    </>;
  }

  const tabs = <div className={styles.tabs} aria-label="Organization demo view">
    <button type="button" onClick={() => go("employee")} aria-pressed={view !== "manager"}>Employee view</button>
    <button type="button" onClick={() => go("manager")} aria-pressed={view === "manager"}>Manager view</button>
  </div>;

  let content;
  if (view === "home") {
    content = <>
      <p className={styles.kicker}>The First Thought</p>
      <p className={styles.setup}>Someone you count on sends you four words:</p>
      <div className={styles.bubble}>We need to talk.</div>
      <h1 id="first-thought-title" tabIndex={-1}>What’s your first thought?</h1>
      <ChoiceList items={homeChoices} onChoose={(index) => choose(index, "insight")} />
      {routes}
    </>;
  } else if (view === "insight") {
    content = screen("The First Thought", "The message didn’t change.", "What you read into it can.", <>
      <Facts rows={[
        ["Your first thought", homeChoices[choice][0]], ["What Virtus noticed", homeChoices[choice][1]],
        ["What you know", "They want to talk."], ["What you don’t know", "Why."],
        ["One way to respond", "“Sure. What’s on your mind?”"],
      ]} />
      {routes}
    </>);
  } else if (view === "personal") {
    content = screen("For me · 1 of 2", "What happened?", "Try the sample, or describe a low-stakes situation without names. This exercise does not send or save your entries.", (
      <form className={styles.form} onSubmit={reflect}>
        <label>What did you see or hear?<textarea name="event" maxLength={500} required placeholder={sample.event} /></label>
        <label>What was your first thought?<textarea name="thought" maxLength={500} required placeholder={sample.thought} /></label>
        {error && <p role="alert">{error}</p>}
        <div className={styles.actions}>
          <button className={styles.primary} type="submit">Continue</button>
          <button type="button" onClick={() => { setReflection(sample); go("reflect"); }}>Try the sample</button>
        </div>
      </form>
    ));
  } else if (view === "reflect" && reflection) {
    content = screen("For me · 2 of 2", "Separate what happened from what you assumed.", "Your first thought is one interpretation. It may not be the only one.", <>
      <Facts rows={[
        ["What you observed", reflection.event], ["Your first interpretation", reflection.thought],
        ["What’s still unknown", reflection.example ? "Why your friend hasn’t replied." : "Which part of your interpretation is supported by what you saw, and which part are you still guessing?"],
      ]} />
      <h2 className={styles.subhead}>Choose one next step</h2>
      <ChoiceList items={[["Ask a neutral question"], ["Pause before acting"]]} onChoose={(index) => { setNextStep(index); go("next"); }} />
    </>, "personal");
  } else if (view === "next" && reflection) {
    const suggestion = nextStep === 0 ? (reflection.example ? "“Hey, just checking in. Is now a good time to talk?”" : "“Can you tell me a bit more?”") :
      "Before replying, name one thing you know and one thing you’re still assuming.";
    content = screen("Your next step", "Take it into real life.", suggestion, (
      <div className={styles.actions}><Link className={styles.primary} href="/login?mode=signup">Create an account to keep practising</Link><button type="button" onClick={() => go("personal")}>Try another situation</button></div>
    ), "reflect");
  } else if (view === "employee") {
    content = screen("For my organization · sample demo", "Try it as an employee.", "A manager sends you a message after a meeting.", <>
      {tabs}<div className={styles.workBubble}>“Can we discuss how that meeting went?”</div>
      <h2 className={styles.subhead}>What’s your first thought?</h2>
      <ChoiceList items={teamChoices} onChoose={(index) => choose(index, "employee-result")} />
    </>);
  } else if (view === "employee-result") {
    content = screen("For my organization · employee view", "What did you hear?", "This is the feedback an employee sees for this example.", <>
      {tabs}<Facts rows={[
        ["Your first thought", teamChoices[choice][0]], ["What Virtus noticed", teamChoices[choice][1]],
        ["What you know", "Your manager wants to discuss the meeting."],
        ["One thing to try", "“Of course. Is there anything you’d like me to prepare?”"],
      ]} />
      <div className={styles.actions}><button className={styles.primary} type="button" onClick={() => go("manager")}>See what managers see</button></div>
    </>, "employee");
  } else if (view === "manager") {
    content = screen("For my organization · sample demo", "See what managers see.", "Fictional team activity over four weeks. Participation is not a measure of ability.", <>
      {tabs}
      <div className={styles.metrics}>{managerStats.map(([value, label]) => <div key={label}><strong>{value}</strong><span>{label}</span></div>)}</div>
      <h2 className={styles.subhead}>Practice by skill</h2>
      <div className={styles.bars}>{practiceRates.map(([label, percent]) => (
        <div key={label}><span>{label}</span><progress aria-label={label} value={percent} max="100" /><strong>{percent}%</strong></div>
      ))}</div>
      <p className={styles.intro}>This manager view does not show anyone’s answers, private chats or individual feedback.</p>
      <div className={styles.actions}><button className={styles.primary} type="button" onClick={() => go("demo")}>Request an organizational demo</button></div>
    </>);
  } else {
    content = screen("For my organization", "Talk through a team pilot.", "Email Virtus AI with your organization name and approximate team size. No request is sent until you send the email.", (
      <div className={styles.actions}><a className={styles.primary} href={demoEmail}>Open email to request a demo</a><Link href="/organizations">Explore Virtus AI for Organizations</Link></div>
    ), "manager");
  }

  return <section className={styles.shell} data-virtus-first-thought={view} aria-labelledby="first-thought-title">{content}</section>;
}
