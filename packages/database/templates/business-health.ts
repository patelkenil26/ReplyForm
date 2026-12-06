import { q, type TemplateDefinition } from "./types";

export const BUSINESS_AND_HEALTH: TemplateDefinition[] = [
  {
    title: "Free Quote Request",
    category: "BUSINESS",
    description:
      "Qualify service leads before the first call: what they need, budget, timeline and how to reach them.",
    theme: "velvet-charcoal",
    submitButtonText: "Get my free quote",
    estimatedTime: "2 minutes",
    welcome: {
      title: "Get a quote within 24 hours",
      description:
        "Tell us about your project and we will send a clear, no-pressure estimate. There is no cost and no obligation.",
      button: "Start my quote",
    },
    thankYou: {
      title: "Request received",
      description:
        "Thanks. One of our team will review your details and email your quote within 24 hours. We may call to clarify a point.",
    },
    fields: [
      q.text("Your name", true),
      q.email("Email", true),
      q.phone("Phone", true, { placeholder: "+91 98765 43210" }),
      q.select(
        "What do you need?",
        [
          "New website",
          "Website redesign",
          "Mobile app",
          "Branding and logo",
          "Marketing campaign",
          "Something else",
        ],
        true,
      ),
      q.long("Tell us about the project", true, {
        placeholder: "What is it for, who is it for, and what does success look like?",
      }),
      q.radio(
        "Budget range",
        ["Under $1,000", "$1,000 to $5,000", "$5,000 to $15,000", "$15,000+", "Not sure yet"],
        true,
      ),
      q.radio(
        "When do you want to start?",
        ["This week", "Within a month", "In 2 to 3 months", "Just exploring"],
        true,
      ),
      q.url("Your website or social page", false, { placeholder: "https://" }),
      q.radio("Best way to reach you", ["Email", "Phone call", "WhatsApp"], false),
    ],
  },
  {
    title: "Book a Product Demo",
    category: "BUSINESS",
    description:
      "Turn interest into a booked call: company size, use case and a preferred time, all in one short form.",
    theme: "midnight-indigo",
    submitButtonText: "Request my demo",
    estimatedTime: "2 minutes",
    welcome: {
      title: "See it working for your team",
      description:
        "Book a 30 minute walkthrough. We will tailor the demo to your use case so you only see what matters.",
      button: "Book a demo",
    },
    thankYou: {
      title: "Demo requested",
      description:
        "We will confirm a time by email within one working day. Come with your toughest questions.",
    },
    fields: [
      q.text("Full name", true),
      q.email("Work email", true, { placeholder: "you@company.com" }),
      q.text("Company", true),
      q.text("Your role", true, { placeholder: "e.g. Head of Operations" }),
      q.radio("Company size", ["1 to 10", "11 to 50", "51 to 200", "201 to 1,000", "1,000+"], true),
      q.check(
        "What do you want to solve?",
        [
          "Collect leads",
          "Run surveys",
          "Onboard customers",
          "Handle support requests",
          "Internal requests",
        ],
        true,
      ),
      q.long("Anything specific you want to see?", false),
      q.date("Preferred date", false),
      q.radio("Preferred time", ["Morning", "Afternoon", "Evening"], false),
    ],
  },
  {
    title: "New Patient Registration",
    category: "HEALTH",
    description:
      "A calm intake form for clinics: contact details, reason for the visit and a preferred appointment slot.",
    theme: "sky-clinic",
    submitButtonText: "Register as a patient",
    estimatedTime: "3 minutes",
    welcome: {
      title: "Welcome to our clinic",
      description:
        "Register once and save time at your first visit. This form is not for emergencies. In an emergency, call your local emergency number.",
      button: "Begin registration",
    },
    thankYou: {
      title: "You are registered",
      description:
        "Thank you. The front desk will confirm your appointment by phone or email. Please bring any past reports to your visit.",
    },
    fields: [
      q.text("Full name", true),
      q.date("Date of birth", true),
      q.radio("Gender", ["Female", "Male", "Other", "Prefer not to say"], false),
      q.phone("Phone number", true, { placeholder: "+91 98765 43210" }),
      q.email("Email address", false),
      q.select(
        "Reason for your visit",
        [
          "General check-up",
          "Follow-up visit",
          "New concern",
          "Vaccination",
          "Lab or test review",
          "Other",
        ],
        true,
      ),
      q.long("Briefly describe your concern", false, {
        description: "Please do not share card or bank details here",
      }),
      q.date("Preferred appointment date", true),
      q.radio("Preferred time", ["Morning", "Afternoon", "Evening"], true),
      q.yesNo("Do you have health insurance?", true),
      q.long("Allergies or current medicines", false, {
        placeholder: "Write none if not applicable",
      }),
    ],
  },
  {
    title: "Fitness Trial Class Signup",
    category: "HEALTH",
    description:
      "Fill your studio with first-timers: goals, experience level, preferred class and a time that works.",
    theme: "emerald-forest",
    submitButtonText: "Book my free class",
    estimatedTime: "2 minutes",
    welcome: {
      title: "Your first class is on us",
      description:
        "Try any class free. Tell us your goals and we will make sure the trainer is ready for you.",
      button: "Claim my free class",
    },
    thankYou: {
      title: "You are booked in",
      description:
        "We will message you to confirm your slot. Bring a water bottle and a towel. No experience needed.",
    },
    fields: [
      q.text("Your name", true),
      q.phone("WhatsApp number", true, { placeholder: "+91 98765 43210" }),
      q.email("Email", false),
      q.select(
        "Which class do you want to try?",
        ["Strength training", "Yoga", "HIIT", "Zumba", "Pilates", "Not sure, suggest one"],
        true,
      ),
      q.check(
        "What are your goals?",
        [
          "Lose weight",
          "Build strength",
          "Flexibility",
          "Stress relief",
          "Stay active",
          "Train for an event",
        ],
        true,
      ),
      q.radio(
        "Your fitness level",
        ["Just starting", "I exercise sometimes", "I train regularly"],
        true,
      ),
      q.date("Preferred date", true),
      q.radio("Preferred time", ["Early morning", "Late morning", "Evening"], true),
      q.yesNo("Any injury or medical condition we should know about?", true),
      q.long("If yes, tell us briefly", false),
    ],
  },
];
