import Image from "next/image";
import Link from "next/link";
import styles from "../resource.module.css";

const path = "/resources/what-to-say-when-youre-left-out-of-a-meeting-at-work";
const title = "What to Say When You're Left Out of a Meeting at Work | Virtus AI";
const description = "Learn how to ask for missing meeting decisions, clarify whether you need to attend, and address repeated exclusion without assuming motives.";
const cover = "/resources/left-out-of-a-meeting.png";
const alt = "A professional reviews a notebook outside a glass meeting room while colleagues talk inside.";

export const metadata = {
  title, description,
  alternates: { canonical: path },
  openGraph: { type: "article", title, description, url: path, siteName: "Virtus AI", images: [{ url: cover, alt, width: 1672, height: 941 }] },
  twitter: { card: "summary_large_image", title, description, images: [cover] },
};

export default function LeftOutOfMeetingArticle() {
  return <main className={styles.shell}><div className={styles.wrap}>
    <nav className={styles.nav} aria-label="Resources navigation"><Link href="/">Virtus AI</Link><Link href="/resources">Resources</Link></nav>
    <article>
      <header>
        <p className={styles.kicker}>Workplace conversations</p>
        <h1 className={styles.title}>What to Say When You&apos;re Left Out of a Meeting at Work</h1>
        <Image unoptimized preload src={cover} alt={alt} width={1672} height={941} className={styles.cover} />
      </header>
      <div className={styles.body}>
        <p>You learn that a meeting took place about a project you are responsible for. Nobody invited you. Your first thought might be, “They don&apos;t value my contribution.”</p>
        <p>That thought is understandable, but it isn&apos;t the same as knowing why you weren&apos;t included. Before you react, separate the meeting invitation from the information you need to do your work.</p>
        <h2>1. Check what actually happened</h2>
        <p>Suppose Elena is preparing a client proposal. She finds out that her colleagues met that morning and changed the delivery date. She wasn&apos;t invited, and she doesn&apos;t know what else was agreed.</p>
        <p>Instead of immediately challenging the omission, she can ask:</p>
        <blockquote><p>“Could you bring me up to date on the changes agreed this morning? I want to make sure the proposal reflects them.”</p></blockquote>
        <p>Now she can act on the facts rather than on her first interpretation.</p>
        <h2>2. Decide whether you need to attend or simply receive an update</h2>
        <p>Not every important discussion requires your presence. Sometimes a brief summary is enough. But if a decision depends on your expertise, explain why your participation would help.</p>
        <blockquote><p>“For future discussions about delivery dates, could I join that part of the meeting? I can flag any constraints before we make promises to the client.”</p></blockquote>
        <p>If you only need the outcome, ask for that instead:</p>
        <blockquote><p>“I don&apos;t need to attend the whole meeting, but could you send me the agreed dates and responsibilities afterward?”</p></blockquote>
        <h2>3. Address a pattern rather than guessing at motives</h2>
        <p>If you are repeatedly missing information you need, raise it privately with your manager. Give specific examples and describe the effect on the work.</p>
        <blockquote><p>“Two decisions this month reached me after I had already started the work, which meant I had to redo parts of the proposal. Could we agree when I should be included or updated?”</p></blockquote>
        <p>If an issue continues despite clear requests, seek appropriate support through your organization&apos;s usual channels.</p>
        <h2>Try this two-minute exercise</h2>
        <p>Think of a meeting you weren&apos;t included in. Write three short sentences:</p>
        <ul><li>What do I know happened?</li><li>What am I assuming about why it happened?</li><li>What specific information or participation would improve my work?</li></ul>
        <p>Now turn the third answer into a respectful request. Read it aloud once before sending it.</p>
        <p>Being included is not only about receiving an invitation. It is about having the information and opportunity you need to contribute effectively.</p>
        <p>For help discussing a different perspective with your manager, read <Link href="/resources/how-to-disagree-with-your-manager-respectfully">How to Disagree With Your Manager Respectfully</Link>.</p>
      </div>
    </article>
  </div></main>;
}
