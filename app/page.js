import { createClient } from "@/lib/supabase-server";
import { isAdminUser } from "@/lib/admin-auth";
import { Suspense } from "react";
import HomeClient from "./HomeClient";
import { INDEXABLE_ROBOTS, SITE_OPEN_GRAPH } from "@/lib/site-metadata.mjs";

export const metadata = { openGraph: SITE_OPEN_GRAPH, robots: INDEXABLE_ROBOTS };

// Next.js metadata drops the trailing slash from the root URL, so the homepage
// canonical and og:url are written as tags. React moves them into <head>.
const HOME_URL = "https://virtusaiworld.com/";

export default async function Page() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  return (
    <>
      <link rel="canonical" href={HOME_URL} />
      <meta property="og:url" content={HOME_URL} />
      <Suspense fallback={null}>
        <HomeClient isAdmin={isAdminUser(user)} initiallyAuthenticated={Boolean(user)} />
      </Suspense>
    </>
  );
}