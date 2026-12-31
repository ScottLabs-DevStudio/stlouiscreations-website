import { readFilamentLeadConfig } from "@/lib/filament-guide/config";
import { createLeadPostHandler } from "@/lib/filament-guide/lead-handler";
import {
  createServiceClient,
  createSupabaseRateLimitStore,
  insertLead,
} from "@/lib/filament-guide/supabase-store";
import { sendGraphMail } from "@/lib/microsoft-graph-mail";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const post = createLeadPostHandler({
  readConfig: () => readFilamentLeadConfig(),
  services: (config) => {
    const client = createServiceClient(config.supabaseUrl, config.supabaseServiceRoleKey);
    return {
      rateLimitStore: createSupabaseRateLimitStore(client),
      insertLead: (row) => insertLead(client, row),
    };
  },
  sendNotification: (message) =>
    sendGraphMail(message, {
      tenantId: process.env.MS_TENANT_ID,
      clientId: process.env.MS_CLIENT_ID,
      clientSecret: process.env.MS_CLIENT_SECRET,
      fromEmail: process.env.MS_FROM_EMAIL,
    }),
  now: () => new Date(),
  reportFailure: (failure) => {
    console.error("Filament guide lead failed", failure);
  },
});

export async function POST(request: Request) {
  return post(request);
}
