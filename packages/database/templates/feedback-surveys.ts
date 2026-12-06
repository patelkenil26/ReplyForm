import { q, type TemplateDefinition } from "./types";

export const FEEDBACK_AND_SURVEYS: TemplateDefinition[] = [
  {
    title: "Customer Satisfaction Survey",
    category: "FEEDBACK",
    description:
      "Find out how customers really feel after a purchase: satisfaction, support quality and what to fix first.",
    theme: "citrus-fresh",
    submitButtonText: "Send my feedback",
    estimatedTime: "2 minutes",
    welcome: {
      title: "How did we do?",
      description:
        "Your answers go straight to the team and decide what we improve next. It takes about two minutes.",
      button: "Share feedback",
    },
    thankYou: {
      title: "Thank you, we are listening",
      description:
        "Every response is read by a real person. If you asked us to get in touch, expect a reply within two working days.",
    },
    fields: [
      q.rating("How satisfied are you with your recent experience?", true, {
        description: "1 is very unhappy, 5 is delighted",
      }),
      q.radio(
        "How likely are you to recommend us to a friend or colleague?",
        ["Definitely", "Probably", "Not sure", "Probably not", "Definitely not"],
        true,
      ),
      q.check(
        "What did you like most?",
        [
          "Product quality",
          "Value for money",
          "Delivery speed",
          "Customer support",
          "Ease of ordering",
          "Packaging",
        ],
        false,
        { description: "Pick as many as you like" },
      ),
      q.radio(
        "How easy was it to get what you needed?",
        ["Very easy", "Easy", "Neutral", "Difficult", "Very difficult"],
        true,
      ),
      q.rating("How would you rate our customer support?", false, {
        description: "Skip this if you did not contact support",
      }),
      q.long("What is one thing we could do better?", false, {
        placeholder: "Be as honest as you like. We can take it.",
      }),
      q.yesNo("May we contact you about your feedback?", true),
      q.email("Your email", false, {
        description: "Only needed if you answered yes above",
        placeholder: "name@example.com",
      }),
    ],
  },
  {
    title: "Restaurant Guest Feedback",
    category: "FEEDBACK",
    description:
      "A warm, quick card for diners to rate food, service and ambience, and tell you what made the visit.",
    theme: "sand-terracotta",
    submitButtonText: "Send to the team",
    estimatedTime: "1 minute",
    welcome: {
      title: "Thank you for dining with us",
      description:
        "Tell us how your meal was. Your notes go to the kitchen and floor team, and we read every one.",
      button: "Rate my visit",
    },
    thankYou: {
      title: "Thank you, see you soon",
      description:
        "Your feedback has reached the kitchen and the floor team. We hope to welcome you back at the table soon.",
    },
    fields: [
      q.rating("How was the food?", true),
      q.rating("How was the service?", true),
      q.rating("How was the ambience?", true),
      q.radio(
        "How was the value for money?",
        ["Great value", "Fair", "A little expensive", "Too expensive"],
        true,
      ),
      q.select("What brought you in today?", [
        "Casual meal",
        "Date night",
        "Family outing",
        "Birthday or celebration",
        "Business lunch",
        "Takeaway or delivery",
      ]),
      q.text("Which dish did you love most?", false, { placeholder: "e.g. Butter chicken" }),
      q.long("Anything we should improve?", false, {
        placeholder: "Wait time, taste, cleanliness, anything at all",
      }),
      q.yesNo("Would you come back?", true),
      q.email("Email for a thank-you offer", false, {
        description: "Optional. We will send you a voucher for your next visit.",
        placeholder: "name@example.com",
      }),
    ],
  },
  {
    title: "Employee Pulse Survey",
    category: "SURVEYS",
    description:
      "A short, honest check-in on workload, growth and team health. Leave contact fields out to keep it anonymous.",
    theme: "sage-garden",
    submitButtonText: "Submit anonymously",
    estimatedTime: "3 minutes",
    welcome: {
      title: "A quick pulse check",
      description:
        "This survey is anonymous. Answer honestly, because the team lead reads results as a group, never by person.",
      button: "Begin",
    },
    thankYou: {
      title: "Thank you for being honest",
      description:
        "Results are shared with the whole team next month, along with the three things we will act on first.",
    },
    fields: [
      q.radio(
        "I would recommend this company as a great place to work",
        ["Strongly agree", "Agree", "Neutral", "Disagree", "Strongly disagree"],
        true,
      ),
      q.rating("How manageable is your current workload?", true, {
        description: "1 is overwhelming, 5 is just right",
      }),
      q.radio(
        "I know what is expected of me each week",
        ["Strongly agree", "Agree", "Neutral", "Disagree", "Strongly disagree"],
        true,
      ),
      q.radio(
        "I get useful feedback from my manager",
        ["Always", "Often", "Sometimes", "Rarely", "Never"],
        true,
      ),
      q.radio(
        "I can see a path to grow here",
        ["Strongly agree", "Agree", "Neutral", "Disagree", "Strongly disagree"],
        true,
      ),
      q.check(
        "What would improve your week the most?",
        [
          "Fewer meetings",
          "Clearer priorities",
          "Better tools",
          "More flexibility",
          "Recognition",
          "Learning budget",
        ],
        false,
      ),
      q.select("Which team are you on?", [
        "Engineering",
        "Design",
        "Sales",
        "Marketing",
        "Operations",
        "Support",
        "Other",
      ]),
      q.long("Anything else leadership should hear?", false, {
        placeholder: "Good or bad, it helps",
      }),
    ],
  },
  {
    title: "Customer Needs Research Survey",
    category: "SURVEYS",
    description:
      "Learn who your customers are, what they struggle with and what they would pay for before you build.",
    theme: "ocean-cyan",
    submitButtonText: "Send my answers",
    estimatedTime: "4 minutes",
    welcome: {
      title: "Help us build the right thing",
      description:
        "We are researching real problems before building. Your answers shape what we make, and as thanks you get early access.",
      button: "Start the survey",
    },
    thankYou: {
      title: "You just shaped our roadmap",
      description:
        "Thanks for the detail. If you left your email we will invite you to try the first version before anyone else.",
    },
    fields: [
      q.select(
        "Which best describes you?",
        [
          "Founder or business owner",
          "Freelancer or consultant",
          "Marketing or growth",
          "Product or engineering",
          "Operations",
          "Student",
          "Other",
        ],
        true,
      ),
      q.radio(
        "How often do you run into this problem?",
        ["Every day", "A few times a week", "A few times a month", "Rarely"],
        true,
      ),
      q.long("Describe the last time it happened", true, {
        placeholder: "What were you trying to do, and what got in the way?",
      }),
      q.check(
        "What do you use today to solve it?",
        [
          "Spreadsheets",
          "Email and chat",
          "Paid software",
          "Free tools",
          "A person on my team",
          "Nothing",
        ],
        true,
      ),
      q.rating("How frustrating is the current way?", true, {
        description: "1 is no problem, 5 is a daily headache",
      }),
      q.radio(
        "What would you pay monthly for a tool that fixes it?",
        ["Nothing", "Up to $10", "$10 to $30", "$30 to $100", "More than $100"],
        true,
      ),
      q.yesNo("Can we invite you to a 20 minute chat?", true),
      q.email("Email for early access", false, { placeholder: "name@example.com" }),
    ],
  },
];
