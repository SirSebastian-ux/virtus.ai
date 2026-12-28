import Link from "next/link";
import Image from "next/image";
import styles from "../resource.module.css";

const path = "/resources/what-to-say-after-you-speak-sharply-to-a-coworker";
const title = "What to Say After You Speak Sharply to a Coworker | Virtus AI";
const description = "Learn how to apologize after speaking sharply at work, reopen a difficult conversation, and practice a more respectful response next time.";
const cover = "/resources/speak-sharply-to-a-coworker.webp";
const alt = "Two coworkers have a calm private conversation after a meeting.";

export const metadata = {
  title, description,
  alternates: { canonical: path },
  openGraph: { type: "article", title, description, url: path, siteName: "Virtus AI", images: [{ url: cover, alt, width: 1672, height: 941 }] },
  twitter: { card: "summary_large_image", title, description, images: [cover] },
};

export default function SpeakSharplyToCoworkerArticle() {
  return <main className={styles.shell}><div className={styles.wrap}>
    <nav className={styles.nav} aria-label="Resources navigation"><Link href="/" prefetch={false}>Virtus AI</Link><Link href="/resources" prefetch={false}>Resources</Link></nav>
    <article>
      <header>
        <p className={styles.kicker}>Workplace conversations</p>
        <h1 className={styles.title}>{"What to Say After You Speak Sharply to a Coworker"}</h1>
        <Image unoptimized preload src={cover} alt={alt} width={1672} height={941} className={styles.cover} />
      </header>
      <div className={styles.body}>
<p>{"Imagine that you're working against a deadline. Your coworker Sam asks a question, and you reply in front of the team, “We've already discussed this. Why are you asking again?”"}</p>
<p>{"Later, you realize that your response was unnecessarily sharp. Sam wasn't given much room to speak, and the original issue still needs a decision."}</p>
<p>{"You can take responsibility for the way you communicated without pretending every disagreement has been resolved."}</p>
<h2>{"Acknowledge what happened"}</h2>
<p>{"Start with the action you regret, not your explanation for it. If possible, speak privately when you have both had a chance to settle."}</p>
<blockquote><p>{"“Sam, I spoke sharply when you asked your question earlier. That wasn't fair, and I'm sorry.”"}</p></blockquote>
<p>{"You don't need to ask Sam to reassure you or immediately accept your apology. Give them a chance to respond, and listen if they want to explain how it affected them."}</p>
<h2>{"Restore the conversation"}</h2>
<p>{"The apology matters, but so does what happens next. In the example, Sam still had a question the team needed to hear."}</p>
<blockquote><p>{"“I'd like to come back to your question. I didn't give you a fair chance to explain it earlier. Can we talk it through?”"}</p></blockquote>
<p>{"If other people heard your comment and you gave them an unfair impression of Sam, correct that impression with the relevant people. Agree with Sam on how to do this if it involves sharing anything private."}</p>
<h2>{"Change the next interaction"}</h2>
<p>{"Notice what happened just before you reacted. Were you rushing? Did you assume Sam wasn't listening? Was your frustration with something else affecting how you spoke?"}</p>
<p>{"Choose one action you can practice instead of making a broad promise to be more patient."}</p>
<blockquote><p>{"“Next time I feel rushed, I'll ask for a minute to finish what I'm doing rather than responding impatiently.”"}</p></blockquote>
<p>{"If a message is what triggered your reaction, try "}<Link href="/resources/what-to-say-when-you-receive-a-frustrating-work-email" prefetch={false}>{"what to say when you receive a frustrating work email"}</Link>{" before responding."}</p>
<h2>{"Try this two-minute practice"}</h2>
<p>{"Think of a recent moment when your tone was sharper than you intended. Complete these three sentences:"}</p>
<ol><li>{"What I actually said or did was ___ ."}</li><li>{"The conversation would have been better if I had ___ ."}</li><li>{"Next time I notice ___ , I will ___ ."}</li></ol>
<p>{"Read the third sentence aloud. Make sure it describes something you can actually do."}</p>
<p>{"An apology can reopen a conversation. Following through with a different response is what gives your coworker a reason to believe the change is genuine."}</p>
      </div>
    </article>
  </div></main>;
}
