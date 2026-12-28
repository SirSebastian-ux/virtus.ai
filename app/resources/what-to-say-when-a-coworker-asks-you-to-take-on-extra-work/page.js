import Link from "next/link";
import Image from "next/image";
import styles from "../resource.module.css";

const path = "/resources/what-to-say-when-a-coworker-asks-you-to-take-on-extra-work";
const title = "What to Say When a Coworker Asks for Extra Work | Virtus AI";
const description = "Learn how to respond when a coworker asks for extra work, offer help within your limits, and protect existing commitments.";
const cover = "/resources/coworker-extra-work.webp";
const alt = "Two coworkers have a constructive conversation about workload at a desk.";

export const metadata = {
  title, description,
  alternates: { canonical: path },
  openGraph: { type: "article", title, description, url: path, siteName: "Virtus AI", images: [{ url: cover, alt, width: 1672, height: 941 }] },
  twitter: { card: "summary_large_image", title, description, images: [cover] },
};

export default function CoworkerExtraWorkArticle() {
  return <main className={styles.shell}><div className={styles.wrap}>
    <nav className={styles.nav} aria-label="Resources navigation"><Link href="/" prefetch={false}>Virtus AI</Link><Link href="/resources" prefetch={false}>Resources</Link></nav>
    <article>
      <header>
        <p className={styles.kicker}>Workplace conversations</p>
        <h1 className={styles.title}>{"What to Say When a Coworker Asks You to Take On Extra Work"}</h1>
        <Image unoptimized preload src={cover} alt={alt} width={1672} height={941} className={styles.cover} />
      </header>
      <div className={styles.body}>
<p>{"A colleague walks over to your desk and asks, “Could you finish these slides for me today?”"}</p>
<p>{"You want to help. But you already have a report due this afternoon. You feel pressure to agree, even though saying yes could mean missing your own deadline."}</p>
<p>{"Being a supportive teammate does not mean accepting every request. It means being honest about what you can deliver and helping where you realistically can."}</p>
<h2>{"Find out what is actually needed"}</h2>
<p>{"Before committing, ask:"}</p>
<blockquote><p>{"“How much of the presentation still needs work, and when does it need to be finished?”"}</p></blockquote>
<p>{"Your colleague might need ten minutes of feedback rather than someone to finish the entire presentation. Clarifying the task helps you make a real decision instead of reacting to the pressure."}</p>
<h2>{"Choose a response that matches your capacity"}</h2>
<p>{"If you genuinely have time, accept and confirm the deadline."}</p>
<blockquote><p>{"“I can take care of the final two slides by 3 p.m.”"}</p></blockquote>
<p>{"If you can help with part of the task, make the limit clear."}</p>
<blockquote><p>{"“I can't finish the whole presentation today. I can review the main slides for fifteen minutes after lunch, if that helps.”"}</p></blockquote>
<p>{"If you cannot help, say so without blaming your colleague."}</p>
<blockquote><p>{"“I need to complete the report I've already committed to this afternoon, so I won't be able to take this on today.”"}</p></blockquote>
<p>{"Avoid agreeing to more than you can realistically deliver just to make the conversation easier in the moment."}</p>
<h2>{"If the request is urgent"}</h2>
<p>{"An urgent team need may genuinely require a change in priorities. If the new task will affect another commitment, don't quietly decide that the other work can wait. Bring the trade-off to the person who can authorize it."}</p>
<blockquote><p>{"“This would mean moving my report to tomorrow. Let's check with our manager before I commit.”"}</p></blockquote>
<p>{"For a more detailed approach, read "}<Link href="/resources/how-to-ask-your-manager-which-task-comes-first" prefetch={false}>{"how to ask your manager which task comes first"}</Link>{"."}</p>
<h2>{"Try this 60-second practice"}</h2>
<p>{"Think of an extra request you have received recently. Write down three things:"}</p>
<ol><li>{"What was the person asking me to do?"}</li><li>{"What could I realistically offer without breaking another commitment?"}</li><li>{"What exact sentence would communicate my answer respectfully?"}</li></ol>
<p>{"Read your sentence aloud. Does it sound clear? Does it make a promise you can actually keep?"}</p>
<p>{"If you have already accepted more work than you can deliver, see "}<Link href="/resources/how-to-ask-for-help-at-work-before-a-deadline-slips" prefetch={false}>{"how to ask for help before a deadline slips"}</Link>{"."}</p>
<p>{"A useful response protects both the relationship and the work. You can care about your colleague without taking responsibility for every task."}</p>
      </div>
    </article>
  </div></main>;
}
