import Image from "next/image";
import styles from "../resource.module.css";

const path = "/resources/how-to-disagree-with-your-manager-respectfully";
const title = "How to Disagree With Your Manager Respectfully | Virtus AI";
const description = "Learn how to express disagreement at work with practical phrases, a fictional example and a two-minute reflection exercise.";
const cover = "/resources/disagree-with-manager-respectfully.webp";
const alt = "Two colleagues discussing an alternative work plan at a conference table.";

export const metadata = {
  title, description,
  alternates: { canonical: path },
  openGraph: { type: "article", title, description, url: path, siteName: "Virtus AI", images: [{ url: cover, alt, width: 1672, height: 941 }] },
  twitter: { card: "summary_large_image", title, description, images: [cover] },
};

export default function DisagreeWithManagerArticle() {
  return <main className={styles.shell}><div className={styles.wrap}>
    <nav className={styles.nav} aria-label="Resources navigation"><a href="/">Virtus AI</a><a href="/resources">Resources</a></nav>
    <article>
      <header>
        <p className={styles.kicker}>Workplace conversations</p>
        <h1 className={styles.title}>How to Disagree With Your Manager Respectfully</h1>
        <Image unoptimized preload src={cover} alt={alt} width={1672} height={941} className={styles.cover} />
      </header>
      <div className={styles.body}>
        <p>Disagreement at work does not have to become a contest between two people. Sometimes it is simply an opportunity to notice something that someone else has missed.</p>
        <p>The challenge is expressing what you see without turning your concern into a personal judgment.</p>
        <h2>Separate the decision from the person</h2>
        <p>Imagine Maya's manager wants to release a project on Friday. Maya knows that two essential checks cannot be completed until Monday.</p>
        <p>She could say, “This plan makes no sense.” But that makes the conversation about who is right rather than what needs to happen.</p>
        <p>Instead, she could say:</p>
        <blockquote><p>“I understand why Friday matters. Two checks are still outstanding, and I’m concerned about releasing before they’re complete. Could we review the options together?”</p></blockquote>
        <p>Maya has not surrendered her opinion. She has made it easier to consider.</p>
        <h2>Make your concern specific</h2>
        <p>Before speaking, ask yourself three questions:</p>
        <ul><li>What do I actually know?</li><li>What am I assuming about the other person's intentions?</li><li>What alternative could I offer?</li></ul>
        <p>You do not need to present a perfect solution. You do need to distinguish an observation from a prediction.</p>
        <blockquote><p>“We have not tested this part yet. My concern is that we may encounter problems after release. Would a limited release be an option?”</p></blockquote>
        <h2>Leave room for a different perspective</h2>
        <p>Your manager may have information you do not have. Ask what is driving the decision before concluding that your own interpretation is the only reasonable one.</p>
        <p>You might say, “Is there a constraint I haven't considered?”</p>
        <p>If the final decision differs from your recommendation, clarify your responsibilities and the next step. If a decision raises a genuine safety or ethical concern, use the appropriate reporting channel rather than treating it as an ordinary disagreement.</p>
        <h2>A two-minute practice exercise</h2>
        <p>Write down one decision you disagree with. Complete these four sentences:</p>
        <ol><li>The decision is…</li><li>My concern is based on…</li><li>One alternative would be…</li><li>The question I want to ask is…</li></ol>
        <p>Read your sentences aloud. Remove any unnecessary personal criticism while keeping the substance of your concern.</p>
        <p>Respect does not require agreement. It requires communicating your disagreement with awareness, honesty and responsibility.</p>
        <p>Explore more practical communication exercises in <a href="/resources">Virtus AI Resources</a>, including <a href="/resources/what-to-say-when-you-change-your-mind-at-work">what to say when you change your mind at work</a>.</p>
      </div>
    </article>
  </div></main>;
}
