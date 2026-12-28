import Link from "next/link";
import Image from "next/image";
import styles from "../resource.module.css";

const path = "/resources/what-to-say-when-a-coworker-makes-a-joke-at-your-expense";
const title = "What to Say When a Coworker Jokes at Your Expense | Virtus AI";
const description = "Try practical responses for a joke at your expense at work, including what to say in a meeting, privately, or when someone says they were only joking.";
const cover = "/resources/coworker-joke-at-your-expense.webp";
const alt = "Two coworkers talk across a meeting table with a notebook between them.";

export const metadata = {
  title, description,
  alternates: { canonical: path },
  openGraph: { type: "article", title, description, url: path, siteName: "Virtus AI", images: [{ url: cover, alt, width: 1672, height: 941 }] },
  twitter: { card: "summary_large_image", title, description, images: [cover] },
};

export default function CoworkerJokeArticle() {
  return <main className={styles.shell}><div className={styles.wrap}>
    <nav className={styles.nav} aria-label="Resources navigation"><Link href="/" prefetch={false}>Virtus AI</Link><Link href="/resources" prefetch={false}>Resources</Link></nav>
    <article>
      <header>
        <p className={styles.kicker}>Workplace conversations</p>
        <h1 className={styles.title}>{"What to Say When a Coworker Makes a Joke at Your Expense"}</h1>
        <Image unoptimized preload src={cover} alt={alt} width={1672} height={941} className={styles.cover} />
      </header>
      <div className={styles.body}>
<p>{"You’re halfway through a project update when a coworker says, “Here comes the long version.” A few people laugh. You laugh too, then rush through the one detail you needed the team to hear."}</p>
<p>{"You don’t have to decide whether your coworker meant to embarrass you. First decide what you want to happen next: finish your point, ask them to stop, or get support if speaking directly doesn’t feel safe."}</p>
<h2>{"If you want to respond in the room"}</h2>
<p>{"In that fictional meeting, Priya could return to the work without debating the comment:"}</p>
<blockquote><p>{"“I’ll keep it brief. The supplier date changed, and that affects when we can start.”"}</p></blockquote>
<p>{"If she wants to address the remark in the moment, she can say:"}</p>
<blockquote><p>{"“Please don’t make me the punch line. Here’s the part the team needs to know.”"}</p></blockquote>
<p>{"Either response lets Priya finish. If she’s too caught off guard to speak then, she can bring it up later. Laughing along in the moment doesn’t mean she has to be fine with it."}</p>
<h2>{"If you’d rather talk privately"}</h2>
<p>{"Name the comment and say what you’d prefer. Give the coworker a way to raise a real concern directly:"}</p>
<blockquote><p>{"“When you said ‘here comes the long version’ in the meeting, I felt put on the spot. If my updates are running long, tell me what you’d like me to shorten. Please don’t make jokes about me in front of the team.”"}</p></blockquote>
<p>{"If they say, “I was only joking,” you can answer once without debating what they meant:"}</p>
<blockquote><p>{"“I hear you. I’m still asking you not to do it again.”"}</p></blockquote>
<h2>{"If it keeps happening or you don’t feel safe raising it"}</h2>
<p>{"Write down the words you remember, the date, and who was there. If it’s a pattern, the remark is sexual or discriminatory, or the person has power over your work and you’re worried about their response, consider speaking with a trusted manager or using your workplace’s reporting process. You don’t owe anyone a private confrontation first."}</p>
<h2>{"Try this in one minute"}</h2>
<p>{"Say two lines aloud: "}<strong>{"“Please don’t joke about ___”"}</strong>{" and "}<strong>{"“What the team needs to know is ___.”"}</strong>{" The first sets a boundary. The second lets you finish the work conversation. Decide whether you’d use both in the room or save the first for later."}</p>
<p>{"If the remark cut you off mid-sentence, here’s "}<Link href="/resources/what-to-say-when-youre-interrupted-in-a-meeting" prefetch={false}>{"what to say when you’re interrupted in a meeting"}</Link>{"."}</p>
      </div>
    </article>
  </div></main>;
}
