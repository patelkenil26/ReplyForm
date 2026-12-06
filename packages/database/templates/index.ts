import type { TemplateDefinition } from "./types";
import { FEEDBACK_AND_SURVEYS } from "./feedback-surveys";
import { EVENTS_AND_JOBS } from "./events-jobs";
import { LEARNING_AND_GENERAL } from "./learning-general";
import { BUSINESS_AND_HEALTH } from "./business-health";
import { BOOKINGS_PROPERTY_HR } from "./bookings-property-hr";

export type { TemplateDefinition } from "./types";

/** The gallery. Two strong templates per category. */
export const TEMPLATES: TemplateDefinition[] = [
  ...FEEDBACK_AND_SURVEYS,
  ...EVENTS_AND_JOBS,
  ...LEARNING_AND_GENERAL,
  ...BUSINESS_AND_HEALTH,
  ...BOOKINGS_PROPERTY_HR,
];
