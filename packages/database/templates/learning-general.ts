import { q, type TemplateDefinition } from "./types";

export const LEARNING_AND_GENERAL: TemplateDefinition[] = [
  {
    title: "Digital Marketing Skills Check",
    category: "QUIZZES",
    description:
      "A friendly knowledge check for new marketers. Use the answers to place learners in the right course level.",
    theme: "citron-neon",
    submitButtonText: "Finish the quiz",
    estimatedTime: "4 minutes",
    welcome: {
      title: "Where do you stand in marketing?",
      description:
        "Eight quick questions, no pressure. We use your answers to suggest the right starting point for you.",
      button: "Start the quiz",
    },
    thankYou: {
      title: "Quiz complete",
      description:
        "Thanks for taking it. We will review your answers and email you a recommended learning path within a day.",
    },
    fields: [
      q.text("Your name", true),
      q.email("Email for your results", true),
      q.radio(
        "What does SEO stand for?",
        [
          "Search Engine Optimisation",
          "Social Engagement Outreach",
          "Site Experience Overview",
          "Sales Email Operations",
        ],
        true,
      ),
      q.radio(
        "Which metric shows the share of visitors who leave after one page?",
        ["Click-through rate", "Bounce rate", "Conversion rate", "Impression share"],
        true,
      ),
      q.radio(
        "A good subject line for a newsletter is usually",
        [
          "Very long and detailed",
          "Clear, short and specific",
          "All capital letters",
          "Left empty",
        ],
        true,
      ),
      q.check(
        "Which of these are paid channels?",
        ["Google Ads", "Meta Ads", "Organic search", "Email newsletter", "Influencer sponsorship"],
        true,
        { description: "Select all that apply" },
      ),
      q.radio(
        "What is the first thing to define before running a campaign?",
        ["The colours", "The goal and audience", "The budget only", "The hashtag"],
        true,
      ),
      q.rating("How confident are you running a campaign alone today?", true),
      q.long("Which marketing topic do you most want to learn?", false),
    ],
  },
  {
    title: "Which Career Path Fits You?",
    category: "QUIZZES",
    description:
      "A lead-friendly personality quiz that matches people to a path and collects their email at the end.",
    theme: "velvet-charcoal",
    submitButtonText: "Show me my path",
    estimatedTime: "3 minutes",
    welcome: {
      title: "Find the career that fits how you think",
      description:
        "Answer seven honest questions about how you like to work. We will match you with a path and what to learn first.",
      button: "Take the quiz",
    },
    thankYou: {
      title: "Your path is on its way",
      description:
        "Check your inbox for your match, a simple 30 day starter plan and three free resources picked for you.",
    },
    fields: [
      q.radio(
        "Pick your ideal Saturday",
        [
          "Building something from scratch",
          "Sketching or designing",
          "Analysing a puzzle or data",
          "Organising an event with friends",
        ],
        true,
      ),
      q.radio(
        "When a problem appears you usually",
        [
          "Break it into steps",
          "Try ideas until one works",
          "Look at the numbers",
          "Talk to people first",
        ],
        true,
      ),
      q.radio(
        "You enjoy work that is",
        [
          "Quiet and focused",
          "Visual and creative",
          "Fast and people-heavy",
          "Structured and measurable",
        ],
        true,
      ),
      q.check(
        "Which of these sound exciting?",
        [
          "Writing code",
          "Designing interfaces",
          "Telling a brand story",
          "Running experiments",
          "Leading a team",
        ],
        true,
      ),
      q.radio(
        "Right now you are",
        ["A student", "Early in my career", "Switching careers", "Returning after a break"],
        true,
      ),
      q.rating("How much time can you give to learning each week?", true, {
        description: "1 is under an hour, 5 is more than ten hours",
      }),
      q.text("First name", true),
      q.email("Email to receive your result", true),
    ],
  },
  {
    title: "Contact Us",
    category: "GENERAL",
    description:
      "The contact form every website needs: clear topic, an easy message box and a reply promise you can keep.",
    theme: "clean-minimal-light",
    submitButtonText: "Send message",
    estimatedTime: "1 minute",
    welcome: {
      title: "Say hello",
      description:
        "Questions, ideas or a problem we can fix? Send us a note and a real person will reply within one working day.",
      button: "Write to us",
    },
    thankYou: {
      title: "Message sent",
      description:
        "Thanks for reaching out. We reply within one working day. If it is urgent, mention it in your next message.",
    },
    fields: [
      q.text("Your name", true),
      q.email("Email address", true, { placeholder: "name@example.com" }),
      q.select(
        "What is this about?",
        [
          "A question",
          "Pricing",
          "Partnership",
          "Press",
          "Something is not working",
          "Just saying hi",
        ],
        true,
      ),
      q.long("How can we help?", true, { placeholder: "The more detail, the faster we can help" }),
      q.radio("How would you like us to reply?", ["Email", "Phone call", "WhatsApp"], false),
      q.phone("Phone number", false, { description: "Only if you chose call or WhatsApp" }),
    ],
  },
  {
    title: "Customer Support Request",
    category: "GENERAL",
    description:
      "Collect support tickets with the details your team needs: product, urgency, steps and what the customer expected.",
    theme: "ocean-cyan",
    submitButtonText: "Create my ticket",
    estimatedTime: "2 minutes",
    welcome: {
      title: "Tell us what went wrong",
      description:
        "Share the details below so we can solve it on the first reply. Urgent issues are picked up first.",
      button: "Open a ticket",
    },
    thankYou: {
      title: "Your ticket is in",
      description:
        "We have received your request. You will get an email with updates, and urgent issues are answered within four hours.",
    },
    fields: [
      q.text("Your name", true),
      q.email("Account email", true, { description: "The email you use with us" }),
      q.select(
        "What do you need help with?",
        [
          "Billing",
          "Login or account",
          "Bug or error",
          "How do I do something",
          "Feature request",
          "Other",
        ],
        true,
      ),
      q.radio(
        "How urgent is it?",
        [
          "Low, whenever you can",
          "Normal",
          "High, it blocks my work",
          "Critical, my business is down",
        ],
        true,
      ),
      q.long("What happened?", true, { placeholder: "Describe the problem in a few sentences" }),
      q.long("What did you expect to happen?", false),
      q.long("Steps to reproduce", false, {
        placeholder: "1. Go to... 2. Click... 3. See the error",
      }),
      q.url("Link to the page with the problem", false, { placeholder: "https://" }),
    ],
  },
];
