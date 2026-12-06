/**
 * Puts the template gallery (./templates) into the database. Safe to run again and again:
 * it updates templates in place and never touches forms that belong to real users.
 *
 *   pnpm --filter=@repo/database templates:sync          writes to DATABASE_URL
 *   pnpm --filter=@repo/database templates:sql > t.sql   prints the SQL instead
 */
import { TEMPLATES, type TemplateDefinition } from "./templates";

/** Templates belong to a system account nobody can sign in to (the .invalid domain never resolves). */
const OWNER_EMAIL = "templates@system.replyform.invalid";
const OWNER_NAME = "ReplyForm Templates";

const lit = (value: string | null | undefined) =>
  value == null ? "NULL" : `'${value.replace(/'/g, "''")}'`;

function toLabelKey(label: string) {
  return label
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "")
    .slice(0, 100);
}

function check(tpl: TemplateDefinition) {
  const limits: Array<[string, string, number]> = [
    ["title", tpl.title, 55],
    ["description", tpl.description, 300],
    ["submitButtonText", tpl.submitButtonText, 60],
    ["estimatedTime", tpl.estimatedTime, 30],
    ["welcome.title", tpl.welcome.title, 120],
    ["welcome.description", tpl.welcome.description, 500],
    ["welcome.button", tpl.welcome.button, 60],
    ["thankYou.title", tpl.thankYou.title, 120],
    ["thankYou.description", tpl.thankYou.description, 500],
    ...tpl.fields.map((f, i): [string, string, number] => [`field ${i + 1} label`, f.label, 100]),
  ];
  for (const [name, value, max] of limits) {
    if (value.length > max) {
      throw new Error(`"${tpl.title}": ${name} is ${value.length} characters (max ${max})`);
    }
  }
  for (const f of tpl.fields) {
    const needsOptions = ["SELECT", "RADIO", "CHECKBOX"].includes(f.type);
    if (needsOptions && !f.options?.length)
      throw new Error(`"${tpl.title}": "${f.label}" needs options`);
  }
}

function templateSql(tpl: TemplateDefinition) {
  const fields = tpl.fields
    .map(
      (f, i) =>
        `(${lit(f.label)}, ${lit(toLabelKey(f.label))}, ${lit(f.description)}, ${lit(f.placeholder)}, ${f.isRequired}, ${
          f.options ? `${lit(JSON.stringify(f.options))}::json` : "NULL"
        }, ${(i + 1).toFixed(2)}, ${lit(f.type)}::field_type_enum, fid)`,
    )
    .join(",\n      ");

  return `DO $$
DECLARE uid uuid; fid uuid;
BEGIN
  SELECT id INTO uid FROM users WHERE email = ${lit(OWNER_EMAIL)};
  SELECT id INTO fid FROM forms WHERE created_by = uid AND title = ${lit(tpl.title)};
  IF fid IS NULL THEN
    INSERT INTO forms (title, description, category, visibility, is_published, is_archived, created_by,
      submit_button_text, thank_you_title, thank_you_description, show_welcome_screen, welcome_title,
      welcome_description, welcome_button_text, estimated_time, theme_preset)
    VALUES (${lit(tpl.title)}, ${lit(tpl.description)}, ${lit(tpl.category)}, 'PUBLIC', true, false, uid,
      ${lit(tpl.submitButtonText)}, ${lit(tpl.thankYou.title)}, ${lit(tpl.thankYou.description)}, true,
      ${lit(tpl.welcome.title)}, ${lit(tpl.welcome.description)}, ${lit(tpl.welcome.button)},
      ${lit(tpl.estimatedTime)}, ${lit(tpl.theme)})
    RETURNING id INTO fid;
  ELSE
    UPDATE forms SET description = ${lit(tpl.description)}, category = ${lit(tpl.category)},
      visibility = 'PUBLIC', is_published = true, is_archived = false,
      submit_button_text = ${lit(tpl.submitButtonText)}, thank_you_title = ${lit(tpl.thankYou.title)},
      thank_you_description = ${lit(tpl.thankYou.description)}, show_welcome_screen = true,
      welcome_title = ${lit(tpl.welcome.title)}, welcome_description = ${lit(tpl.welcome.description)},
      welcome_button_text = ${lit(tpl.welcome.button)}, estimated_time = ${lit(tpl.estimatedTime)},
      theme_preset = ${lit(tpl.theme)}
    WHERE id = fid;
  END IF;
  DELETE FROM form_fields WHERE form_id = fid;
  INSERT INTO form_fields (label, label_key, description, placeholder, is_required, options, index, type, form_id)
  VALUES
      ${fields};
END $$;`;
}

export function buildSql() {
  TEMPLATES.forEach(check);
  const titles = TEMPLATES.map((t) => lit(t.title)).join(", ");
  return [
    `INSERT INTO users (full_name, email, email_verified) VALUES (${lit(OWNER_NAME)}, ${lit(OWNER_EMAIL)}, false) ON CONFLICT (email) DO NOTHING;`,
    ...TEMPLATES.map(templateSql),
    // A template removed from the catalog leaves the gallery but keeps its data
    `UPDATE forms SET visibility = 'UNLISTED', is_archived = true WHERE created_by = (SELECT id FROM users WHERE email = ${lit(OWNER_EMAIL)}) AND title NOT IN (${titles});`,
  ].join("\n\n");
}

async function main() {
  const text = buildSql();
  if (process.argv.includes("--print")) {
    console.log(text);
    return;
  }
  const { db, sql } = await import("./index.js");
  await db.transaction(async (tx) => {
    await tx.execute(sql.raw(text));
  });
  console.log(`Synced ${TEMPLATES.length} templates.`);
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
