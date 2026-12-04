import { createFileRoute } from "@tanstack/react-router";
import { LoginPage } from "@/components/centre/public-site";
export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Explore Your Portal — Psychology for Soul" },
      {
        name: "description",
        content:
          "Explore the client, psychologist, management and operations demonstration portals. Secure sign-in is planned for a later milestone.",
      },
      { property: "og:title", content: "Explore Your Portal — Psychology for Soul" },
      {
        property: "og:description",
        content:
          "Explore the client, psychologist, management and operations demonstration portals. Secure sign-in is planned for a later milestone.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LoginPage,
});
