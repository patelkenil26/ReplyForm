import { z } from "zod";

export const reportIssueInput = z.object({
  category: z
    .enum(["BUG", "HELP", "FEEDBACK"])
    .default("BUG")
    .describe("What kind of message this is"),
  message: z.string().trim().min(5, "Please describe the issue in a few words").max(2000),
  email: z.string().trim().email().max(200).optional().or(z.literal("")),
  pageUrl: z.string().max(500).optional().describe("Page the user was on"),
  userAgent: z.string().max(300).optional(),
});
export type ReportIssueInputType = z.infer<typeof reportIssueInput>;

export const reportClientErrorInput = z.object({
  message: z.string().max(500),
  digest: z.string().max(100).optional(),
  pageUrl: z.string().max(500).optional(),
  userAgent: z.string().max(300).optional(),
});
export type ReportClientErrorInputType = z.infer<typeof reportClientErrorInput>;
