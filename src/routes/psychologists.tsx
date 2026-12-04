import { createFileRoute } from "@tanstack/react-router";
import { PsychologistsPage } from "@/components/centre/public-site";
export const Route = createFileRoute("/psychologists")({
  head: () => ({
    meta: [
      { title: "Our Psychologists — Psychology for Soul" },
      {
        name: "description",
        content:
          "Browse fictional demonstration psychologist profiles and explore areas of support.",
      },
      { property: "og:title", content: "Our Psychologists — Psychology for Soul" },
      {
        property: "og:description",
        content:
          "Browse fictional demonstration psychologist profiles and explore areas of support.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PsychologistsPage,
});
