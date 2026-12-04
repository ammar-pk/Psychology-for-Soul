import { createFileRoute } from "@tanstack/react-router";
import { ServicesPage } from "@/components/centre/public-site";
export const Route = createFileRoute("/services")({
  head: () => ({
    meta: [
      { title: "Our Services — Psychology for Soul" },
      {
        name: "description",
        content:
          "Explore individual therapy, relationship support, emotional wellbeing and personal growth.",
      },
      { property: "og:title", content: "Our Services — Psychology for Soul" },
      {
        property: "og:description",
        content:
          "Explore individual therapy, relationship support, emotional wellbeing and personal growth.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ServicesPage,
});
