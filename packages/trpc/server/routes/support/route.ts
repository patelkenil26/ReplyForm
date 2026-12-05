import { z } from "zod";
import { optionalAuthProcedure, requireFeature, router } from "../../trpc";
import { generatePath } from "../../utils/path-generator";
import { supportService } from "../../services";

const TAGS = ["Support"];
const getPath = generatePath("/support");

const successOutput = z.object({ success: z.literal(true) });

export const supportRouter = router({
  reportIssue: optionalAuthProcedure
    .use(requireFeature("issueReports"))
    .meta({ openapi: { method: "POST", path: getPath("/reportIssue"), tags: TAGS } })
    .input(
      z.object({
        category: z.enum(["BUG", "HELP", "FEEDBACK"]).default("BUG"),
        message: z.string().trim().min(5).max(2000),
        email: z.string().trim().email().max(200).optional().or(z.literal("")),
        pageUrl: z.string().max(500).optional(),
        userAgent: z.string().max(300).optional(),
      }),
    )
    .output(successOutput)
    .mutation(async ({ input, ctx }) => supportService.reportIssue(input, ctx.user?.id)),

  reportClientError: optionalAuthProcedure
    .meta({ openapi: { method: "POST", path: getPath("/reportClientError"), tags: TAGS } })
    .input(
      z.object({
        message: z.string().max(500),
        digest: z.string().max(100).optional(),
        pageUrl: z.string().max(500).optional(),
        userAgent: z.string().max(300).optional(),
      }),
    )
    .output(successOutput)
    .mutation(async ({ input, ctx }) => supportService.reportClientError(input, ctx.user?.id)),
});
