import Link from "next/link";
import { ownUrlMetadata } from "@/lib/site-metadata.mjs";
import styles from "./resource.module.css";

export const metadata = {
  title: "Resources | Virtus AI",
  description: "Practical guides and exercises from Virtus AI for difficult conversations and everyday decisions.",
  ...ownUrlMetadata("/resources"),
};

export default function ResourcesPage() {
  return <main className={styles.shell}><div className={styles.wrap}>
    <nav className={styles.nav} aria-label="Resources navigation"><Link href="/">Virtus AI</Link></nav>
    <p className={styles.kicker}>Virtus AI</p>
    <h1 className={styles.title}>Resources</h1>
    <Link className={styles.card} href="/resources/what-to-say-when-youre-left-out-of-a-meeting-at-work" prefetch={false} style={{marginBottom:16}}>
      <span>Workplace conversations</span>
      <strong>What to Say When You&apos;re Left Out of a Meeting at Work</strong>
      Learn how to ask for missing meeting decisions, clarify whether you need to attend, and address repeated exclusion without assuming motives.
    </Link>
    <Link className={styles.card} href="/resources/what-to-say-when-a-meeting-ends-without-a-clear-decision" prefetch={false} style={{marginBottom:16}}>
      <span>Workplace conversations</span>
      <strong>What to Say When a Meeting Ends Without a Clear Decision</strong>
      Clarify an unresolved meeting decision without inventing agreement. Try three practical phrases and a two-minute reflection exercise.
    </Link>
    <Link className={styles.card} href="/resources/what-to-say-when-a-coworker-keeps-venting" prefetch={false} style={{marginBottom:16}}>
      <span>Workplace conversations</span>
      <strong>What to Say When a Coworker Keeps Venting to You</strong>
      Learn to respond kindly to a coworker’s repeated venting, protect your time, and practice clear boundaries without dismissing their concerns.
    </Link>
    <a className={styles.card} href="/resources/how-to-disagree-with-your-manager-respectfully" style={{marginBottom:16}}>
      <span>Workplace conversations</span>
      <strong>How to Disagree With Your Manager Respectfully</strong>
      Learn how to express disagreement at work with practical phrases, a fictional example and a two-minute reflection exercise.
    </a>
    <Link className={styles.card} href={"/resources/what-to-say-when-someone-disagrees-with-your-idea-at-work"} prefetch={false} style={{marginBottom:16}}>
      <span>Workplace conversations</span>
      <strong>{"What to Say When Someone Disagrees With Your Idea at Work"}</strong>
      Learn how to respond to disagreement at work, separate feedback from assumptions, ask clarifying questions, and choose a constructive next step.
    </Link>
    <Link prefetch={false} className={styles.card} href="/resources/what-to-say-when-you-realize-you-made-a-mistake-at-work" style={{marginBottom:16}}>
      <span>Workplace conversations</span>
      <strong>{"What to Say When You Realize You Made a Mistake at Work"}</strong>
      Learn how to tell your manager about a work mistake, communicate what you know, ask for help, and follow through with a clear update.
    </Link>
    <a className={styles.card} href="/resources/what-to-say-after-you-speak-sharply-to-a-coworker" style={{marginBottom:16}}>
      <span>Workplace conversations</span>
      <strong>{"What to Say After You Speak Sharply to a Coworker"}</strong>
      Learn how to apologize after speaking sharply at work, reopen a difficult conversation, and practice a more respectful response next time.
    </a>
    <a className={styles.card} href="/resources/what-to-say-when-someone-corrects-you-in-a-meeting" style={{marginBottom:16}}>
      <span>Workplace conversations</span>
      <strong>{"What to Say When Someone Corrects You in a Meeting"}</strong>
      Learn how to respond to a public correction at work, check the facts, admit mistakes, and stay professional without becoming defensive.
    </a>
    <a className={styles.card} href="/resources/what-to-say-when-a-coworker-asks-you-to-take-on-extra-work" style={{marginBottom:16}}>
      <span>Workplace conversations</span>
      <strong>{"What to Say When a Coworker Asks You to Take On Extra Work"}</strong>
      Learn how to respond when a coworker asks for extra work, offer help within your limits, and protect existing commitments.
    </a>
    <a className={styles.card} href="/resources/what-to-say-when-you-receive-a-frustrating-work-email" style={{marginBottom:16}}>
      <span>Workplace conversations</span>
      <strong>{"What to Say When You Receive a Frustrating Work Email"}</strong>
      Pause before replying to a frustrating work email. Try practical scripts and a three-step exercise to separate facts from assumptions and respond professionally.
    </a>
    <a className={styles.card} href="/resources/what-to-say-when-a-coworker-makes-a-joke-at-your-expense" style={{marginBottom:16}}>
      <span>Workplace conversations</span>
      <strong>{"What to Say When a Coworker Makes a Joke at Your Expense"}</strong>
      Try practical responses for a joke at your expense at work, including what to say in a meeting, privately, or when someone says they were only joking.
    </a>
    <a className={styles.card} href="/resources/what-to-say-when-you-change-your-mind-at-work" style={{marginBottom:16}}>
      <span>Workplace conversations</span>
      <strong>{"What to Say at Work When You Change Your Mind"}</strong>
      Use these scripts to explain a changed recommendation at work, own a mistake, and tell your team what to do next.
    </a>
    <a className={styles.card} href="/resources/what-to-say-when-instructions-at-work-are-unclear" style={{marginBottom:16}}>
      <span>Workplace conversations</span>
      <strong>What to Say When Instructions at Work Are Unclear</strong>
      Ask one useful question, share a small sample, and avoid doing the wrong work twice.
    </a>
    <a className={styles.card} href="/resources/how-to-follow-up-when-a-coworker-doesnt-reply" style={{marginBottom:16}}>
      <span>Workplace conversations</span>
      <strong>{"How to Follow Up When a Coworker Doesn’t Reply"}</strong>
      What to write when a coworker hasn’t replied and a deadline is approaching. Includes email examples and what to do without approval.
    </a>
    <a className={styles.card} href="/resources/what-to-say-when-someone-takes-credit-for-your-work" style={{marginBottom:16}}>
      <span>Workplace conversations</span>
      <strong>{"What to Say When Someone Takes Credit for Your Work"}</strong>
      Practical phrases to clarify your contribution at work, correct the record after a meeting, and respond if it happens again.
    </a>
    <a className={styles.card} href="/resources/what-to-say-when-you-dont-know-the-answer-in-a-meeting" style={{marginBottom:16}}>
      <span>Workplace conversations</span>
      <strong>{"What to Say When You Don’t Know the Answer in a Meeting"}</strong>
      Say what you know, what you still need to check, and when you’ll update the team.
    </a>
    <a className={styles.card} href="/resources/what-to-say-when-youre-interrupted-in-a-meeting" style={{marginBottom:16}}>
      <span>Workplace conversations</span>
      <strong>{"What to Say When You’re Interrupted in a Meeting"}</strong>
      Return to your point and make sure the room hears what matters before deciding.
    </a>
    <a className={styles.card} href="/resources/how-to-ask-for-help-at-work-before-a-deadline-slips" style={{marginBottom:16}}>
      <span>Workplace conversations</span>
      <strong>How to Ask for Help at Work Before a Deadline Slips</strong>
      Know when to ask, what to say, and how to flag a deadline risk.
    </a>
    <a className={styles.card} href="/resources/how-to-respond-to-vague-feedback-at-work" style={{marginBottom:16}}>
      <span>Workplace conversations</span>
      <strong>How to Respond to Vague Feedback at Work</strong>
      Ask for one example, clarify what good looks like, and choose one change to try.
    </a>
    <a className={styles.card} href="/resources/how-to-ask-your-manager-which-task-comes-first" style={{marginBottom:16}}>
      <span>Workplace conversations</span>
      <strong>How to Ask Your Manager Which Task Comes First</strong>
      Explain the trade-off, suggest a priority, and rehearse what to say.
    </a>
    <a className={styles.card} href="/resources/how-to-respond-to-we-need-to-talk">
      <span>Conversation practice</span>
      <strong>How to Respond to “We Need to Talk” Without Overthinking It</strong>
      Get three replies you can use and practice with a situation of your own.
    </a>
  </div></main>;
}
