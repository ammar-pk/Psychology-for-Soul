// Created by the Lovable Auth integration. Edit to tune SDK options; it is
// only re-created when deleted.
import { createAuthServer, type AuthServer } from "@lovable.dev/lovable-auth-js/server";

import { AUTH_SETUP } from "@/integrations/auth/setup";

let instance: AuthServer | null = null;

export function getAuth(): AuthServer {
  if (!instance) {
    instance = createAuthServer({
      setup: AUTH_SETUP,
      trustRequestOrigin: true,
      errorURL: "/login",
      hooks: {
        session: {
          create: {
            // Creates the profile and gives the account its role: an unused email invitation
            // decides staff roles, everyone else becomes a client. Runs on every sign-in.
            before: async ({ user }) => {
              try {
                const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
                const { error } = await supabaseAdmin.rpc("handle_sign_in", {
                  _user_id: user.id,
                  _email: user.email ?? "",
                  _name: user.name ?? "",
                });
                if (error) console.error("Could not set up the account", error.message);
              } catch (error) {
                console.error("Could not set up the account", error);
              }
            },
          },
        },
      },
    });
  }
  return instance;
}
