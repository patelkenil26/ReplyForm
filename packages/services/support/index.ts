import db, { eq } from "@repo/database";
import { usersTable } from "@repo/database/models/user";
import { sendDiscordAlert, redactSensitive } from "../clients/discord";
import {
  reportIssueInput,
  reportClientErrorInput,
  type ReportIssueInputType,
  type ReportClientErrorInputType,
} from "./model";

const CATEGORY_LABEL: Record<ReportIssueInputType["category"], string> = {
  BUG: "Bug report",
  HELP: "Help request",
  FEEDBACK: "Feedback / idea",
};

class SupportService {
  private async describeUser(userId?: string) {
    if (!userId) return null;
    try {
      const [u] = await db
        .select({ fullName: usersTable.fullName, email: usersTable.email })
        .from(usersTable)
        .where(eq(usersTable.id, userId))
        .limit(1);
      return u ?? null;
    } catch {
      return null;
    }
  }

  /** A person typed a message in the app. It lands in your Discord channel. */
  public async reportIssue(payload: ReportIssueInputType, userId?: string) {
    const input = await reportIssueInput.parseAsync(payload);
    const user = await this.describeUser(userId);

    void sendDiscordAlert({
      title: CATEGORY_LABEL[input.category],
      level: "support",
      description: input.message,
      fields: [
        {
          name: "From",
          value: user ? `${user.fullName} (${user.email})` : "Not signed in",
          inline: true,
        },
        { name: "Reply to", value: input.email || user?.email || "", inline: true },
        { name: "Page", value: input.pageUrl ?? "" },
        { name: "Browser", value: input.userAgent ?? "" },
      ],
    });

    return { success: true as const };
  }

  /** The app crashed in someone's browser. Sent automatically. */
  public async reportClientError(payload: ReportClientErrorInputType, userId?: string) {
    const input = await reportClientErrorInput.parseAsync(payload);
    const user = await this.describeUser(userId);
    const message = redactSensitive(input.message);

    void sendDiscordAlert({
      title: "App crashed in the browser",
      level: "error",
      description: message,
      fields: [
        {
          name: "User",
          value: user ? `${user.fullName} (${user.email})` : "Not signed in",
          inline: true,
        },
        { name: "Error ID", value: input.digest ?? "", inline: true },
        { name: "Page", value: input.pageUrl ?? "" },
        { name: "Browser", value: input.userAgent ?? "" },
      ],
      dedupeKey: `client:${input.digest ?? message}`,
    });

    return { success: true as const };
  }
}

export default SupportService;
