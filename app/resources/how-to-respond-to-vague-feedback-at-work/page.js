import Link from "next/link";
import Image from "next/image";
import styles from "../resource.module.css";

const path = "/resources/how-to-respond-to-vague-feedback-at-work";
const title = "How to Respond to Vague Feedback at Work | Virtus AI";
const description = "Got feedback like “be more proactive”? Ask for one example, clarify what good looks like, and agree on one change you can try this week.";
const cover = "/resources/vague-feedback-at-work.webp";
const alt = "An employee asks a question across a table during a one-on-one meeting.";

export const metadata = {
  title, description,
  alternates: { canonical: path },
  openGraph: { type: "article", title, description, url: path, siteName: "Virtus AI", images: [{ url: cover, alt, width: 1672, height: 941 }] },
  twitter: { card: "summary_large_image", title, description, images: [cover] },
};

export default function VagueFeedbackArticle() {
  return <main className={styles.shell}><div className={styles.wrap}>
    <nav className={styles.nav} aria-label="Resources navigation"><Link href="/" prefetch={false}>Virtus AI</Link><Link href="/resources" prefetch={false}>Resources</Link></nav>
    <article>
      <header>
        <p className={styles.kicker}>Workplace conversations</p>
        <h1 className={styles.title}>{"How to Respond to Vague Feedback at Work"}</h1>
        <Image unoptimized preload src={cover} alt={alt} width={1672} height={941} className={styles.cover} />
      </header>
      <div className={styles.body}>
        <p>{"Your manager says, “I need you to be more proactive.” You nod. Walking away, you think, "}<em>{"Do they want me to make more decisions, send more updates, or volunteer for more work?"}</em></p>
        <p>{"Those are three different changes. Before you make any of them, ask for one example."}</p>
        <h2>{"1. Find out which moment they mean"}</h2>
        <p>{"Try: "}<strong>{"“I want to work on that. Can you think of a recent situation where you wanted me to do something sooner?”"}</strong></p>
        <p>{"Your manager might say, “On Tuesday, you knew the supplier hadn’t confirmed, but I didn’t hear about it until Friday.” Now you’re talking about a late update, not whether you’re a proactive person. If they give you another label, like “take more ownership,” ask which task they had in mind."}</p>
        <h2>{"2. Ask what they wanted to happen"}</h2>
        <p>{"Try: "}<strong>{"“When the supplier hasn’t confirmed by the agreed time, would you like me to flag it right away, even if I don’t have a solution yet?”"}</strong></p>
        <p>{"That last part matters. You may have been waiting until you could give a complete update. Your manager may have needed an early heads-up while there was still time to act. If you understood the situation differently, explain what you saw once you’ve understood their example."}</p>
        <h2>{"3. Agree on one thing to try"}</h2>
        <p>{"Try: "}<strong>{"“For the next two weeks, I’ll flag any supplier delay on the day I spot it. I’ll say what’s at risk and when I’ll check again. Can we see if that gives you enough time to act?”"}</strong></p>
        <p>{"If your manager can’t think of a past example, make the next one easier to catch: “Could you point it out when it happens next? It’ll help me see exactly what you’re asking for.” You can leave the conversation with a useful next step even without a clear example today."}</p>
        <h2>{"A two-minute practice"}</h2>
        <p>{"Write down the exact words you heard. Then write your first interpretation beside them. For example:"}</p>
        <ul><li><strong>{"What I heard:"}</strong>{" “Be more proactive.”"}</li><li><strong>{"What I assumed:"}</strong>{" “They don’t trust me to handle my work.”"}</li><li><strong>{"What I can ask:"}</strong>{" “What’s one situation you’d like me to handle differently next time?”"}</li></ul>
        <p>{"Say the last line aloud once. The point is to go into the next conversation with one question you’re ready to ask, rather than an explanation you may not need."}</p>
        <p>{"If you’re still waiting for a conversation to happen, read "}<a href={"/resources/how-to-respond-to-we-need-to-talk"}>{"How to Respond to “We Need to Talk” Without Overthinking It"}</a>{"."}</p>
      </div>
    </article>
  </div></main>;
}
