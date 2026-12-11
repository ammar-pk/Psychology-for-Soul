import { createServerFn } from "@tanstack/react-start";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Role } from "@/lib/centre-rules";

export type Account = {
  userId: string;
  role: Role | null;
  psychologistId: string | null;
  email: string | null;
  name: string | null;
};

export const getMyAccount = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<Account> => {
    const { getRequest, setResponseHeader } = await import("@tanstack/react-start/server");
    const { lovable } = await import("@/integrations/lovable.server");
    setResponseHeader("Cache-Control", "private, no-store");
    const session = await lovable.auth.getClientSession({ request: getRequest() });
    const user = session?.user.id === context.userId ? session.user : null;

    const readRole = async () => {
      const { data, error } = await context.supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", context.userId)
        .maybeSingle();
      if (error) throw new Error(error.message);
      return data?.role ?? null;
    };

    let role = await readRole();
    if (!role && user) {
      // Sessions that predate the sign-in hook have no role yet: provision the same way the hook does.
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const { error } = await supabaseAdmin.rpc("handle_sign_in", {
        _user_id: context.userId,
        _email: user.email ?? "",
        _name: user.name ?? "",
      });
      if (error) console.error("Could not set up the account", error.message);
      role = await readRole();
    }

    const { data: psychologistId } = await context.supabase.rpc("my_psychologist_id");
    return {
      userId: context.userId,
      role,
      psychologistId: psychologistId ?? null,
      email: user?.email ?? null,
      name: user?.name ?? null,
    };
  });
