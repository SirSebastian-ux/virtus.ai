import Link from "next/link";
import Image from "next/image";
import styles from "../resource.module.css";

const path = "/resources/what-to-say-when-someone-disagrees-with-your-idea-at-work";
const title = "What to Say When Someone Disagrees With Your Idea | Virtus AI";
const description = "Learn how to respond to disagreement at work, separate feedback from assumptions, ask clarifying questions, and choose a constructive next step.";
const cover = "/resources/disagreement-at-work.webp";
const alt = "Two coworkers discuss alternative approaches to a proposal using a chart during a meeting.";

export const metadata = {
  title, description,
  alternates: { canonical: path },
  openGraph: { type: "article", title, description, url: path, siteName: "Virtus AI", images: [{ url: cover, alt, width: 1672, height: 941 }] },
  twitter: { card: "summary_large_image", title, description, images: [cover] },
};

export default function DisagreementAtWorkArticle() {
  return <main className={styles.shell}><div className={styles.wrap}>
    <nav className={styles.nav} aria-label="Resources navigation"><Link prefetch={false} href="/">Virtus AI</Link><Link prefetch={false} href="/resources">Resources</Link></nav>
    <article>
      <header>
        <p className={styles.kicker}>Workplace conversations</p>
        <h1 className={styles.title}>{"What to Say When Someone Disagrees With Your Idea at Work"}</h1>
        <Image unoptimized preload src={cover} alt={alt} width={1672} height={941} className={styles.cover} />
      </header>
      <div className={styles.body}>
<p>{"You put time into a proposal. You explain it to the team, and a colleague responds, \"I don't think that's going to work.\""}</p>
<p>{"It is easy to hear that as a judgment about you. But someone can disagree with your proposal without questioning your ability or intentions. Before defending yourself or abandoning the idea, find out what their objection actually means."}</p>
<h2>{"Separate the idea from your identity"}</h2>
<p>{"Imagine Daniel suggests a new process to reduce the time spent preparing weekly reports. A coworker replies that the change could create more work for another department."}</p>
<p>{"Daniel's first thought is, \"They never support my ideas.\" That thought may lead him to argue or withdraw. Yet the only fact he has is that a concern about the proposed process was raised."}</p>
<p>{"He could respond:"}</p>
<blockquote><p>{"\"Which part of the process do you think would create extra work? I want to understand the impact.\""}</p></blockquote>
<p>{"The answer may reveal an issue he had not considered, an assumption they both need to check, or a trade-off worth discussing."}</p>
<h2>{"Find the actual disagreement"}</h2>
<p>{"Not all disagreements are about the same thing. Someone might agree with your goal but question the method, resources, timing, or risk."}</p>
<p>{"Try asking:"}</p>
<ul><li>{"\"Are we concerned about the outcome, or about how we would get there?\""}</li><li>{"\"What would need to change for this approach to be workable?\""}</li><li>{"\"Is there something we're assuming differently?\""}</li></ul>
<p>{"These questions give both people a chance to explain their thinking without turning the discussion into a competition."}</p>
<h2>{"Keep your position if you have a reason"}</h2>
<p>{"Understanding someone's concern does not obligate you to change your mind. If you believe your proposal remains useful, explain the reason and suggest a way to evaluate it."}</p>
<p>{"Daniel might say:"}</p>
<blockquote><p>{"\"I agree that the extra workload is a concern. My suggestion is to try the process on one report first, measure how much time each department spends, and decide from the results.\""}</p></blockquote>
<p>{"If a decision has already been made, ask whether there is a useful next step rather than repeating the same argument. If you genuinely see a reason to reconsider, acknowledge it."}</p>
<h2>{"A three-minute reflection exercise"}</h2>
<p>{"Before your next conversation, write three short answers:"}</p>
<ol><li><strong>{"Fact:"}</strong>{" What exactly did the person say?"}</li><li><strong>{"Interpretation:"}</strong>{" What meaning did I automatically attach to it?"}</li><li><strong>{"Response:"}</strong>{" What question or proposal would help us move forward?"}</li></ol>
<p>{"Then practice saying that response once, aloud, in a calm and natural tone."}</p>
<p>{"A disagreement is an opportunity to examine an idea. You do not need to win every discussion to maintain your credibility, and you do not need to surrender your judgment to respect another person."}</p>
<p>{"If you find it difficult to adjust your position when new information emerges, read "}<Link prefetch={false} href={"/resources/what-to-say-when-you-change-your-mind-at-work"}>{"What to Say When You Change Your Mind at Work"}</Link>{". You can explore more practical communication and reflection exercises in "}<Link prefetch={false} href={"/resources"}>{"Virtus AI Resources"}</Link>{"."}</p>
      </div>
    </article>
  </div></main>;
}
