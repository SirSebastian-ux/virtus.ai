import Link from "next/link";
import Image from "next/image";
import styles from "../resource.module.css";

const path = "/resources/how-to-respond-to-we-need-to-talk";
const title = "How to Respond to “We Need to Talk” | Virtus AI";
const description = "Not sure how to reply to “We need to talk”? Get three sample responses and a simple exercise to check your first thought before you reply.";
const cover = "/resources/we-need-to-talk.webp";
const alt = "A hand pauses above a phone displaying the message “We need to talk.”";
export const metadata = {
  title, description,
  alternates: { canonical: path },
  openGraph: { type: "article", title, description, url: path, siteName: "Virtus AI", images: [{ url: cover, alt }] },
  twitter: { card: "summary_large_image", title, description, images: [cover] },
};

export default function FirstThoughtArticle() {
  return <main className={styles.shell}><div className={styles.wrap}>
    <nav className={styles.nav} aria-label="Resources navigation"><Link href="/" prefetch={false}>Virtus AI</Link><Link href="/resources" prefetch={false}>Resources</Link></nav>
    <article>
      <header>
        <p className={styles.kicker}>Conversation practice</p>
        <h1 className={styles.title}>How to Respond to “We Need to Talk” Without Overthinking It</h1>
        <Image unoptimized preload src={cover} alt={alt} width={1500} height={844} className={styles.cover} />
      </header>
      <div className={styles.body}>
        <p>Your boss texts, “We need to talk.” Before you even open the message, you’re replaying yesterday’s meeting and wondering what you did wrong. But the message doesn’t say what the conversation is about. Your mind has filled in the rest.</p>
        <p>If you’re not sure what to say, start here: <strong>“Sure. Is there anything you’d like me to prepare?”</strong> It’s calm, it asks for context, and it gives you something useful to do instead of guessing.</p>
        <h2>Three replies you can use</h2>
        <ul>
          <li><strong>At work:</strong> “Of course. What time works for you? Is there anything you’d like me to prepare?”</li>
          <li><strong>With a partner or friend:</strong> “I can talk tonight. Can you tell me what’s on your mind so I have a little context?”</li>
          <li><strong>When you can’t talk right now:</strong> “I’m tied up until 4, but I can call after that. Does that work for you?”</li>
        </ul>
        <p>If they’d rather explain in person, you can simply agree on a time. You don’t have to solve a conversation you haven’t had yet.</p>
        <h2>Notice, check, choose</h2>
        <p><strong>Notice your first thought.</strong> Maybe it’s “I’m in trouble” or “They’re upset with me.” Put it into words before you act on it.</p>
        <p><strong>Check what you actually know.</strong> “They asked to talk” is a fact. “They’re unhappy with my work” is an interpretation. There might be a real issue to discuss, but you don’t know what it is yet.</p>
        <p><strong>Choose a reply that helps you find out.</strong> Compare “What did I do wrong?” with “Is there anything you’d like me to prepare?” The first assumes there’s a problem. The second leaves room to hear what the other person actually means.</p>
        <section className={styles.cta}>
          <h2>Try it with your own situation</h2>
          <p>Think of a message that made you jump to a conclusion. Write down what the person said, what you assumed, and one question you could ask instead. If you have a conversation coming up, use that question to rehearse your opening.</p>
          <p><Link href="/" prefetch={false}>Try The First Thought exercise in Virtus AI</Link>. Start with the “We need to talk” scenario, then choose “Try it with my situation” to practice your own response.</p>
        </section>
      </div>
    </article>
  </div></main>;
}
