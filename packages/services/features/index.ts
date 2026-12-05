import { db, eq } from "@repo/database";
import { featureFlagsTable } from "@repo/database/models/feature-flag";
import { usersTable } from "@repo/database/models/user";
import { logger } from "@repo/logger";

import { env } from "../env";
import { ForbiddenError } from "../errors";

/**
 * Every switch an admin can flip. To add one: add it here, then check it where the
 * feature runs (`requireFeature` in tRPC, or `isEnabled` inside a service).
 */
export const FEATURES = [
  {
    group: "Accounts",
    key: "signups",
    label: "New sign-ups",
    description: "Create new accounts. Existing users can always sign in.",
    enforcedOn: "server",
    offMessage: "New sign-ups are closed right now.",
  },
  {
    group: "Forms",
    key: "formCreation",
    label: "Create forms",
    description: "New form buttons everywhere. Existing forms keep working.",
    enforcedOn: "server",
    offMessage: "Creating new forms is turned off right now.",
  },
  {
    group: "Forms",
    key: "duplicateForm",
    label: "Duplicate form",
    description: "Copy an existing form from its menu.",
    enforcedOn: "server",
    offMessage: "Duplicating forms is turned off right now.",
  },
  {
    group: "Forms",
    key: "publicTemplates",
    label: "Templates gallery",
    description: "Templates pages, menu links and copying a template.",
    enforcedOn: "server",
    offMessage: "Templates are turned off right now.",
  },
  {
    group: "Form builder",
    key: "formDesign",
    label: "Design & themes",
    description: "Colour themes and custom colours.",
    enforcedOn: "server",
    offMessage: "Design & themes is turned off right now.",
  },
  {
    group: "Form builder",
    key: "submitButtonText",
    label: "Custom submit button",
    description: "Rename the submit button.",
    enforcedOn: "server",
    offMessage: "Custom submit button is turned off right now.",
  },
  {
    group: "Form builder",
    key: "welcomeScreen",
    label: "Welcome screen",
    description: "Cover screen before the questions.",
    enforcedOn: "server",
    offMessage: "Welcome screen is turned off right now.",
  },
  {
    group: "Form builder",
    key: "thankYouScreen",
    label: "Thank-you screen",
    description: "Custom message, button and redirect after submitting.",
    enforcedOn: "server",
    offMessage: "Thank-you screen is turned off right now.",
  },
  {
    group: "Form builder",
    key: "passwordProtection",
    label: "Password protection",
    description: "Lock a form behind a password.",
    enforcedOn: "server",
    offMessage: "Password protection is turned off right now.",
  },
  {
    group: "Form builder",
    key: "customSlug",
    label: "Custom link",
    description: "Short custom URL for a form.",
    enforcedOn: "server",
    offMessage: "Custom link is turned off right now.",
  },
  {
    group: "Form builder",
    key: "scheduleExpiry",
    label: "Closing date",
    description: "Close a form on a date and time.",
    enforcedOn: "server",
    offMessage: "Closing date is turned off right now.",
  },
  {
    group: "Form builder",
    key: "responseLimit",
    label: "Response limit",
    description: "Stop after a number of responses.",
    enforcedOn: "server",
    offMessage: "Response limit is turned off right now.",
  },
  {
    group: "Form builder",
    key: "hideBranding",
    label: "Hide branding",
    description: "Remove the “Powered by ReplyForm” credit.",
    enforcedOn: "server",
    offMessage: "Hide branding is turned off right now.",
  },
  {
    group: "Sharing",
    key: "embedCode",
    label: "Website embed",
    description: "Embed code for websites. Form links keep working.",
    enforcedOn: "interface",
    offMessage: "Website embed is turned off right now.",
  },
  {
    group: "Sharing",
    key: "qrCode",
    label: "QR code",
    description: "QR code and printable flyer.",
    enforcedOn: "interface",
    offMessage: "QR code is turned off right now.",
  },
  {
    group: "Responses",
    key: "formResponses",
    label: "Accept responses",
    description: "Let people submit live forms. Turn off for maintenance.",
    enforcedOn: "server",
    offMessage: "This form is not accepting responses right now. Please try again later.",
  },
  {
    group: "Responses",
    key: "analytics",
    label: "Charts",
    description: "The Charts tab on the responses pages.",
    enforcedOn: "interface",
    offMessage: "Charts is turned off right now.",
  },
  {
    group: "Responses",
    key: "csvExport",
    label: "CSV export",
    description: "Download responses as CSV.",
    enforcedOn: "interface",
    offMessage: "CSV export is turned off right now.",
  },
  {
    group: "Responses",
    key: "jsonExport",
    label: "JSON export",
    description: "Download responses as JSON.",
    enforcedOn: "interface",
    offMessage: "JSON export is turned off right now.",
  },
  {
    group: "Support",
    key: "issueReports",
    label: "Help & issue reports",
    description: "Help buttons and the bug report form.",
    enforcedOn: "server",
    offMessage: "Issue reports are turned off right now.",
  },
] as const;

export type FeatureKey = (typeof FEATURES)[number]["key"];
export const FEATURE_KEYS = FEATURES.map((f) => f.key) as [FeatureKey, ...FeatureKey[]];

/** Form settings fields that each switch controls. */
const SETTING_FIELDS: Partial<Record<FeatureKey, string[]>> = {
  formDesign: ["themePreset", "customBgColor", "customTextColor", "customAccentColor"],
  submitButtonText: ["submitButtonText"],
  welcomeScreen: [
    "showWelcomeScreen",
    "welcomeTitle",
    "welcomeDescription",
    "welcomeButtonText",
    "estimatedTime",
  ],
  thankYouScreen: [
    "thankYouTitle",
    "thankYouDescription",
    "thankYouButtonText",
    "thankYouButtonUrl",
    "autoRedirectUrl",
  ],
  passwordProtection: ["password"],
  customSlug: ["slug"],
  scheduleExpiry: ["closesAt"],
  responseLimit: ["responseLimit"],
  hideBranding: ["hideBranding"],
};

export default class FeatureService {
  /** Stored overrides. If the table cannot be read, everything stays on. */
  private async overrides() {
    try {
      const rows = await db.select().from(featureFlagsTable);
      return new Map(rows.map((r) => [r.key, r]));
    } catch (err: unknown) {
      logger.error("[FeatureService] Could not read feature flags", { error: err });
      return new Map<string, typeof featureFlagsTable.$inferSelect>();
    }
  }

  public async getFlags(): Promise<Record<FeatureKey, boolean>> {
    const stored = await this.overrides();
    return Object.fromEntries(
      FEATURES.map((f) => [f.key, stored.get(f.key)?.enabled ?? true]),
    ) as Record<FeatureKey, boolean>;
  }

  public async isEnabled(key: FeatureKey) {
    return (await this.getFlags())[key];
  }

  public async assertEnabled(key: FeatureKey) {
    if (!(await this.isEnabled(key))) {
      throw new ForbiddenError(FEATURES.find((f) => f.key === key)!.offMessage);
    }
  }

  public async listForAdmin() {
    const stored = await this.overrides();
    return FEATURES.map((f) => ({
      key: f.key,
      group: f.group,
      label: f.label,
      description: f.description,
      enforcedOn: f.enforcedOn,
      enabled: stored.get(f.key)?.enabled ?? true,
      updatedAt: stored.get(f.key)?.updatedAt ?? null,
    }));
  }

  /**
   * Drops the settings whose switch is off, so they cannot be changed. What a form
   * already has stays as it is: an existing password keeps protecting its form.
   */
  public async withoutDisabledSettings<T extends object>(input: T): Promise<T> {
    const flags = await this.getFlags();
    const result: Record<string, unknown> = { ...(input as Record<string, unknown>) };
    for (const [key, fields] of Object.entries(SETTING_FIELDS)) {
      if (flags[key as FeatureKey]) continue;
      for (const field of fields) delete result[field];
    }
    return result as T;
  }

  public async setFlag(key: FeatureKey, enabled: boolean, userId: string) {
    const values = { key, enabled, updatedBy: userId, updatedAt: new Date() };
    await db
      .insert(featureFlagsTable)
      .values(values)
      .onConflictDoUpdate({ target: featureFlagsTable.key, set: values });
    logger.info(`[FeatureService] "${key}" turned ${enabled ? "on" : "off"} by ${userId}`);
  }

  /**
   * Admins are listed in ADMIN_EMAILS on the server. The address must also be verified,
   * so nobody becomes admin just by registering with an admin's email.
   */
  public async isAdmin(userId: string) {
    const admins = (env.ADMIN_EMAILS ?? "")
      .split(",")
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean);
    if (admins.length === 0) return false;

    const [user] = await db
      .select({ email: usersTable.email, emailVerified: usersTable.emailVerified })
      .from(usersTable)
      .where(eq(usersTable.id, userId));

    return Boolean(user?.emailVerified && admins.includes(user.email.toLowerCase()));
  }
}
