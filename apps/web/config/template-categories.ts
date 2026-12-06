import {
  IconBrain,
  IconBriefcase,
  IconBuildingStore,
  IconCalendarClock,
  IconCalendarEvent,
  IconChartBar,
  IconForms,
  IconHeartbeat,
  IconHome2,
  IconMessageDots,
  IconUsersGroup,
} from "@tabler/icons-react";

/**
 * Template categories. To add or remove one: edit this list, the two category enums in
 * packages/services/forms/model.ts and packages/trpc/server/routes/form/model.ts,
 * then put templates in packages/database/templates.
 */
export const TEMPLATE_CATEGORIES = [
  {
    id: "SURVEYS",
    label: "Surveys & research",
    description: "Employee pulse checks and customer research",
    icon: IconChartBar,
    badgeClass: "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/25",
  },
  {
    id: "FEEDBACK",
    label: "Feedback",
    description: "Customer satisfaction and guest reviews",
    icon: IconMessageDots,
    badgeClass: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/25",
  },
  {
    id: "EVENTS",
    label: "Events & RSVPs",
    description: "Weddings, conferences and workshops",
    icon: IconCalendarEvent,
    badgeClass: "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/25",
  },
  {
    id: "APPLICATIONS",
    label: "Jobs & applications",
    description: "Job and internship applications",
    icon: IconBriefcase,
    badgeClass: "bg-purple-500/10 text-purple-700 dark:text-purple-400 border-purple-500/25",
  },
  {
    id: "BUSINESS",
    label: "Leads & sales",
    description: "Quote requests and product demos",
    icon: IconBuildingStore,
    badgeClass: "bg-orange-500/10 text-orange-700 dark:text-orange-400 border-orange-500/25",
  },
  {
    id: "BOOKINGS",
    label: "Bookings",
    description: "Reservations and appointments",
    icon: IconCalendarClock,
    badgeClass: "bg-pink-500/10 text-pink-700 dark:text-pink-400 border-pink-500/25",
  },
  {
    id: "HEALTH",
    label: "Health & wellness",
    description: "Clinic intake and fitness signups",
    icon: IconHeartbeat,
    badgeClass: "bg-sky-500/10 text-sky-700 dark:text-sky-400 border-sky-500/25",
  },
  {
    id: "REAL_ESTATE",
    label: "Real estate",
    description: "Viewings and rental applications",
    icon: IconHome2,
    badgeClass: "bg-teal-500/10 text-teal-700 dark:text-teal-400 border-teal-500/25",
  },
  {
    id: "HR",
    label: "HR & team",
    description: "Leave requests and new hire onboarding",
    icon: IconUsersGroup,
    badgeClass: "bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 border-indigo-500/25",
  },
  {
    id: "QUIZZES",
    label: "Quizzes",
    description: "Skills checks and personality quizzes",
    icon: IconBrain,
    badgeClass: "bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-500/25",
  },
  {
    id: "GENERAL",
    label: "Contact & support",
    description: "Contact forms and support tickets",
    icon: IconForms,
    badgeClass: "bg-muted text-muted-foreground border-border/70",
  },
] as const;

export function getTemplateCategory(id?: string | null) {
  const key = id?.toUpperCase() || "GENERAL";
  return (
    TEMPLATE_CATEGORIES.find((c) => c.id === key) ??
    TEMPLATE_CATEGORIES[TEMPLATE_CATEGORIES.length - 1]!
  );
}
