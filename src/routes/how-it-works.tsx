import { createFileRoute } from "@tanstack/react-router";
import { HowItWorksPage } from "@/components/centre/public-site";
export const Route = createFileRoute("/how-it-works")({
  head: () => ({
    meta: [
      { title: "How It Works — Psychology for Soul" },
      {
        name: "description",
        content:
          "Find a psychologist, request an appointment, and preview the bank-transfer verification process.",
      },
      { property: "og:title", content: "How It Works — Psychology for Soul" },
      {
        property: "og:description",
        content:
          "Find a psychologist, request an appointment, and preview the bank-transfer verification process.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HowItWorksPage,
});
