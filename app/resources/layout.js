import { INDEXABLE_ROBOTS } from "@/lib/site-metadata.mjs";

// Applies to the resources page and every article under it.
export const metadata = { robots: INDEXABLE_ROBOTS };

export default function ResourcesLayout({ children }) {
  return children;
}
