import Link from "next/link";
import Image from "next/image";
import styles from "../resource.module.css";

const path = "/resources/how-to-ask-your-manager-which-task-comes-first";
const title = "How to Ask Your Manager Which Task Comes First | Virtus AI";
const description = "When work deadlines overlap, use a simple script to explain the trade-off, recommend a priority, and ask your manager for a clear decision.";
const cover = "/resources/conflicting-priorities.webp";
const alt = "A professional pauses at her desk before replying on her laptop, with an open notebook in front of her.";

export const metadata = {
  title, description,
  alternates: { canonical: path },
  openGraph: { type: "article", title, description, url: path, siteName: "Virtus AI", images: [{ url: cover, alt, width: 1500, height: 844 }] },
  twitter: { card: "summary_large_image", title, description, images: [cover] },
};

export default function ManagerPriorityArticle() {
  return <main className={styles.shell}><div className={styles.wrap}>
    <nav className={styles.nav} aria-label="Resources navigation"><Link href="/" prefetch={false}>Virtus AI</Link><Link href="/resources" prefetch={false}>Resources</Link></nav>
    <article>
      <header>
        <p className={styles.kicker}>Conversation practice</p>
        <h1 className={styles.title}>{"How to Ask Your Manager Which Task Comes First"}</h1>
        <Image unoptimized preload src={cover} alt={alt} width={1500} height={844} className={styles.cover} />
      </header>
      <div className={styles.body}>
        <p>{"You’re finishing a report due at 3 p.m. when your manager asks for a client update “as soon as possible.” Your first thought might be, "}<em>{"I have to get both done somehow."}</em>{" But before you agree to both, check what the new request actually changes."}</p>
        <p>{"You can ask for a clear decision without sounding like you’re refusing the work. The key is to show your manager the trade-off they may not see."}</p>
        <h2>{"1. Check whether the deadlines really conflict"}</h2>
        <p>{"“As soon as possible” could mean before the next client call, by the end of the day, or simply that the update matters. Ask what the new task is needed for and by when. You may find that the two requests fit after all."}</p>
        <p>{"If they don’t, be specific: “I can finish the report by 3 p.m. or get the client update ready before their 2 p.m. call. If I do the update first, the report will be ready at 4:30.”"}</p>
        <h2>{"2. Recommend a priority, then ask for the decision"}</h2>
        <p>{"If you know that someone is waiting on one task, say so. It gives your manager a reason to choose instead of handing the decision back to you."}</p>
        <blockquote style={{borderLeft:"2px solid #f3cd87",paddingLeft:16,margin:"0 0 1em"}}><p>{"“I recommend sending the client update first because they need it for their 2 p.m. call. That moves the report to 4:30. Is that the right order, or should I keep the report deadline?”"}</p></blockquote>
        <p>{"If your manager says both deadlines stand, ask what can change: the scope, who helps, or what else can wait. A short client summary may meet the real need without requiring a full update."}</p>
        <h2>{"3. Confirm what changed"}</h2>
        <p>{"Once you have an answer, repeat the decision in one line: “Client update before 2 p.m., report by 4:30. I’ll let the operations team know about the new report time.” That last detail matters if someone else was planning their work around the original deadline."}</p>
        <h2>{"Try it before your next conversation"}</h2>
        <p>{"Use two real tasks, or rehearse with the fictional example above. Write three lines:"}</p>
        <ul><li><strong>{"What’s already due?"}</strong></li><li><strong>{"What changes if the new task comes first?"}</strong></li><li><strong>{"What order do I recommend, and why?"}</strong></li></ul>
        <p>{"Then say your reply out loud. If it sounds like an apology, lead with the decision instead: “I can do the update first. Here’s what that changes.”"}</p>
        <p>{"To rehearse, paste this into "}<Link href="/" prefetch={false}>Virtus AI</Link>{":"}</p>
        <blockquote style={{borderLeft:"2px solid #f3cd87",paddingLeft:16,margin:"0 0 1em"}}><p>{"Play my manager. I have two deadlines that overlap. Ask me what’s due, who is waiting, and what I recommend. Then help me practice a short reply that explains the trade-off and asks for a decision."}</p></blockquote>
        <p>{"Use fictional names or leave out confidential project details. The goal is a sentence you’d actually say, not a perfect script."}</p>
      </div>
    </article>
  </div></main>;
}
