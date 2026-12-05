import type { MetadataRoute } from "next";
import { SITE_CONFIG } from "~/seo";

/**
 * Standard Next.js Web App Manifest Route for /manifest.webmanifest
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "https://replyform.kenilpatel.in",
    name: "ReplyForm • Conversational Form Builder",
    short_name: "ReplyForm",
    description: SITE_CONFIG.description,
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "any",
    background_color: "#09090b",
    theme_color: SITE_CONFIG.themeColor,
    lang: "en",
    dir: "ltr",
    categories: ["business", "productivity", "utilities"],
    icons: [
      {
        src: "/logo/replyform-icon-light-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/logo/replyform-icon-light-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/logo/replyform-app-icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
