import db, { and, eq, max, asc, inArray, sql } from "@repo/database";
import { formFieldsTable } from "@repo/database/models/form-field";
import { formsTable } from "@repo/database/models/form";
import {
  type CreateFieldInputType,
  createFieldInput,
  type UpdateFieldInputType,
  updateFieldInput,
  type DeleteFieldInputType,
  deleteFieldInput,
  type GetFieldsInputType,
  getFieldsInput,
  type SyncFormFieldsInputType,
  syncFormFieldsInput,
} from "./model";
import { BadRequestError, NotFoundError, AppError } from "../errors";

function toLabelKey(label: string): string {
  return label
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "");
}

class FormFieldService {
  /** Throws NotFound unless the form exists and belongs to `userId` (avoids leaking existence). */
  private async assertFormOwner(formId: string, userId: string) {
    const [form] = await db
      .select({ id: formsTable.id })
      .from(formsTable)
      .where(and(eq(formsTable.id, formId), eq(formsTable.createdBy, userId)))
      .limit(1);

    if (!form) throw new NotFoundError("Form not found or you do not have permission to modify it");
  }

  /** Resolves the owning form of a field and verifies the user owns it. */
  private async assertFieldOwner(fieldId: string, userId: string) {
    const [row] = await db
      .select({ formId: formFieldsTable.formId, createdBy: formsTable.createdBy })
      .from(formFieldsTable)
      .innerJoin(formsTable, eq(formFieldsTable.formId, formsTable.id))
      .where(eq(formFieldsTable.id, fieldId))
      .limit(1);

    if (!row || row.createdBy !== userId) {
      throw new NotFoundError(`Field with ID ${fieldId} does not exist`);
    }
  }

  private async getNextIndex(formId: string): Promise<string> {
    const result = await db
      .select({ maxIndex: max(formFieldsTable.index) })
      .from(formFieldsTable)
      .where(eq(formFieldsTable.formId, formId));

    const current = result[0]?.maxIndex;
    const next = current ? parseFloat(current) + 1 : 1;
    return next.toFixed(2);
  }

  public async createField(payload: CreateFieldInputType, userId: string) {
    const { label, type, formId, description, placeholder, isRequired, options } =
      await createFieldInput.parseAsync(payload);

    await this.assertFormOwner(formId, userId);

    const labelKey = toLabelKey(label);
    const index = await this.getNextIndex(formId);

    const result = await db
      .insert(formFieldsTable)
      .values({
        label,
        labelKey,
        type,
        formId,
        description,
        placeholder,
        isRequired,
        options,
        index,
      })
      .returning({ id: formFieldsTable.id });

    if (!result || result.length === 0 || !result[0]?.id)
      throw new AppError(`Something went wrong while creating the field`, "INTERNAL_SERVER_ERROR");

    return { id: result[0].id, labelKey, index };
  }

  public async updateField(payload: UpdateFieldInputType, userId: string) {
    const { fieldId, ...updates } = await updateFieldInput.parseAsync(payload);

    await this.assertFieldOwner(fieldId, userId);

    const patch: Partial<typeof formFieldsTable.$inferInsert> = {};
    if (updates.label !== undefined) {
      patch.label = updates.label;
      patch.labelKey = toLabelKey(updates.label);
    }
    if (updates.type !== undefined) patch.type = updates.type;
    if ("description" in updates) patch.description = updates.description ?? null;
    if ("placeholder" in updates) patch.placeholder = updates.placeholder ?? null;
    if (updates.isRequired !== undefined) patch.isRequired = updates.isRequired;
    if ("options" in updates) patch.options = updates.options ?? null;

    if (Object.keys(patch).length === 0) throw new BadRequestError(`No fields provided to update`);

    const result = await db
      .update(formFieldsTable)
      .set(patch)
      .where(eq(formFieldsTable.id, fieldId))
      .returning({ id: formFieldsTable.id });

    if (!result || result.length === 0)
      throw new NotFoundError(`Field with ID ${fieldId} does not exist`);

    return { id: result[0]!.id };
  }

  public async getFields(payload: GetFieldsInputType, userId: string) {
    const { formId } = await getFieldsInput.parseAsync(payload);

    await this.assertFormOwner(formId, userId);

    return this.listFields(formId);
  }

  private listFields(formId: string) {
    return db
      .select({
        id: formFieldsTable.id,
        label: formFieldsTable.label,
        labelKey: formFieldsTable.labelKey,
        type: formFieldsTable.type,
        description: formFieldsTable.description,
        placeholder: formFieldsTable.placeholder,
        isRequired: formFieldsTable.isRequired,
        options: formFieldsTable.options,
        index: formFieldsTable.index,
      })
      .from(formFieldsTable)
      .where(eq(formFieldsTable.formId, formId))
      .orderBy(asc(formFieldsTable.index));
  }

  public async deleteField(payload: DeleteFieldInputType, userId: string) {
    const { fieldId } = await deleteFieldInput.parseAsync(payload);

    await this.assertFieldOwner(fieldId, userId);

    const result = await db
      .delete(formFieldsTable)
      .where(eq(formFieldsTable.id, fieldId))
      .returning({ id: formFieldsTable.id });

    if (!result || result.length === 0)
      throw new NotFoundError(`Field with ID ${fieldId} does not exist`);

    return { id: result[0]!.id };
  }

  public async syncFormFields(payload: SyncFormFieldsInputType, userId: string) {
    const { formId, fields } = await syncFormFieldsInput.parseAsync(payload);

    await this.assertFormOwner(formId, userId);

    // Everything happens in ONE transaction: a failure half-way must not leave the form
    // with deleted / half-reordered questions.
    await db.transaction(async (tx) => {
      const existing = await tx
        .select({ id: formFieldsTable.id })
        .from(formFieldsTable)
        .where(eq(formFieldsTable.formId, formId));

      const existingIds = new Set(existing.map((f) => f.id));
      const incomingIds = new Set(
        fields.filter((f) => f.id && existingIds.has(f.id)).map((f) => f.id!),
      );

      // Delete any fields that were removed by the user in this sync
      const toDelete = existing.filter((f) => !incomingIds.has(f.id));
      if (toDelete.length > 0) {
        await tx.delete(formFieldsTable).where(
          inArray(
            formFieldsTable.id,
            toDelete.map((f) => f.id),
          ),
        );
      }

      // (form_id, index) is UNIQUE. Re-ordering rows one by one would collide with a
      // sibling that still holds the target index, so first park every remaining row on
      // a far-away index, then assign the final 1..n positions.
      if (incomingIds.size > 0) {
        await tx
          .update(formFieldsTable)
          .set({ index: sql`${formFieldsTable.index} + 1000000` })
          .where(eq(formFieldsTable.formId, formId));
      }

      const seen = new Set<string>();
      for (let i = 0; i < fields.length; i++) {
        const field = fields[i]!;
        const labelKey = toLabelKey(field.label);
        const index = (i + 1).toFixed(2);

        const isExisting = Boolean(field.id && existingIds.has(field.id) && !seen.has(field.id));

        if (isExisting) {
          seen.add(field.id!);
          await tx
            .update(formFieldsTable)
            .set({
              label: field.label,
              labelKey,
              type: field.type,
              description: field.description ?? null,
              placeholder: field.placeholder ?? null,
              isRequired: field.isRequired ?? false,
              options: field.options ?? null,
              index,
            })
            .where(and(eq(formFieldsTable.id, field.id!), eq(formFieldsTable.formId, formId)));
        } else {
          await tx.insert(formFieldsTable).values({
            formId,
            label: field.label,
            labelKey,
            type: field.type,
            description: field.description ?? null,
            placeholder: field.placeholder ?? null,
            isRequired: field.isRequired ?? false,
            options: field.options ?? null,
            index,
          });
        }
      }
    });

    return this.listFields(formId);
  }
}

export default FormFieldService;
