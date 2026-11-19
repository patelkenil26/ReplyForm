import { z } from "zod";

export const submitFormInputModel = z.object({
  formId: z.string().min(1).describe("UUID or slug of the form being submitted"),
  values: z
    .array(
      z.object({
        formFieldId: z.string().uuid().describe("UUID of the form field"),
        value: z.string().describe("Answer value for this field"),
      }),
    )
    .min(1),
  password: z.string().optional().describe("Password for password-protected form"),
  website: z.string().max(500).optional().describe("Honeypot field. Leave empty"),
  metadata: z
    .record(z.string().max(60), z.string().max(500))
    .optional()
    .describe("Source info such as utm_source, ref and hidden URL fields"),
});

export const submitFormOutputModel = z.object({
  id: z.string().describe("ID of the created submission"),
});

export const getFormSubmissionsInputModel = z.object({
  formId: z.string().uuid().describe("UUID of the form"),
});

export const getFormSubmissionsOutputModel = z.array(
  z.object({
    id: z.string(),
    createdAt: z.date().nullable(),
    metadata: z.record(z.string(), z.string()).nullable().optional(),
    values: z
      .array(
        z.object({
          formFieldId: z.string(),
          value: z.string(),
        }),
      )
      .nullable(),
  }),
);

export const getUserWorkspaceStatsOutputModel = z.object({
  totalSubmissions: z.number(),
  recentSubmissions: z.array(
    z.object({
      id: z.string(),
      formId: z.string().nullable(),
      formTitle: z.string().nullable(),
      formSlug: z.string().nullable(),
      answersCount: z.number(),
      createdAt: z.date().nullable(),
    }),
  ),
  allSubmissions: z.array(
    z.object({
      id: z.string(),
      formId: z.string().nullable(),
      createdAt: z.date().nullable(),
    }),
  ),
});
