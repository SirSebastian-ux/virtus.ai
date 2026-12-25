import { NOINDEX_ROBOTS, ownUrlMetadata } from "@/lib/site-metadata.mjs";

export const metadata = { ...ownUrlMetadata("/login"), robots: NOINDEX_ROBOTS };

export default function LoginLayout({ children }) {
  return children;
}
