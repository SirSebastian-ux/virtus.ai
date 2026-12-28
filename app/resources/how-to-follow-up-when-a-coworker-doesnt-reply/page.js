import Link from "next/link";
import Image from "next/image";
import styles from "../resource.module.css";

const path = "/resources/how-to-follow-up-when-a-coworker-doesnt-reply";
const title = "How to Follow Up When a Coworker Doesn’t Reply | Virtus AI";
const description = "What to write when a coworker hasn’t replied and a deadline is approaching. Includes email examples and what to do without approval.";
const cover = "/resources/coworker-follow-up.webp";
const alt = "A woman looks at a laptop with one hand on the trackpad, with an open notebook beside her.";

export const metadata = {
  title, description,
  alternates: { canonical: path },
  openGraph: { type: "article", title, description, url: path, siteName: "Virtus AI", images: [{ url: cover, alt, width: 1672, height: 941 }] },
  twitter: { card: "summary_large_image", title, description, images: [cover] },
};

export default function CoworkerFollowUpArticle() {
  return <main className={styles.shell}><div className={styles.wrap}>
    <nav className={styles.nav} aria-label="Resources navigation"><Link href="/" prefetch={false}>Virtus AI</Link><Link href="/resources" prefetch={false}>Resources</Link></nav>
    <article>
      <header>
        <p className={styles.kicker}>Workplace conversations</p>
        <h1 className={styles.title}>{"How to Follow Up When a Coworker Doesn’t Reply"}</h1>
        <Image unoptimized preload src={cover} alt={alt} width={1672} height={941} className={styles.cover} />
      </header>
      <div className={styles.body}>
<p>{"You asked a coworker to approve a change. Two days later, there’s still no reply, and the deadline is getting closer. It’s easy to read silence as “They don’t care” or “They must be fine with it.” What you actually know is simpler: you don’t have a decision yet."}</p>
<p>{"A useful follow-up makes it easy to answer and says what you can do while you wait."}</p>
<h2>{"Ask for the decision, not an update"}</h2>
<p>{"In this fictional example, Leila is preparing a training handout. Daniel needs to approve whether to include a new case study before the file goes to print. Her first email asked him to “take a look.” Her follow-up gives him a choice:"}</p>
<blockquote><p><strong>{"Subject: Friday handout: keep or replace the case study?"}</strong><br />{"Hi Daniel, could you reply by Thursday at noon with “keep” or “replace”? The printer needs the final file Thursday afternoon. I recommend keeping the current case study because it’s already been reviewed."}</p></blockquote>
<p>{"Notice what Leila doesn’t write: “Did you see my last email?” Even if Daniel says yes, she still doesn’t have the decision she needs."}</p>
<h2>{"Say what happens if there’s still no reply"}</h2>
<p>{"If the current version is already approved and Leila has authority to send it, she can add:"}</p>
<blockquote><p>{"“If I don’t hear back by noon, I’ll send the already-approved version and save the new case study for the next edition.”"}</p></blockquote>
<p>{"But if "}<strong>{"every version"}</strong>{" needs Daniel’s approval, the message changes:"}</p>
<blockquote><p>{"“I can finish the layout, but I’ll hold the file until it’s approved. If you’re unavailable, who can sign off before the printer’s cutoff?”"}</p></blockquote>
<p>{"A deadline tells people when you need an answer. It doesn’t turn silence into permission."}</p>
<h2>{"Change the channel when the deadline changes"}</h2>
<p>{"If you still have time, a clear reply in the original thread may be enough. If the cutoff is close, send one short message in your team’s usual urgent channel: “Could you look at the handout decision before noon? The printer closes the job this afternoon.” If the decision is still blocked, flag it to whoever is responsible for delivery while they still have options. Here’s "}<Link href="/resources/how-to-ask-for-help-at-work-before-a-deadline-slips" prefetch={false}>{"how to ask for help before a deadline slips"}</Link>{"."}</p>
<h2>{"Try it in two minutes"}</h2>
<p>{"Pick one message you’re waiting on. Write down "}<strong>{"the decision you need"}</strong>{", "}<strong>{"the time you need it"}</strong>{", and "}<strong>{"what you’re allowed to do if there’s no answer"}</strong>{". Now turn those into three short sentences. If you can’t fill in the last line, ask who can decide instead of guessing."}</p>
      </div>
    </article>
  </div></main>;
}
