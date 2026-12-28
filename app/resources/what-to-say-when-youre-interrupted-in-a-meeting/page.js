import Link from "next/link";
import Image from "next/image";
import styles from "../resource.module.css";

const path = "/resources/what-to-say-when-youre-interrupted-in-a-meeting";
const title = "What to Say When You’re Interrupted in a Meeting | Virtus AI";
const description = "Get back to your point after an interruption, bring up a missed detail before a decision, and know what to say if it keeps happening.";
const cover = "/resources/meeting-interruption.webp";
const alt = "A woman speaks at a meeting table while two coworkers listen.";

export const metadata = {
  title, description,
  alternates: { canonical: path },
  openGraph: { type: "article", title, description, url: path, siteName: "Virtus AI", images: [{ url: cover, alt, width: 1536, height: 1024 }] },
  twitter: { card: "summary_large_image", title, description, images: [cover] },
};

export default function MeetingInterruptionArticle() {
  return <main className={styles.shell}><div className={styles.wrap}>
    <nav className={styles.nav} aria-label="Resources navigation"><Link href="/" prefetch={false}>Virtus AI</Link><Link href="/resources" prefetch={false}>Resources</Link></nav>
    <article>
      <header>
        <p className={styles.kicker}>Workplace conversations</p>
        <h1 className={styles.title}>{"What to Say When You’re Interrupted in a Meeting"}</h1>
        <Image unoptimized preload src={cover} alt={alt} width={1536} height={1024} className={styles.cover} />
      </header>
      <div className={styles.body}>
        <p>{"You’re halfway through explaining why Friday’s launch might slip when a colleague cuts in: “We’ve already told customers it’s Friday.” The conversation moves straight to customer emails. You haven’t said the most important part: the test results won’t arrive until that afternoon."}</p>
        <p>{"You don’t have to figure out whether your colleague meant to cut you off. Ask yourself: "}<strong>{"What does the group still need to hear before it decides?"}</strong></p>
        <h2>{"If the group is still on the topic"}</h2>
        <p>{"Try: "}<strong>{"“Can I finish the part about timing? The test results come in Friday afternoon, after the launch we’ve announced.”"}</strong></p>
        <p>{"Then say what you want the group to do with that information: “Can we decide whether to move the launch or wait to confirm it until we have the results?” You’ve brought the discussion back to a decision rather than replaying the interruption."}</p>
        <h2>{"If the meeting has moved on"}</h2>
        <p>{"Bring it back before the decision is final: "}<strong>{"“Before we lock in Friday, there’s one detail we haven’t covered: the test results come in after the planned launch.”"}</strong></p>
        <p>{"If the meeting ends before you can speak, send a short note to the person making the decision: “One detail I didn’t finish in the meeting: the Friday morning launch comes before the test results. Can you confirm how you want to handle that?” Include the missing fact and the question, not a play-by-play of the meeting."}</p>
        <h2>{"If the same person keeps cutting you off"}</h2>
        <p>{"If you’re comfortable raising it privately, name what you noticed and make a specific request: "}<strong>{"“In the last two planning meetings, we moved on before I finished explaining the risk. Next time, could you give me a moment to finish, then jump in?”"}</strong>{" If you’d rather not raise it directly, ask the meeting lead to bring you back in when your point gets cut short."}</p>
        <h2>{"A one-minute practice"}</h2>
        <p>{"Before your next meeting, write down one point you don’t want the room to miss. Put it in this form: "}<strong>{"“Before we decide on ____, I want to flag ____.”"}</strong>{" Say it out loud once. If you lose your place, you’ll have one sentence ready instead of trying to remember your whole explanation."}</p>
        <p>{"If the conversation also includes feedback you don’t know how to act on, see "}<Link href="/resources/how-to-respond-to-vague-feedback-at-work" prefetch={false}>{"How to Respond to Vague Feedback at Work"}</Link>{"."}</p>
      </div>
    </article>
  </div></main>;
}
