import Image from "next/image";
import Link from "next/link";
import styles from "../resource.module.css";

const path = "/resources/what-to-say-when-a-coworker-keeps-venting";
const title = "What to Say When a Coworker Keeps Venting | Virtus AI";
const description = "Learn to respond kindly to a coworker’s repeated venting, protect your time, and practice clear boundaries without dismissing their concerns.";
const cover = "/resources/coworker-keeps-venting.webp";
const alt = "Two coworkers talking beside an office window, one listening as the other explains a concern.";

export const metadata = {
  title, description,
  alternates: { canonical: path },
  openGraph: { type: "article", title, description, url: path, siteName: "Virtus AI", images: [{ url: cover, alt, width: 1672, height: 941 }] },
  twitter: { card: "summary_large_image", title, description, images: [cover] },
};

export default function CoworkerVentingArticle() {
  return <main className={styles.shell}><div className={styles.wrap}>
    <nav className={styles.nav} aria-label="Resources navigation"><Link href="/">Virtus AI</Link><Link href="/resources">Resources</Link></nav>
    <article>
      <header>
        <p className={styles.kicker}>Workplace conversations</p>
        <h1 className={styles.title}>What to Say When a Coworker Keeps Venting to You</h1>
        <Image unoptimized preload src={cover} alt={alt} width={1672} height={941} className={styles.cover} />
      </header>
      <div className={styles.body}>
        <p>You are trying to finish your work when a colleague stops by to talk about the same frustration they shared yesterday. You listen because you care about them. Twenty minutes later, you are behind on your own work, and nothing has changed for your colleague.</p>
        <p>You can acknowledge someone’s frustration without becoming responsible for solving everything they are experiencing.</p>
        <h2>Decide what you can offer</h2>
        <p>Suppose Maya has a report due at noon. Her colleague starts describing a difficult team meeting. Instead of pretending she has unlimited time or abruptly ending the conversation, Maya says:</p>
        <blockquote><p>“That sounds frustrating. I have five minutes before I need to get back to my report. Would you like me to listen, or help you think about what to do next?”</p></blockquote>
        <p>Maya has made her availability clear while allowing her colleague to decide what kind of support would help.</p>
        <h2>Acknowledge the experience without adopting the conclusion</h2>
        <p>If someone says, “Nobody here cares,” you don&apos;t have to agree with that interpretation in order to acknowledge how they feel.</p>
        <p>Try: “It sounds like you felt overlooked in that meeting. What happened that made you feel that way?”</p>
        <p>This keeps the conversation grounded in what occurred rather than turning it into a discussion about everyone else’s motives.</p>
        <h2>Set a boundary when the pattern repeats</h2>
        <p>If the conversation keeps returning to the same concern, be honest about the impact on you:</p>
        <blockquote><p>“I care about what you’re dealing with, but I can’t keep having this conversation during work. If you want to explore what could change, we can set aside a few minutes at lunch.”</p></blockquote>
        <p>Only offer that time if you actually have it. If the concern involves harassment, discrimination, or safety, do not dismiss it as complaining. Encourage the person to use an appropriate reporting or support channel.</p>
        <h2>A two-minute practice exercise</h2>
        <p>Before your next difficult conversation, complete these three sentences:</p>
        <ol><li>“I understand that you’re concerned about…”</li><li>“What I can offer right now is…”</li><li>“The next useful step could be…”</li></ol>
        <p>Read them aloud, making sure they sound like you. You do not need to deliver a perfect speech. You need to communicate your willingness and your limits honestly.</p>
        <p>Healthy support leaves room for both people’s needs. It does not require you to neglect your responsibilities to prove that you care.</p>
        <p>For another practical communication example, read <Link href="/resources/what-to-say-when-a-coworker-asks-you-to-take-on-extra-work">What to Say When a Coworker Asks You to Take On Extra Work</Link> or explore <Link href="/resources">Virtus AI Resources</Link>.</p>
      </div>
    </article>
  </div></main>;
}
