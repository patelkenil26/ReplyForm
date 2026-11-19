import { z } from "zod";

export const submitFormInput = z.object({
  formId: z.string().min(1).describe("UUID or slug of the form being submitted"),
  values: z
    .array(
      z.object({
        formFieldId: z.string().uuid().describe("UUID of the form field"),
        value: z.string().describe("Answer value for this field"),
      }),
    )
    .min(1, "At least one field value is required"),
  password: z.string().optional().describe("Password for password-protected form"),
  website: z
    .string()
    .max(500)
    .optional()
    .describe("Honeypot field. Real users leave this empty; bots fill it"),
  metadata: z
    .record(z.string().max(60), z.string().max(500))
    .optional()
    .describe("Source info such as utm_source, ref and hidden URL fields"),
});

export type SubmitFormInputType = z.infer<typeof submitFormInput>;

export const getFormSubmissionsInput = z.object({
  formId: z.string().uuid().describe("UUID of the form"),
});

export type GetFormSubmissionsInputType = z.infer<typeof getFormSubmissionsInput>;
