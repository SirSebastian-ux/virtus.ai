import { createClient } from "@/lib/supabase-server";
import Link from "next/link";
import styles from "./conversations-guest.module.css";

export const dynamic = "force-dynamic";

const loginPath = (next, signup = false) =>
  `/login?${signup ? "mode=signup&" : ""}next=${encodeURIComponent(next)}`;

export default async function CompanionLayout({ children }) {
  const db = await createClient();
  const { data: { user }, error } = await db.auth.getUser();
  if (!error && user && !user.is_anonymous && user.email_confirmed_at) return children;

  return (
    <main className={styles.page}>
      <div className={styles.shell}>
        <header className={styles.header}>
          <Link href="/" className={styles.brand} aria-label="Return to Virtus AI">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/virtus-aurum-emblem.svg" alt="" width="40" height="40" />
            <span>Virtus AI</span>
          </Link>
          <Link href={loginPath("/companion")} className={styles.signIn}>Sign in</Link>
        </header>
        <p className={styles.kicker}>Virtus Conversations</p>
        <h1>Feel like talking?</h1>
        <p className={styles.intro}>Something on your mind, or just in the mood for a chat?</p>

        <section className={styles.card} aria-labelledby="conversations-ai">
          <p className={styles.label}>AI voice chat</p>
          <h2 id="conversations-ai">Try AI voice chat</h2>
          <p>Create a free account to explore the AI voice options.</p>
          <Link href={loginPath("/companion", true)} className={`${styles.button} ${styles.primary}`}>Get started</Link>
        </section>

        <section className={styles.card} aria-labelledby="conversations-people">
          <h2 id="conversations-people">Prefer to talk with a real person?</h2>
          <p>Find hosts by language and interests. A free account is required.</p>
          <Link href={loginPath("/companion?view=marketplace", true)} className={styles.button}>Browse hosts</Link>
        </section>

        <section className={styles.host} aria-labelledby="conversations-host">
          <h2 id="conversations-host">Become a conversation host</h2>
          <p>Apply to join our first group of hosts.</p>
          <Link href={loginPath("/companion?view=apply", true)} className={`${styles.button} ${styles.hostButton}`}>Apply to host conversations</Link>
          <p className={styles.note}>Payments are not enabled yet.</p>
        </section>
      </div>
    </main>
  );
}
