import { createFileRoute } from "@tanstack/react-router";

// Idempotent: invites the fixed owner email only while that account does not exist.
export const Route = createFileRoute("/api/public/invite-owner")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { OWNER_EMAIL } = await import("@/lib/usuarios.server");
        const { data: list } = await supabaseAdmin.auth.admin.listUsers({ perPage: 1000 });
        if (list?.users.some((u) => u.email?.toLowerCase() === OWNER_EMAIL)) return Response.json({ sent: false });
        const origin = new URL(request.url).origin;
        const { error } = await supabaseAdmin.auth.admin.inviteUserByEmail(OWNER_EMAIL, { redirectTo: origin + "/reset-password" });
        return Response.json({ sent: !error });
      },
    },
  },
});
