import { createFileRoute } from "@tanstack/react-router";
import { LoginPage } from "@/components/centre/public-site";
export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Explore Your Portal — Psychology for Soul" },
      {
        name: "description",
        content:
          "Secure sign-in and account registration for Psychology for Soul clients and staff.",
      },
      { property: "og:title", content: "Explore Your Portal — Psychology for Soul" },
      {
        property: "og:description",
        content:
          "Secure sign-in and account registration for Psychology for Soul clients and staff.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LoginPage,
});
