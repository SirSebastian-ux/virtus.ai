import Link from "next/link";
import Image from "next/image";
import styles from "../resource.module.css";

const path = "/resources/what-to-say-when-you-dont-know-the-answer-in-a-meeting";
const title = "What to Say When You Don’t Know the Answer in a Meeting | Virtus AI";
const description = "Put on the spot at work? Learn what to say when you don’t know the answer, how to keep the team moving, and how to follow up without overpromising.";
const cover = "/resources/meeting-follow-up.webp";
const alt = "A woman speaking with colleagues at a meeting table, with an open notebook in front of her.";

export const metadata = {
  title, description,
  alternates: { canonical: path },
  openGraph: { type: "article", title, description, url: path, siteName: "Virtus AI", images: [{ url: cover, alt, width: 1536, height: 1024 }] },
  twitter: { card: "summary_large_image", title, description, images: [cover] },
};

export default function MeetingFollowUpArticle() {
  return <main className={styles.shell}><div className={styles.wrap}>
    <nav className={styles.nav} aria-label="Resources navigation"><Link href="/" prefetch={false}>Virtus AI</Link><Link href="/resources" prefetch={false}>Resources</Link></nav>
    <article>
      <header>
        <p className={styles.kicker}>Workplace conversations</p>
        <h1 className={styles.title}>{"What to Say When You Don’t Know the Answer in a Meeting"}</h1>
        <Image unoptimized preload src={cover} alt={alt} width={1536} height={1024} className={styles.cover} />
      </header>
      <div className={styles.body}>
<p>{"“Can we tell the client we’re ready for Monday?”"}</p>
<p>{"You know your team finished its part. You don’t know whether the final test passed. In the moment, “I think so” can feel like the easiest answer. But someone else may hear it as permission to give the client a date."}</p>
<p>{"A clearer answer gives the room three things: "}<strong>{"what you know, what you still need to check, and when you’ll update them."}</strong></p>
<h2>{"Say what’s confirmed"}</h2>
<p>{"In this fictional example, Lena is coordinating a rollout. Instead of guessing, she says:"}</p>
<blockquote><p>{"“Our part is finished. I haven’t confirmed the final test yet. I’ll check with the testing team and update this thread by 2 p.m. Until then, I’d hold off on promising Monday.”"}</p></blockquote>
<p>{"Lena gives the team something useful without pretending she has the whole answer. And she promises an "}<strong>{"update"}</strong>{", not a result she doesn’t control."}</p>
<h2>{"If the team needs to decide now"}</h2>
<p>{"Ask what can move forward without the missing information:"}</p>
<blockquote><p>{"“We can draft the client message now. Can we wait to send it until we have the test result?”"}</p></blockquote>
<p>{"If you’re not the person who can verify the answer, name the right person instead of taking on a promise you can’t keep:"}</p>
<blockquote><p>{"“Testing owns that result. I’ll ask them to confirm it and let you know when they expect an answer.”"}</p></blockquote>
<h2>{"Follow up even if you’re still waiting"}</h2>
<p>{"If 2 p.m. arrives and there’s still no result, send the update anyway:"}</p>
<blockquote><p>{"“The last test is still running, so Monday isn’t confirmed. I’ll check again at 4 p.m. For now, let’s keep the client message in draft.”"}</p></blockquote>
<p>{"That way nobody has to guess whether the decision changed or the question was forgotten."}</p>
<h2>{"Try it in two minutes"}</h2>
<p>{"Think of a question you might be asked in your next meeting. Write three lines: "}<strong>{"What can I confirm? What needs checking? When can I update everyone?"}</strong>{" Then say them aloud as you would in the room. If the missing answer depends on someone else, practice "}<Link href="/resources/how-to-ask-for-help-at-work-before-a-deadline-slips" prefetch={false}>{"how to ask for help before a deadline slips"}</Link>{"."}</p>
</div>
    </article>
  </div></main>;
}
