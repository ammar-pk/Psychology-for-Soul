import { createFileRoute } from "@tanstack/react-router";
import { HomePage } from "@/components/centre/public-site";
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Psychology for Soul — Thoughtful Online Psychological Support" },
      {
        name: "description",
        content:
          "A welcoming space for online psychological support. Based in Pakistan, connecting people with thoughtful care worldwide.",
      },
      { property: "og:title", content: "Psychology for Soul — A Space to Be Yourself" },
      {
        property: "og:description",
        content:
          "Explore compassionate online support, meet our demonstration psychologists, and find a comfortable first step.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HomePage,
});
