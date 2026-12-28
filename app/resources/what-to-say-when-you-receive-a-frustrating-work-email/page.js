import Link from "next/link";
import Image from "next/image";
import styles from "../resource.module.css";

const path = "/resources/what-to-say-when-you-receive-a-frustrating-work-email";
const title = "What to Say When You Receive a Frustrating Work Email | Virtus AI";
const description = "Pause before replying to a frustrating work email. Try practical scripts and a three-step exercise to separate facts from assumptions and respond professionally.";
const cover = "/resources/frustrating-work-email.webp";
const alt = "A professional woman pauses thoughtfully at her laptop before replying to a work email.";

export const metadata = {
  title, description,
  alternates: { canonical: path },
  openGraph: { type: "article", title, description, url: path, siteName: "Virtus AI", images: [{ url: cover, alt, width: 1672, height: 941 }] },
  twitter: { card: "summary_large_image", title, description, images: [cover] },
};

export default function FrustratingWorkEmailArticle() {
  return <main className={styles.shell}><div className={styles.wrap}>
    <nav className={styles.nav} aria-label="Resources navigation"><Link href="/" prefetch={false}>Virtus AI</Link><Link href="/resources" prefetch={false}>Resources</Link></nav>
    <article>
      <header>
        <p className={styles.kicker}>Workplace conversations</p>
        <h1 className={styles.title}>{"What to Say When You Receive a Frustrating Work Email"}</h1>
        <Image unoptimized preload src={cover} alt={alt} width={1672} height={941} className={styles.cover} />
      </header>
      <div className={styles.body}>
<p>{"You open an email at work: “Where is the file? This is holding everyone up.”"}</p>
<p>{"Your first impulse might be to respond, “I’m not the only person working on this.” But before you hit Send, take a moment to decide what the conversation needs to accomplish."}</p>
<h2>{"Separate what was written from what you assumed"}</h2>
<p>{"Imagine Alex, a fictional project coordinator, reads that email and thinks, “They’re blaming me for everything.”"}</p>
<p>{"The message says the file is missing and the team is waiting. It does not establish what the sender thinks about Alex as a person. Alex can acknowledge the problem without accepting blame for something outside their control."}</p>
<h2>{"Respond to the issue, not the tone"}</h2>
<p>{"Alex checks the status: one approval is still pending. A useful reply would be:"}</p>
<blockquote><p>{"“The file is ready except for the final approval. I’ve followed up and will send an update by 2 p.m. If you need the draft before then, I can share it now.”"}</p></blockquote>
<p>{"The reply explains the situation, offers an option, and gives the sender a time to expect an update."}</p>
<p>{"If Alex had actually missed the deadline, a better reply would be:"}</p>
<blockquote><p>{"“You’re right that I missed the agreed deadline. I can send the file by 2 p.m., and I’ll let you know sooner if anything changes.”"}</p></blockquote>
<h2>{"When the tone itself needs addressing"}</h2>
<p>{"You can resolve the immediate task and still address an inappropriate remark. If necessary, follow up privately:"}</p>
<blockquote><p>{"“I understand the urgency. In future, please raise concerns about the work directly with me so we can resolve them constructively.”"}</p></blockquote>
<p>{"If written communication keeps becoming tense, suggest a short conversation. For repeated harassment, threats, or discriminatory messages, preserve the relevant messages and consider using your workplace’s reporting process."}</p>
<h2>{"Try this before you press Send"}</h2>
<p>{"Write three short lines on a piece of paper:"}</p>
<ol><li><strong>{"Fact:"}</strong>{" What does the email explicitly say?"}</li><li><strong>{"Interpretation:"}</strong>{" What am I assuming the sender means?"}</li><li><strong>{"Next action:"}</strong>{" What information, decision, or boundary would help move things forward?"}</li></ol>
<p>{"Then read your draft again. Does it answer the issue? Does it contain a sentence you included only because you felt attacked? Revise that sentence if it does not serve your purpose."}</p>
<p>{"For a message where you're not sure what the sender actually needs, see "}<Link href="/resources/what-to-say-when-instructions-at-work-are-unclear" prefetch={false}>{"What to Say When Instructions at Work Are Unclear"}</Link>{"."}</p>
      </div>
    </article>
  </div></main>;
}
