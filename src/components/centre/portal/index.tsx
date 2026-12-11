import { Link, useRouter } from "@tanstack/react-router";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { lovable } from "@/integrations/lovable-client";
import type { Account } from "@/lib/account.functions";
import { portalMenus, type Role } from "@/lib/centre-rules";
import { Brand } from "../public-site";

type SignedInAccount = Account & { role: Role };

export function Portal({
  account,
  section,
  title,
}: {
  account: SignedInAccount;
  section: string;
  title: string;
}) {
  const router = useRouter();
  const menu = portalMenus[account.role];
  const heading = menu.find(([key]) => key === section)?.[1] ?? "Overview";
  return (
    <div className="fade-in">
      <aside className="portal-sidebar sidebar-open">
        <div className="px-5 pt-8 pb-7">
          <Brand />
        </div>
        <nav className="px-4 space-y-1 flex-1 overflow-auto">
          {menu.map(([key, label]) => (
            <Link
              className="sidebar-link"
              key={key}
              to="/portal/$role/$section"
              params={{ role: account.role, section: key }}
            >
              {label}
            </Link>
          ))}
        </nav>
        <div className="p-4 border-t border-border space-y-2">
          <p className="text-xs font-medium truncate">{account.name ?? account.email ?? "Signed in"}</p>
          <p className="text-[10px] text-muted-foreground">{title} portal</p>
          <Button
            size="sm"
            variant="outline"
            className="w-full"
            onClick={() => {
              const { error } = lovable.auth.openAccount({ locale: "en" });
              if (error) toast.error(error.message);
            }}
          >
            Manage account
          </Button>
          <Button
            size="sm"
            className="w-full"
            onClick={async () => {
              const { error } = await lovable.auth.signOut({ callbackURL: "/" });
              if (error) toast.error(error.message);
              else await router.invalidate();
            }}
          >
            Sign out
          </Button>
        </div>
      </aside>
      <div className="portal-main">
        <main className="px-5 lg:px-8 py-7 max-w-[1600px] mx-auto">
          <p className="eyebrow text-[9px] mb-2">Psychology for Soul · {title} workspace</p>
          <h1 className="font-display text-3xl mb-6">{heading}</h1>
          <section className="panel p-8">
            <h2 className="font-medium text-sm mb-2">This page is not built yet.</h2>
            <p className="text-xs text-muted-foreground leading-6">
              Sign-in, roles and the saved records behind this portal are in place. The screens for
              this section are still to be added.
            </p>
          </section>
        </main>
      </div>
    </div>
  );
}
