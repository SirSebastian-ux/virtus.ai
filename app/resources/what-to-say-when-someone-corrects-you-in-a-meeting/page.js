import Link from "next/link";
import Image from "next/image";
import styles from "../resource.module.css";

const path = "/resources/what-to-say-when-someone-corrects-you-in-a-meeting";
const title = "What to Say When Someone Corrects You in a Meeting | Virtus AI";
const description = "Learn how to respond to a public correction at work, check the facts, admit mistakes, and stay professional without becoming defensive.";
const cover = "/resources/corrected-in-meeting.webp";
const alt = "Two coworkers calmly review a project schedule during a meeting.";

export const metadata = {
  title, description,
  alternates: { canonical: path },
  openGraph: { type: "article", title, description, url: path, siteName: "Virtus AI", images: [{ url: cover, alt, width: 1672, height: 941 }] },
  twitter: { card: "summary_large_image", title, description, images: [cover] },
};

export default function CorrectedInMeetingArticle() {
  return <main className={styles.shell}><div className={styles.wrap}>
    <nav className={styles.nav} aria-label="Resources navigation"><Link href="/" prefetch={false}>Virtus AI</Link><Link href="/resources" prefetch={false}>Resources</Link></nav>
    <article>
      <header>
        <p className={styles.kicker}>Workplace conversations</p>
        <h1 className={styles.title}>{"What to Say When Someone Corrects You in a Meeting"}</h1>
        <Image unoptimized preload src={cover} alt={alt} width={1672} height={941} className={styles.cover} />
      </header>
      <div className={styles.body}>
<p>{"Imagine you are presenting a project update. You tell the team that the delivery is scheduled for Thursday. A colleague interrupts: “That's the old schedule. It's Friday now.”"}</p>
<p>{"You feel embarrassed. You want to explain why you had the wrong date, or perhaps you feel the urge to challenge the correction immediately."}</p>
<p>{"Before you respond, ask yourself: What does the team need to know right now? You may be uncomfortable, but the task is to get the information right, not to defend your image."}</p>
<h2>{"If the correction is accurate"}</h2>
<p>{"Acknowledge the mistake and say what you will do with the new information."}</p>
<blockquote><p>{"“Thanks for catching that. Friday is the correct date. I'll update the project notes after the meeting.”"}</p></blockquote>
<p>{"You do not need to explain every detail of how the mistake happened. But if it affected someone's work, take responsibility and make sure they receive the corrected information."}</p>
<h2>{"If you are not sure who is right"}</h2>
<p>{"You can acknowledge the correction without accepting a fact you have not verified."}</p>
<blockquote><p>{"“I was working from the earlier schedule. Let's check the latest version before anyone changes their plans.”"}</p></blockquote>
<p>{"If you cannot check immediately, give a realistic time for a follow-up. This is particularly important when others will act on the information you provide."}</p>
<p>{"For more practical wording, read "}<Link href="/resources/what-to-say-when-you-dont-know-the-answer-in-a-meeting" prefetch={false}>{"what to say when you don't know the answer in a meeting"}</Link>{"."}</p>
<h2>{"If the correction becomes personal"}</h2>
<p>{"A fact can be corrected respectfully. You can accept accurate information without accepting an insult."}</p>
<blockquote><p>{"“I appreciate the correction. Let's keep the discussion focused on the schedule.”"}</p></blockquote>
<p>{"If a colleague repeatedly makes personal remarks, address the pattern privately if appropriate, or use your workplace's reporting process. You do not have to settle that issue in front of the whole team."}</p>
<h2>{"Try this two-minute exercise"}</h2>
<p>{"Think of a time someone corrected you in front of others. Write down:"}</p>
<ol><li>{"What was the specific information that needed checking?"}</li><li>{"What did I assume the correction meant about me?"}</li><li>{"What could I say to resolve the issue while staying respectful?"}</li></ol>
<p>{"Now imagine that your colleague was right. Say your response aloud. Then imagine you need more evidence before you agree. Practice a second response."}</p>
<p>{"The goal is not to become someone who never makes mistakes. It is to become someone who can respond to a mistake without losing sight of the work or the relationship."}</p>
      </div>
    </article>
  </div></main>;
}
