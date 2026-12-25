export const SITE_OPEN_GRAPH = {
  type: "website",
  siteName: "Virtus AI",
  title: "Virtus AI | Life Coach | Trainer | Mentor",
  description: "Your AI life coach, trainer and mentor. Personal growth begins with awareness.",
  images: [{ url: "/og/virtus-ai-official-20261105.png", width: 1200, height: 630, alt: "Virtus AI - Life Coach, Trainer, Mentor" }],
};

export const INDEXABLE_ROBOTS = "index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1";
export const NOINDEX_ROBOTS = "noindex, follow";

// Canonical and og:url both point at the page itself.
export function ownUrlMetadata(path) {
  return {
    alternates: { canonical: path },
    openGraph: { ...SITE_OPEN_GRAPH, url: path },
  };
}
