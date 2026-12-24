import Script from "next/script";
import { googleTagsScript } from "@/lib/google-tags.mjs";

export default function GoogleTags() {
  return <Script id="google-tags" strategy="afterInteractive" dangerouslySetInnerHTML={{ __html: googleTagsScript }} />;
}
