import Image from "next/image";
import Link from "next/link";
import styles from "../resource.module.css";

const path = "/resources/what-to-say-when-you-realize-you-made-a-mistake-at-work";
const title = "What to Say When You Make a Mistake at Work | Virtus AI";
const description = "Learn how to tell your manager about a work mistake, communicate what you know, ask for help, and follow through with a clear update.";
const cover = "/resources/mistake-at-work.webp";
const alt = "A professional checks a report at her desk while discussing a possible error with a colleague.";

export const metadata = {
  title, description,
  alternates: { canonical: path },
  openGraph: { type: "article", title, description, url: path, siteName: "Virtus AI", images: [{ url: cover, alt, width: 1672, height: 941 }] },
  twitter: { card: "summary_large_image", title, description, images: [cover] },
};

export default function MistakeAtWorkArticle() {
  return <main className={styles.shell}><div className={styles.wrap}>
    <nav className={styles.nav} aria-label="Resources navigation"><Link prefetch={false} href="/">Virtus AI</Link><Link prefetch={false} href="/resources">Resources</Link></nav>
    <article>
      <header>
        <p className={styles.kicker}>Workplace conversations</p>
        <h1 className={styles.title}>{"What to Say When You Realize You Made a Mistake at Work"}</h1>
        <Image unoptimized preload src={cover} alt={alt} width={1672} height={941} className={styles.cover} />
      </header>
      <div className={styles.body}>
<p>{"It's an uncomfortable moment: you've already sent a report, and then you notice a mistake. You may want to fix it quietly, wait until you know everything, or explain why it happened before telling anyone. But if other people are relying on the information, delaying the conversation can create a second problem."}</p>
<p>{"The goal is not to appear perfect. It's to give the right people enough information to make a good decision while you work on the correction."}</p>
<h2>{"Separate the mistake from the impact"}</h2>
<p>{"Before you speak, ask yourself three questions:"}</p>
<ul><li>{"What do I know went wrong?"}</li><li>{"Who might be relying on the information?"}</li><li>{"What is the next useful action I can take?"}</li></ul>
<p>{"Don't guess at the scale of the problem. If you don't know whether someone has acted on the incorrect information, say so. If the error involves safety, security, confidential information, or another serious risk, follow the appropriate reporting procedure immediately."}</p>
<h2>{"A fictional example: the wrong figure in a report"}</h2>
<p>{"Maya sends a weekly progress report to her manager and two coworkers. Later, she notices she copied the previous week's total into one column. She doesn't yet know whether anyone has used the figure in another report."}</p>
<p>{"Instead of waiting until she has checked every possible consequence, she tells her manager:"}</p>
<blockquote><p>{"“I found an error in the report I sent this morning. I used last week's total in the summary. I'm checking whether it affects the other figures. Please don't use that version yet. I'll send you an update by 11 a.m.”"}</p></blockquote>
<p>{"Maya has explained the mistake, identified what is still unknown, and given the team a practical next step. She has not promised that everything is already fixed."}</p>
<h2>{"What to say in different situations"}</h2>
<p><strong>{"When you know the impact:"}</strong>{" “I entered the wrong date in the schedule. I've corrected it, and I'm checking with the two people affected.”"}</p>
<p><strong>{"When you're still investigating:"}</strong>{" “I've identified a problem with the information I shared. I don't know its full impact yet. I'll check the source and update you by 2 p.m.”"}</p>
<p><strong>{"When you need help:"}</strong>{" “I can correct the file, but I need your approval before sending the replacement to the client. Can we agree on the next step?”"}</p>
<p>{"Keep the apology specific: “I'm sorry I sent the incorrect version.” Then explain what you're doing about it. You don't need to turn one mistake into a statement about your entire ability."}</p>
<h2>{"Close the loop"}</h2>
<p>{"Don't let the first message be the last one. If you promised an update, send it at the agreed time, even if the issue hasn't been fully resolved."}</p>
<p>{"For Maya, that might sound like this:"}</p>
<blockquote><p>{"“I've checked the source data and corrected the summary. The other figures were accurate. I've shared the replacement with the original recipients and asked them to discard the earlier version. Next week, I'll verify the reporting period against the source before sending.”"}</p></blockquote>
<p>{"If you learn that more people were affected, update them through the appropriate channels rather than pretending the original impact assessment was correct."}</p>
<h2>{"A three-minute practice exercise"}</h2>
<p>{"Think of a small work mistake or use Maya's fictional example. Write four short lines:"}</p>
<ol><li>{"The mistake was ______."}</li><li>{"The confirmed impact is ______; what I still need to check is ______."}</li><li>{"My next action is ______."}</li><li>{"My next update will be at ______."}</li></ol>
<p>{"Read your response aloud. Is it honest, clear, and useful? Remove any unsupported assumptions or excuses, but keep information that genuinely affects the solution."}</p>
<p>{"Taking responsibility is not the same as criticizing yourself. It means facing the facts, communicating them clearly, and completing the next agreed action."}</p>
<p>Related reading: <Link prefetch={false} href="/resources/how-to-ask-for-help-at-work-before-a-deadline-slips">{"How to Ask for Help at Work Before a Deadline Slips"}</Link>.</p>
      </div>
    </article>
  </div></main>;
}
