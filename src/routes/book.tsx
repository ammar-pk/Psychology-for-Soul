import { createFileRoute } from "@tanstack/react-router";
import { BookingPage } from "@/components/centre/public-site";
export const Route = createFileRoute("/book")({
  head: () => ({
    meta: [
      { title: "Book an Appointment — Psychology for Soul" },
      {
        name: "description",
        content: "Preview an online appointment request with your preferred currency and timezone.",
      },
      { property: "og:title", content: "Book an Appointment — Psychology for Soul" },
      {
        property: "og:description",
        content: "Preview an online appointment request with your preferred currency and timezone.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: BookingPage,
});
