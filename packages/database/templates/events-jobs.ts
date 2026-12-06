import { q, type TemplateDefinition } from "./types";

export const EVENTS_AND_JOBS: TemplateDefinition[] = [
  {
    title: "Wedding RSVP",
    category: "EVENTS",
    description:
      "A graceful RSVP for your guests: attendance, meal choice, plus-ones and a note for the couple.",
    theme: "sage-garden",
    submitButtonText: "Send my RSVP",
    estimatedTime: "1 minute",
    welcome: {
      title: "You are invited to celebrate with us",
      description:
        "Please let us know if you can join us. Kindly reply before the date mentioned on your invitation so we can plan every seat.",
      button: "RSVP now",
    },
    thankYou: {
      title: "We cannot wait to see you",
      description:
        "Your reply is saved. If your plans change, just fill this form again and we will update your response.",
    },
    fields: [
      q.text("Your full name", true, { placeholder: "As on your invitation" }),
      q.email("Email address", true, {
        description: "We will send the venue and timing details here",
        placeholder: "name@example.com",
      }),
      q.radio("Will you be joining us?", ["Joyfully accepts", "Regretfully declines"], true),
      q.select("How many guests are coming with you, including you?", [
        "1",
        "2",
        "3",
        "4",
        "5 or more",
      ]),
      q.check(
        "Which events will you attend?",
        ["Mehendi", "Sangeet", "Wedding ceremony", "Reception dinner"],
        false,
      ),
      q.radio("Meal preference", ["Vegetarian", "Non-vegetarian", "Vegan", "Jain"], true),
      q.long("Allergies or special requirements", false, {
        placeholder: "Dietary needs, wheelchair access, a high chair for a little one",
      }),
      q.yesNo("Do you need help with stay or travel?", false),
      q.long("A note for the couple", false, {
        placeholder: "Wishes, a memory, or your favourite song to dance to",
      }),
    ],
  },
  {
    title: "Conference & Workshop Registration",
    category: "EVENTS",
    description:
      "Register attendees for a conference or workshop: ticket type, sessions, dietary needs and how they heard of you.",
    theme: "midnight-indigo",
    submitButtonText: "Reserve my seat",
    estimatedTime: "2 minutes",
    welcome: {
      title: "Reserve your seat",
      description:
        "Seats are limited. Complete this short form and we will email your confirmation and joining details.",
      button: "Register",
    },
    thankYou: {
      title: "You are in. See you there",
      description:
        "Check your inbox for the confirmation and the schedule. Add the date to your calendar so you do not miss it.",
    },
    fields: [
      q.text("Full name", true),
      q.email("Work email", true, { placeholder: "you@company.com" }),
      q.phone("Phone number", false, { placeholder: "+91 98765 43210" }),
      q.text("Company or college", true),
      q.text("Job title", false, { placeholder: "e.g. Product designer" }),
      q.radio(
        "Ticket type",
        ["General admission", "Student", "Workshop add-on", "Group of 5 or more"],
        true,
      ),
      q.check(
        "Which sessions interest you?",
        ["Keynote", "Hands-on workshop", "Panel discussion", "Networking lunch", "Demo hour"],
        true,
      ),
      q.radio("Food preference", ["Vegetarian", "Non-vegetarian", "Vegan", "No lunch"], true),
      q.select("How did you hear about us?", [
        "Social media",
        "Friend or colleague",
        "Email newsletter",
        "Search",
        "Previous event",
        "Other",
      ]),
      q.long("Anything we should know to make it accessible for you?", false),
    ],
  },
  {
    title: "Job Application",
    category: "APPLICATIONS",
    description:
      "A clean first-round application: contact details, experience, links to work and a short pitch.",
    theme: "lavender-mist",
    submitButtonText: "Submit application",
    estimatedTime: "5 minutes",
    welcome: {
      title: "Join our team",
      description:
        "Tell us a little about yourself and your work. Every application is read by a person, and we reply to everyone within a week.",
      button: "Start application",
    },
    thankYou: {
      title: "Application received",
      description:
        "Thank you for applying. Our team will review it and reach out within seven days with next steps, whatever the outcome.",
    },
    fields: [
      q.text("Full name", true),
      q.email("Email address", true, { placeholder: "you@example.com" }),
      q.phone("Phone number", true, { placeholder: "+91 98765 43210" }),
      q.select(
        "Role you are applying for",
        [
          "Frontend developer",
          "Backend developer",
          "Product designer",
          "Marketing executive",
          "Customer success",
          "Other",
        ],
        true,
      ),
      q.radio(
        "Years of relevant experience",
        ["Fresher", "1 to 2 years", "3 to 5 years", "6 to 10 years", "10+ years"],
        true,
      ),
      q.url("Portfolio, GitHub or LinkedIn", true, { placeholder: "https://" }),
      q.radio("Notice period", ["Immediately", "15 days", "30 days", "60 days or more"], true),
      q.number("Expected salary per year", false, { description: "A rough number is fine" }),
      q.long("Why do you want to work with us?", true, {
        placeholder: "Two or three honest sentences are enough",
      }),
      q.long("Tell us about something you built or achieved that you are proud of", true),
      q.yesNo("Are you comfortable working from our office?", true),
    ],
  },
  {
    title: "Internship Application",
    category: "APPLICATIONS",
    description:
      "Screen interns fairly: availability, skills, a project they are proud of and what they want to learn.",
    theme: "sunset-warmth",
    submitButtonText: "Apply for the internship",
    estimatedTime: "4 minutes",
    welcome: {
      title: "Start your career with us",
      description:
        "We hire interns for what they can learn, not for the marks on a page. Tell us what you are curious about.",
      button: "Apply now",
    },
    thankYou: {
      title: "You are on our list",
      description:
        "We review applications every Friday. If your profile fits, we will invite you for a short chat by email.",
    },
    fields: [
      q.text("Full name", true),
      q.email("Email address", true),
      q.phone("Phone number", true),
      q.text("College and course", true, { placeholder: "e.g. B.Tech Computer Science, 3rd year" }),
      q.select(
        "Which internship are you applying for?",
        ["Engineering", "Design", "Content and social", "Sales and outreach", "Operations"],
        true,
      ),
      q.radio(
        "How long can you commit?",
        ["2 months", "3 months", "6 months", "Open to full time after"],
        true,
      ),
      q.date("Earliest start date", true),
      q.check(
        "Skills you are comfortable with",
        ["Writing", "Design tools", "Coding", "Spreadsheets", "Public speaking", "Video editing"],
        false,
      ),
      q.url("Link to your best project or profile", false, { placeholder: "https://" }),
      q.long("What do you want to learn in this internship?", true),
    ],
  },
];
