import Link from "next/link";
import Image from "next/image";
import styles from "../resource.module.css";

const path = "/resources/what-to-say-when-someone-takes-credit-for-your-work";
const title = "What to Say When Someone Takes Credit for Your Work | Virtus AI";
const description = "Practical phrases to clarify your contribution at work, correct the record after a meeting, and respond if it happens again.";
const cover = "/resources/work-contribution.webp";
const alt = "A woman gestures toward a printed chart as a colleague listens at a meeting table.";

export const metadata = {
  title, description,
  alternates: { canonical: path },
  openGraph: { type: "article", title, description, url: path, siteName: "Virtus AI", images: [{ url: cover, alt, width: 1536, height: 1024 }] },
  twitter: { card: "summary_large_image", title, description, images: [cover] },
};

export default function WorkContributionArticle() {
  return <main className={styles.shell}><div className={styles.wrap}>
    <nav className={styles.nav} aria-label="Resources navigation"><Link href="/" prefetch={false}>Virtus AI</Link><Link href="/resources" prefetch={false}>Resources</Link></nav>
    <article>
      <header>
        <p className={styles.kicker}>Workplace conversations</p>
        <h1 className={styles.title}>{"What to Say When Someone Takes Credit for Your Work"}</h1>
        <Image unoptimized preload src={cover} alt={alt} width={1536} height={1024} className={styles.cover} />
      </header>
      <div className={styles.body}>
<p>{"You built the tracker. Your colleague presented it. Then a manager thanked them for “putting it together,” and the meeting moved on. You don’t know whether your colleague intended to take credit. You do know the room walked away with the wrong impression."}</p>
<p>{"You can correct that without making an accusation. Say what you did, name what others contributed, and ask for the correction where it matters."}</p>
<h2>{"If you can clarify in the room"}</h2>
<p>{"In this fictional example, Maya built the first version of a tracker and Jordan tested it before presenting it to the team. When the manager thanks Jordan for building it, Maya says:"}</p>
<blockquote><p>{"“Thanks for walking everyone through it, Jordan. I built the first version, and your testing helped us catch the missing steps. I can explain how I set up the alerts if that’s useful.”"}</p></blockquote>
<p>{"Maya gives Jordan real credit and makes her own work visible. She doesn’t have to prove what he meant."}</p>
<h2>{"If the meeting has already ended"}</h2>
<p>{"Start privately if that feels appropriate, but ask for a correction that reaches the people who heard the original version:"}</p>
<blockquote><p>{"“In today’s meeting, it sounded like you built the tracker. I built the first version, and you tested and presented it. Could we put both contributions in the project recap?”"}</p></blockquote>
<p>{"An apology can repair the conversation. An accurate recap can repair the record. If Jordan agrees but no recap goes out, Maya can send a normal project update, naming both roles rather than rehashing the dispute."}</p>
<h2>{"If it happens again"}</h2>
<p>{"Keep a short record of what was shared, who was there, and what shows your contribution, such as a dated draft or project ticket. If the pattern continues or affects a performance review, ask your manager or another appropriate person for a specific fix:"}</p>
<blockquote><p>{"“My role was missing from the last two project updates. Could we list who led each part in the next recap and include my work on the tracker in my review?”"}</p></blockquote>
<p>{"If the person involved is your manager and you aren’t comfortable raising it directly, you can ask a trusted manager or HR contact how contributions are recorded before deciding what to do next."}</p>
<h2>{"Try it in two minutes"}</h2>
<p>{"Write three lines: "}<strong>{"What did I do? What did they do? Where does the correction need to appear?"}</strong>{" Turn the first two into one sentence and the third into one request. If you need to get a word in first, practice "}<Link href="/resources/what-to-say-when-youre-interrupted-in-a-meeting" prefetch={false}>{"how to respond when you’re interrupted in a meeting"}</Link>{"."}</p>
</div>
    </article>
  </div></main>;
}
