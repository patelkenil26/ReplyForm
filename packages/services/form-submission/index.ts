import db, { and, eq, desc, count, or } from "@repo/database";
import { randomUUID } from "node:crypto";
import { generateHash, safeEqual } from "../utils/crypto";
import { formFieldsTable } from "@repo/database/models/form-field";
import { formSubmissionTable } from "@repo/database/models/form-submission";
import { formsTable } from "@repo/database/models/form";
import {
  type SubmitFormInputType,
  submitFormInput,
  type GetFormSubmissionsInputType,
  getFormSubmissionsInput,
} from "./model";
import { BadRequestError, UnauthorizedError, NotFoundError, AppError } from "../errors";

/**
 * Keeps only a small, safe set of string key/value pairs describing where a response came from.
 */
function sanitizeMetadata(raw: Record<string, string> | undefined): Record<string, string> | null {
  if (!raw) return null;
  const clean: Record<string, string> = {};
  for (const [key, value] of Object.entries(raw).slice(0, 20)) {
    const k = key.trim().slice(0, 60);
    const v = String(value).trim().slice(0, 500);
    if (k && v) clean[k] = v;
  }
  return Object.keys(clean).length > 0 ? clean : null;
}

class FormSubmissionService {
  /**
   * Validates submitted answers against the form's real questions so respondents (or direct
   * API callers) can't store answers for fields that don't exist, skip required questions,
   * or send values that don't match the field type / available options.
   */
  private async validateAnswers(formId: string, values: SubmitFormInputType["values"]) {
    const fields = await db
      .select({
        id: formFieldsTable.id,
        label: formFieldsTable.label,
        type: formFieldsTable.type,
        isRequired: formFieldsTable.isRequired,
        options: formFieldsTable.options,
      })
      .from(formFieldsTable)
      .where(eq(formFieldsTable.formId, formId));

    const fieldMap = new Map(fields.map((f) => [f.id, f]));
    const answers = new Map<string, string>();

    for (const { formFieldId, value } of values) {
      const field = fieldMap.get(formFieldId);
      if (!field)
        throw new BadRequestError("Submission contains an answer for an unknown question");

      const trimmed = value.trim();
      if (trimmed === "") continue;

      if (trimmed.length > 5000) {
        throw new BadRequestError(`Answer for "${field.label}" is too long`);
      }

      const options = field.options ?? [];
      switch (field.type) {
        case "EMAIL":
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed))
            throw new BadRequestError(`"${field.label}" must be a valid email address`);
          break;
        case "NUMBER":
          if (!Number.isFinite(Number(trimmed)))
            throw new BadRequestError(`"${field.label}" must be a number`);
          break;
        case "URL":
          if (!/^https?:\/\/[^\s]+$/i.test(trimmed))
            throw new BadRequestError(`"${field.label}" must be a valid URL`);
          break;
        case "RATING": {
          const n = Number(trimmed);
          if (!Number.isInteger(n) || n < 1 || n > 5)
            throw new BadRequestError(`"${field.label}" must be a rating between 1 and 5`);
          break;
        }
        case "YES_NO":
          if (trimmed !== "yes" && trimmed !== "no")
            throw new BadRequestError(`"${field.label}" must be Yes or No`);
          break;
        case "SELECT":
        case "RADIO":
          if (!options.includes(trimmed))
            throw new BadRequestError(`"${field.label}" has an invalid choice`);
          break;
        case "CHECKBOX": {
          const parts = options.includes(trimmed) ? [trimmed] : trimmed.split(", ");
          if (!parts.every((p) => options.includes(p)))
            throw new BadRequestError(`"${field.label}" has an invalid choice`);
          break;
        }
        default:
          break;
      }

      answers.set(formFieldId, trimmed);
    }

    for (const field of fields) {
      if (field.isRequired && !answers.has(field.id)) {
        throw new BadRequestError(`"${field.label}" is required`);
      }
    }

    return Array.from(answers, ([formFieldId, value]) => ({ formFieldId, value }));
  }

  public async submitForm(payload: SubmitFormInputType) {
    const { formId, values, password, website, metadata } =
      await submitFormInput.parseAsync(payload);

    // Honeypot: humans never see this field. If it is filled it is a bot, so pretend success
    // (the bot learns nothing) and store nothing.
    if (website && website.trim() !== "") {
      return { id: randomUUID() };
    }

    const isUuid =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(formId);
    const whereCondition = isUuid
      ? or(eq(formsTable.id, formId), eq(formsTable.slug, formId))
      : eq(formsTable.slug, formId);

    const form = await db
      .select({
        id: formsTable.id,
        isPublished: formsTable.isPublished,
        isArchived: formsTable.isArchived,
        closesAt: formsTable.closesAt,
        responseLimit: formsTable.responseLimit,
        passwordHash: formsTable.passwordHash,
        passwordSalt: formsTable.passwordSalt,
      })
      .from(formsTable)
      .where(whereCondition)
      .limit(1);

    if (!form || form.length === 0) {
      throw new NotFoundError("Form not found");
    }

    const formData = form[0]!;
    const resolvedFormId = formData.id;

    if (formData.isArchived) {
      throw new BadRequestError("This form has been archived and is no longer accepting responses");
    }

    if (!formData.isPublished) {
      throw new BadRequestError("This form is currently closed and not accepting responses");
    }

    if (formData.passwordHash) {
      if (!password) {
        throw new UnauthorizedError(
          "This form is password protected. Password is required to submit.",
        );
      }
      const hash = generateHash(formData.passwordSalt!, password);
      if (!safeEqual(hash, formData.passwordHash)) {
        throw new UnauthorizedError("Invalid form password. Submission rejected.");
      }
    }

    if (formData.closesAt && new Date() > new Date(formData.closesAt)) {
      throw new BadRequestError("This form has expired and is no longer accepting responses");
    }

    if (formData.responseLimit) {
      const [subCountResult] = await db
        .select({ count: count() })
        .from(formSubmissionTable)
        .where(eq(formSubmissionTable.formId, resolvedFormId));

      const currentCount = subCountResult ? Number(subCountResult.count) : 0;
      if (currentCount >= formData.responseLimit) {
        throw new BadRequestError(
          "This form has reached its maximum response limit and is no longer accepting responses",
        );
      }
    }

    const cleanValues = await this.validateAnswers(resolvedFormId, values);

    const result = await db
      .insert(formSubmissionTable)
      .values({
        formId: resolvedFormId,
        values: cleanValues,
        metadata: sanitizeMetadata(metadata),
      })
      .returning({ id: formSubmissionTable.id });

    if (!result || result.length === 0 || !result[0]?.id)
      throw new AppError(
        "Something went wrong while saving your submission",
        "INTERNAL_SERVER_ERROR",
      );

    return { id: result[0].id };
  }

  public async getFormSubmissions(payload: GetFormSubmissionsInputType, userId: string) {
    const { formId } = await getFormSubmissionsInput.parseAsync(payload);

    // Only the form's owner may read its responses
    const [owned] = await db
      .select({ id: formsTable.id })
      .from(formsTable)
      .where(and(eq(formsTable.id, formId), eq(formsTable.createdBy, userId)))
      .limit(1);

    if (!owned) throw new NotFoundError("Form not found");

    return await db
      .select({
        id: formSubmissionTable.id,
        metadata: formSubmissionTable.metadata,
        values: formSubmissionTable.values,
        createdAt: formSubmissionTable.createdAt,
      })
      .from(formSubmissionTable)
      .where(eq(formSubmissionTable.formId, formId))
      .orderBy(desc(formSubmissionTable.createdAt));
  }

  public async getUserSubmissionsStats(payload: { userId: string }) {
    const { userId } = payload;

    const [subCountResult] = await db
      .select({ total: count() })
      .from(formSubmissionTable)
      .innerJoin(formsTable, eq(formSubmissionTable.formId, formsTable.id))
      .where(eq(formsTable.createdBy, userId));

    const recentSubmissions = await db
      .select({
        id: formSubmissionTable.id,
        formId: formSubmissionTable.formId,
        formTitle: formsTable.title,
        formSlug: formsTable.slug,
        values: formSubmissionTable.values,
        createdAt: formSubmissionTable.createdAt,
      })
      .from(formSubmissionTable)
      .innerJoin(formsTable, eq(formSubmissionTable.formId, formsTable.id))
      .where(eq(formsTable.createdBy, userId))
      .orderBy(desc(formSubmissionTable.createdAt))
      .limit(6);

    const allUserSubmissions = await db
      .select({
        id: formSubmissionTable.id,
        formId: formSubmissionTable.formId,
        createdAt: formSubmissionTable.createdAt,
      })
      .from(formSubmissionTable)
      .innerJoin(formsTable, eq(formSubmissionTable.formId, formsTable.id))
      .where(eq(formsTable.createdBy, userId))
      .orderBy(desc(formSubmissionTable.createdAt));

    return {
      totalSubmissions: subCountResult ? Number(subCountResult.total) : 0,
      recentSubmissions: recentSubmissions.map((s) => ({
        id: s.id,
        formId: s.formId,
        formTitle: s.formTitle,
        formSlug: s.formSlug,
        answersCount: Array.isArray(s.values) ? s.values.length : 0,
        createdAt: s.createdAt,
      })),
      allSubmissions: allUserSubmissions,
    };
  }
}

export default FormSubmissionService;
