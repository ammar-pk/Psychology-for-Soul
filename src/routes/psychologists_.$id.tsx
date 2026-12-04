import { createFileRoute } from "@tanstack/react-router";
import { PsychologistsPage } from "@/components/centre/public-site";
import { therapists } from "@/lib/demo-data";
export const Route = createFileRoute("/psychologists_/$id")({
  head: ({ params }) => {
    const name = therapists.find((t) => t.id === params.id)?.name ?? "Demonstration profile";
    const description = `Explore ${name}'s fictional demonstration profile, approach and online appointment details.`;
    return {
      meta: [
        { title: `${name} — Psychology for Soul` },
        { name: "description", content: description },
        { property: "og:title", content: `${name} — Psychology for Soul` },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: ProfileRoute,
});
function ProfileRoute() {
  const { id } = Route.useParams();
  return <PsychologistsPage profile={id} />;
}
