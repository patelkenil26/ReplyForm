export type FieldType =
  | "TEXT"
  | "TEXTAREA"
  | "NUMBER"
  | "EMAIL"
  | "PHONE"
  | "URL"
  | "DATE"
  | "TIME"
  | "YES_NO"
  | "SELECT"
  | "RADIO"
  | "CHECKBOX"
  | "RATING";

export type TemplateCategory =
  | "SURVEYS"
  | "FEEDBACK"
  | "EVENTS"
  | "APPLICATIONS"
  | "QUIZZES"
  | "GENERAL"
  | "BUSINESS"
  | "HEALTH"
  | "BOOKINGS"
  | "REAL_ESTATE"
  | "HR";

export interface TemplateField {
  label: string;
  type: FieldType;
  isRequired: boolean;
  description?: string;
  placeholder?: string;
  options?: string[];
}

export interface TemplateDefinition {
  /** Also the name shown in the gallery. Max 55 characters. */
  title: string;
  category: TemplateCategory;
  description: string;
  /** Preset id from apps/web/config/form-themes.ts */
  theme: string;
  submitButtonText: string;
  estimatedTime: string;
  welcome: { title: string; description: string; button: string };
  thankYou: { title: string; description: string };
  fields: TemplateField[];
}

type Extras = Partial<Pick<TemplateField, "description" | "placeholder" | "options">>;
const make =
  (type: FieldType) =>
  (label: string, isRequired = false, extras: Extras = {}): TemplateField => ({
    label,
    type,
    isRequired,
    ...extras,
  });
const withOptions =
  (type: FieldType) =>
  (label: string, options: string[], isRequired = false, extras: Extras = {}): TemplateField => ({
    label,
    type,
    isRequired,
    options,
    ...extras,
  });

/** Short builders so the catalog files stay readable. */
export const q = {
  text: make("TEXT"),
  long: make("TEXTAREA"),
  number: make("NUMBER"),
  email: make("EMAIL"),
  phone: make("PHONE"),
  url: make("URL"),
  date: make("DATE"),
  time: make("TIME"),
  yesNo: make("YES_NO"),
  rating: make("RATING"),
  radio: withOptions("RADIO"),
  select: withOptions("SELECT"),
  check: withOptions("CHECKBOX"),
};
