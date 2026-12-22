import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Insert one `audit_log` row. `audit_log` has no INSERT policy for
 * authenticated users by design (admins can only SELECT), so the write goes
 * through the service-role client after the action verified the admin role.
 */
export async function logAudit(input: {
  actorId: string;
  action: string;
  entity: string;
  entityId: string | number;
  details?: Record<string, unknown>;
}): Promise<void> {
  const supabase = createAdminClient();
  const { error } = await supabase.from("audit_log").insert({
    actor_id: input.actorId,
    action: input.action,
    entity: input.entity,
    entity_id: String(input.entityId),
    details: input.details ?? {},
  });
  if (error) console.error("audit_log insert error:", JSON.stringify(error));
}
