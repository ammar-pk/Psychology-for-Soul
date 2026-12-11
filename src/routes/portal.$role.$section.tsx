import { createFileRoute, isRedirect, redirect } from "@tanstack/react-router";

import { Portal } from "@/components/centre/portal";
import { getMyAccount } from "@/lib/account.functions";
import { roleNames, sectionAllowed } from "@/lib/centre-rules";

export const Route = createFileRoute("/portal/$role/$section")({
  head: () => {
    const title = "Your portal — Psychology for Soul";
    const description = "Private workspace for Psychology for Soul clients and staff.";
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
  beforeLoad: async ({ context, params }) => {
    if (!context.session) throw redirect({ to: "/login" });
    try {
      const account = await getMyAccount();
      // A portal opens only for the role the account really has; any other address goes home.
      if (account.role && (params.role !== account.role || !sectionAllowed(account.role, params.section))) {
        throw redirect({
          to: "/portal/$role/$section",
          params: { role: account.role, section: "overview" },
        });
      }
      return { account };
    } catch (error) {
      if (isRedirect(error)) throw error;
      console.error(error);
      throw redirect({ to: "/login" });
    }
  },
  component: PortalRoute,
});

function PortalRoute() {
  const { section } = Route.useParams();
  const { account } = Route.useRouteContext();
  if (!account.role) {
    return (
      <main className="container-wide py-24 max-w-xl">
        <h1 className="font-display text-3xl mb-4">Your account is still being set up.</h1>
        <p className="text-sm text-muted-foreground">
          Please sign out and sign in again. If this message stays, contact the centre.
        </p>
      </main>
    );
  }
  return <Portal account={{ ...account, role: account.role }} section={section} title={roleNames[account.role]} />;
}
