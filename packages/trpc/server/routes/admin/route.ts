import { z } from "zod";
import { FEATURE_KEYS } from "@repo/services/features";
import { adminProcedure, authenticatedProcedure, publicProcedure, router } from "../../trpc";
import { featureService } from "../../services";

// No OpenAPI metadata on purpose: these stay out of the public API docs.
export const adminRouter = router({
  /** Which features are on. Public, because signed-out pages need it too. */
  features: publicProcedure.query(() => featureService.getFlags()),

  me: authenticatedProcedure.query(async ({ ctx }) => ({
    isAdmin: await featureService.isAdmin(ctx.user.id),
  })),

  listFeatures: adminProcedure.query(() => featureService.listForAdmin()),

  setFeature: adminProcedure
    .input(z.object({ key: z.enum(FEATURE_KEYS), enabled: z.boolean() }))
    .mutation(async ({ input, ctx }) => {
      await featureService.setFlag(input.key, input.enabled, ctx.user.id);
      return { success: true };
    }),
});
