import { createFileRoute } from "@tanstack/react-router";
import { ContactPage } from "@/components/centre/public-site";
export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact the Centre — Psychology for Soul" },
      {
        name: "description",
        content:
          "Ask about appointments, matching assistance and psychological support through our demonstration inquiry form.",
      },
      { property: "og:title", content: "Contact the Centre — Psychology for Soul" },
      {
        property: "og:description",
        content:
          "Ask about appointments, matching assistance and psychological support through our demonstration inquiry form.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ContactPage,
});
