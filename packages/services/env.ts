import { z } from "zod";

const envSchema = z.object({
  JWT_SECRET: z.string().describe("Secret key for JWT Tokens"),
  ADMIN_EMAILS: z
    .string()
    .optional()
    .describe("Comma separated emails allowed to open the admin panel"),
  EXPOSE_RESET_TOKEN: z
    .string()
    .optional()
    .describe(
      'Set to "true" to return password-reset tokens in API responses (no email provider configured)',
    ),
  GOOGLE_OAUTH_CLIENT_ID: z.string().optional(),
  GOOGLE_OAUTH_CLIENT_SECRET: z.string().optional(),
  GOOGLE_OAUTH_REDIRECT_URI: z.string().optional(),
  DISCORD_WEBHOOK_URL: z
    .string()
    .optional()
    .describe("Discord channel webhook (free). Server errors and user issue reports go here"),
});

function createEnv(env: NodeJS.ProcessEnv) {
  const safeParseResult = envSchema.safeParse(env);
  if (!safeParseResult.success) throw new Error(safeParseResult.error.message);
  return safeParseResult.data;
}

export const env = createEnv(process.env);
