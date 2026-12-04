import { createFileRoute } from "@tanstack/react-router";
import { AboutPage } from "@/components/centre/public-site";
export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About the Centre — Psychology for Soul" },
      {
        name: "description",
        content:
          "Meet Psychology for Soul, a welcoming Pakistan-based centre for thoughtful online psychological support.",
      },
      { property: "og:title", content: "About the Centre — Psychology for Soul" },
      {
        property: "og:description",
        content:
          "Meet Psychology for Soul, a welcoming Pakistan-based centre for thoughtful online psychological support.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AboutPage,
});
