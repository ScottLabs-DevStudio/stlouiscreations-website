import { siteConfig } from "@/lib/constants";
import { escapeHtml } from "@/lib/contact/quote-request";
import type { FilamentLead } from "@/lib/filament-guide/lead-schema";
import type { GraphMailMessage } from "@/lib/microsoft-graph-mail";

/**
 * Internal notification for a new lead, addressed to the business inbox only.
 * The lead's address is used as Reply-To and is never a recipient.
 */
export function leadNotificationMessage(
  lead: FilamentLead & { source: string },
  to: string,
): GraphMailMessage {
  const rows: Array<[string, string]> = [
    ["Name", lead.name],
    ["Email", lead.email],
    ["Company", lead.company ?? "Not provided"],
    ["What they need", lead.need],
    ["Source", lead.source],
    ["Page", `${siteConfig.url}/filament-guide`],
  ];
  return {
    to,
    replyTo: lead.email,
    subject: "New Filament Guide download request",
    html: `
    <div style="font-family: Arial, sans-serif; color: #111827;">
      <h1 style="font-size: 22px;">New Filament Guide lead</h1>
      <table style="border-collapse: collapse; width: 100%;">
        ${rows
          .map(
            ([label, value]) => `
              <tr>
                <td style="border: 1px solid #e5e7eb; padding: 10px; font-weight: 700; width: 170px;">${escapeHtml(label)}</td>
                <td style="border: 1px solid #e5e7eb; padding: 10px; white-space: pre-wrap;">${escapeHtml(value)}</td>
              </tr>`,
          )
          .join("")}
      </table>
    </div>
  `,
  };
}
