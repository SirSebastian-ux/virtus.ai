import Link from "next/link";
import Image from "next/image";
import styles from "../resource.module.css";

const path = "/resources/how-to-ask-for-help-at-work-before-a-deadline-slips";
const title = "How to Ask for Help at Work Before a Deadline Slips | Virtus AI";
const description = "Know when to ask for help at work, what to say when you’re stuck, and how to flag a deadline risk without handing off the whole task.";
const cover = "/resources/asking-for-help-at-work.webp";
const alt = "Two coworkers discuss a question while looking at an open notebook.";

export const metadata = {
  title, description,
  alternates: { canonical: path },
  openGraph: { type: "article", title, description, url: path, siteName: "Virtus AI", images: [{ url: cover, alt, width: 1672, height: 941 }] },
  twitter: { card: "summary_large_image", title, description, images: [cover] },
};

export default function AskingForHelpArticle() {
  return <main className={styles.shell}><div className={styles.wrap}>
    <nav className={styles.nav} aria-label="Resources navigation"><Link href="/" prefetch={false}>Virtus AI</Link><Link href="/resources" prefetch={false}>Resources</Link></nav>
    <article>
      <header>
        <p className={styles.kicker}>Workplace conversations</p>
        <h1 className={styles.title}>{"How to Ask for Help at Work Before a Deadline Slips"}</h1>
        <Image unoptimized preload src={cover} alt={alt} width={1672} height={941} className={styles.cover} />
      </header>
      <div className={styles.body}>
        <p>{"You’ve opened the same spreadsheet three times. You could keep digging, but the report is due at 3 p.m. and you still don’t know which figures to use. Waiting feels easier than admitting you’re stuck. It also leaves the person who can help less time to answer."}</p>
        <p><strong>{"Ask when the wait starts to put the deadline at risk."}</strong>{" Say what you’re working on, where you’re stuck, and what answer would let you continue. If there’s a deadline, say when you need the answer, not just when the work is due."}</p>
        <h2>{"Work backward from the deadline"}</h2>
        <p>{"Suppose the report is due at 3 p.m. Once you know which figures to use, you’ll still need an hour to check them and finish. That makes 2 p.m. your latest useful answer, not 3 p.m. Ask before then so the other person has a chance to respond. You can keep working on the parts that don’t depend on their answer."}</p>
        <p>{"If you’re blocked by an approval or a permission you can’t grant yourself, ask as soon as you spot it. Spending another hour on your own won’t change who can approve it."}</p>
        <h2>{"Ask for the smallest thing that gets you moving"}</h2>
        <p>{"In this fictional example, Maya has drafted a weekly report but found two spreadsheets with different sales totals. She could say, “I’m stuck on the report. Can you help?” Instead, she asks for one decision:"}</p>
        <blockquote><p>{"“I’m finishing the weekly report for 3 p.m. I checked the shared folder and found two files with different sales totals. Can you confirm which one to use by 2 p.m.? I’ll finish the written summary while I wait.”"}</p></blockquote>
        <p>{"If nobody answers by the cutoff, flag the tradeoff while there’s still time to make a choice:"}</p>
        <blockquote><p>{"“I still don’t have confirmed sales figures. I can send the written summary at 3 p.m. with the totals marked pending, or send the complete report once the figures are confirmed. Which would you prefer?”"}</p></blockquote>
        <p>{"That gives the person a choice without quietly guessing or missing the deadline."}</p>
        <h2>{"Try it in two minutes"}</h2>
        <p>{"Pick one task you’re stuck on. Write down: "}<strong>{"What’s due? What can’t I decide alone? What’s the latest time an answer would still help?"}</strong>{" Then say your request out loud once. If you can’t tell what the other person needs to answer, make the question smaller."}</p>
        <p>{"If the real problem is that two tasks are both due at once, use Virtus AI’s guide on "}<Link href="/resources/how-to-ask-your-manager-which-task-comes-first" prefetch={false}>{"asking your manager which task comes first"}</Link>{"."}</p>
      </div>
    </article>
  </div></main>;
}
