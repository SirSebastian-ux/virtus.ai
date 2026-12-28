import Link from "next/link";
import Image from "next/image";
import styles from "../resource.module.css";

const path = "/resources/what-to-say-when-you-change-your-mind-at-work";
const title = "What to Say When You Change Your Mind at Work | Virtus AI";
const description = "Use these scripts to explain a changed recommendation at work, own a mistake, and tell your team what to do next.";
const cover = "/resources/change-your-mind-at-work.webp";
const alt = "A woman listens to a colleague across a small meeting table, with an open notebook in front of her.";

export const metadata = {
  title, description,
  alternates: { canonical: path },
  openGraph: { type: "article", title, description, url: path, siteName: "Virtus AI", images: [{ url: cover, alt, width: 1672, height: 941 }] },
  twitter: { card: "summary_large_image", title, description, images: [cover] },
};

export default function ChangeYourMindArticle() {
  return <main className={styles.shell}><div className={styles.wrap}>
    <nav className={styles.nav} aria-label="Resources navigation"><Link href="/" prefetch={false}>Virtus AI</Link><Link href="/resources" prefetch={false}>Resources</Link></nav>
    <article>
      <header>
        <p className={styles.kicker}>Workplace conversations</p>
        <h1 className={styles.title}>{"What to Say at Work When You Change Your Mind"}</h1>
        <Image unoptimized preload src={cover} alt={alt} width={1672} height={941} className={styles.cover} />
      </header>
      <div className={styles.body}>
<p>{"You recommended one plan in yesterday’s meeting. Today, a new fact makes another plan better. The temptation is to quietly update the document and hope nobody asks. But anyone who already started work needs to know what changed, what still stands, and what to do now."}</p>
<h2>{"Name what changed before you announce the new plan"}</h2>
<p>{"Imagine you suggested a Friday pilot because you thought the vendor’s approval would arrive on Thursday. The vendor now says Monday. Instead of saying, “We’ve decided to push the pilot,” try:"}</p>
<blockquote><p>{"“Yesterday I recommended Friday because I expected approval by Thursday. The vendor has now confirmed Monday, so I recommend moving the pilot to Tuesday. We can still finish the training materials on Friday.”"}</p></blockquote>
<p>{"That gives people a reason they can check and tells them which work to keep doing."}</p>
<h2>{"If you missed something, say that plainly"}</h2>
<p>{"Not every change comes from new information. Sometimes you had the information and overlooked it. Don't call it a change in circumstances if it was a mistake. Try:"}</p>
<blockquote><p>{"“I missed the approval step when I gave you the timeline. That was my mistake. Please pause the launch email; I’ll confirm the revised date by 3 p.m.”"}</p></blockquote>
<p>{"An apology helps when your change creates extra work. It doesn’t need to take the place of a clear next step."}</p>
<h2>{"Separate a recommendation from a decision"}</h2>
<p>{"If someone else owns the decision, say “I recommend Tuesday,” not “We’re moving to Tuesday.” If the decision is yours, make it clear: “We’re moving to Tuesday. Please use that date in the tracker.” Share the update where the original plan was agreed, and let anyone already acting on it know directly."}</p>
<h2>{"A two-minute practice"}</h2>
<p>{"Take a real decision you might revisit. Write three short lines:"}</p>
<ol><li><strong>{"What I said before:"}</strong>{" “I recommended ___ because ___.”"}</li><li><strong>{"What I see now:"}</strong>{" “I learned ___” or “I overlooked ___.”"}</li><li><strong>{"What changes next:"}</strong>{" “Please ___ by ___; ___ stays the same.”"}</li></ol>
<p>{"Read it aloud. Would a teammate know whether to keep going, pause, or do something differently? If not, revise the third line before you send it."}</p>
<p>{"If your revised plan comes from a request you didn’t fully understand, see "}<Link href="/resources/what-to-say-when-instructions-at-work-are-unclear" prefetch={false}>{"What to Say When Instructions at Work Are Unclear"}</Link>{"."}</p>
      </div>
    </article>
  </div></main>;
}
