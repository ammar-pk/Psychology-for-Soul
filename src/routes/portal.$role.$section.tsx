import { createFileRoute } from "@tanstack/react-router";
import { Portal } from "@/components/centre/portal";
export const Route = createFileRoute("/portal/$role/$section")({
  head: ({ params }) => {
    const title = `${params.role.charAt(0).toUpperCase() + params.role.slice(1)} · ${params.section} — Psychology for Soul`;
    const description =
      "Fictional demonstration workspace for Psychology for Soul. Not a live clinical system.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "robots", content: "noindex, nofollow" },
      ],
    };
  },
  component: PortalRoute,
});
function PortalRoute() {
  const { role, section } = Route.useParams();
  return <Portal role={role} section={section} />;
}
