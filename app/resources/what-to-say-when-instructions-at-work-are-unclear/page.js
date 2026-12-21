import Link from "next/link";
import Image from "next/image";
import styles from "../resource.module.css";

const path = "/resources/what-to-say-when-instructions-at-work-are-unclear";
const title = "What to Say When Instructions at Work Are Unclear | Virtus AI";
const description = "Not sure what your manager means? Use these examples to ask one useful question, share a quick sample, and avoid doing the wrong work twice.";
const cover = "/resources/unclear-work-instructions.webp";
const alt = "Two coworkers lean over a one-page draft at a table, with one pointing to a section.";

export const metadata = {
  title, description,
  alternates: { canonical: path },
  openGraph: { type: "article", title, description, url: path, siteName: "Virtus AI", images: [{ url: cover, alt, width: 1672, height: 941 }] },
  twitter: { card: "summary_large_image", title, description, images: [cover] },
};

export default function UnclearInstructionsArticle() {
  return <main className={styles.shell}><div className={styles.wrap}>
    <nav className={styles.nav} aria-label="Resources navigation"><Link href="/">Virtus AI</Link><a href="/resources">Resources</a></nav>
    <article>
      <header>
        <p className={styles.kicker}>Workplace conversations</p>
        <h1 className={styles.title}>{"What to Say When Instructions at Work Are Unclear"}</h1>
        <Image unoptimized preload src={cover} alt={alt} width={1672} height={941} className={styles.cover} />
      </header>
      <div className={styles.body}>
<p>{"Your manager sends a message: “Can you get the customer update ready for Monday?”"}</p>
<p>{"You could spend Friday building a slide deck. You could also send a one-page summary. Both sound like reasonable interpretations, but they serve different purposes. Before you decide what to make, ask what someone needs to do with it."}</p>
<h2>{"Ask what the work is for"}</h2>
<p>{"Maya, a fictional operations coordinator, gets that message on Thursday. Instead of asking, “What exactly do you want?” she asks a question her manager can answer between meetings:"}</p>
<blockquote><p>{"“Is the Monday update for the team to get up to speed, or do you need it to help make a decision?”"}</p></blockquote>
<p>{"Her manager says the team needs to decide whether to push back a delivery date. That changes what Maya prepares. Rather than give every customer a slide, she puts the two customers affected by the delay at the top, adds the tradeoff, and leaves the rest in the notes."}</p>
<h2>{"Ask the question that changes what you’ll do"}</h2>
<p>{"You don’t need to send a list of everything that might be unclear. Start with the answer that would change how you spend your next hour."}</p>
<ul><li><strong>{"If you don’t know what to hand over:"}</strong>{" “Would a one-page summary be enough, or do you need slides you can present?”"}</li><li><strong>{"If the deadline is vague:"}</strong>{" “Do you need a draft by Monday morning, or the final version ready to share?”"}</li><li><strong>{"If you can’t tell how much detail to include:"}</strong>{" “Is there a previous update that has the level of detail you want?”"}</li></ul>
<h2>{"Show a small sample if the answer is still unclear"}</h2>
<p>{"Sometimes the person assigning the task can’t describe what they want until they see it. Send a rough opening rather than building the whole thing on a guess."}</p>
<blockquote><p>{"“Here’s the first section. I put the decision at the top and the background underneath. Is that the right shape before I do the rest?”"}</p></blockquote>
<p>{"If nobody replies and the deadline is close, do the part you can easily revise and say what you’re assuming. For example: “I’ll draft a one-page internal summary today. I won’t send it to the customer until we confirm the audience.” Silence isn’t approval, especially when the next step involves an external message, a cost, or a commitment."}</p>
<h2>{"Try this in two minutes"}</h2>
<p>{"Pick one task on your list that feels vague. Write what you think you’re delivering in one sentence. Then finish this line: “If I’m wrong about ___, I’ll have to redo ___.” Use the first blank to write your question. If nothing important would change, make a small first pass instead of waiting."}</p>
<p>{"If you’ve asked and the deadline is getting closer, here’s "}<a href="/resources/how-to-follow-up-when-a-coworker-doesnt-reply">{"how to follow up when a coworker doesn’t reply"}</a>{"."}</p>
      </div>
    </article>
  </div></main>;
}
