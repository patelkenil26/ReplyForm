import { q, type TemplateDefinition } from "./types";

export const BOOKINGS_PROPERTY_HR: TemplateDefinition[] = [
  {
    title: "Restaurant Table Reservation",
    category: "BOOKINGS",
    description:
      "Take reservations without phone tag: party size, date and time, seating and any celebration details.",
    theme: "royal-gold",
    submitButtonText: "Request my table",
    estimatedTime: "1 minute",
    welcome: {
      title: "Reserve your table",
      description:
        "Tell us when you would like to dine and we will confirm by message. For parties over ten, please call us.",
      button: "Book a table",
    },
    thankYou: {
      title: "Table requested",
      description:
        "We will confirm your booking by message shortly. Your table is held for 15 minutes after your reserved time.",
    },
    fields: [
      q.text("Name for the booking", true),
      q.phone("Phone number", true, { placeholder: "+91 98765 43210" }),
      q.date("Date", true),
      q.time("Time", true),
      q.select("Number of guests", ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"], true),
      q.radio(
        "Seating preference",
        ["No preference", "Indoor", "Outdoor", "Bar or counter", "Private corner"],
        false,
      ),
      q.select(
        "Is it a special occasion?",
        ["No", "Birthday", "Anniversary", "Business dinner", "Celebration"],
        false,
      ),
      q.long("Dietary needs or requests", false, {
        placeholder: "Allergies, high chair, cake arrangement",
      }),
    ],
  },
  {
    title: "Salon & Spa Appointment",
    category: "BOOKINGS",
    description:
      "Let clients book the service they want, with their preferred stylist and a time that suits them.",
    theme: "ivory-rose",
    submitButtonText: "Book my appointment",
    estimatedTime: "1 minute",
    welcome: {
      title: "Time to treat yourself",
      description:
        "Choose your service and a time that works. We will confirm your appointment by message.",
      button: "Book now",
    },
    thankYou: {
      title: "Appointment requested",
      description:
        "We will confirm your slot shortly. Please arrive ten minutes early, and message us if you need to reschedule.",
    },
    fields: [
      q.text("Your name", true),
      q.phone("Phone number", true, { placeholder: "+91 98765 43210" }),
      q.check(
        "Which services would you like?",
        [
          "Haircut and styling",
          "Hair colour",
          "Facial",
          "Manicure and pedicure",
          "Massage",
          "Bridal package",
        ],
        true,
      ),
      q.radio("Preferred stylist", ["No preference", "Senior stylist", "Junior stylist"], false),
      q.date("Preferred date", true),
      q.radio("Preferred time", ["Morning", "Afternoon", "Evening"], true),
      q.yesNo("Is this your first visit?", true),
      q.long("Anything we should know?", false, {
        placeholder: "Sensitive skin, allergies, inspiration, a reference photo link",
      }),
    ],
  },
  {
    title: "Property Viewing Request",
    category: "REAL_ESTATE",
    description:
      "Capture serious buyer and tenant enquiries: property, budget, timeline and a slot for the site visit.",
    theme: "ocean-cyan",
    submitButtonText: "Request a viewing",
    estimatedTime: "2 minutes",
    welcome: {
      title: "See the property in person",
      description:
        "Pick a time and we will arrange a visit with one of our agents. Viewings are free and take around 30 minutes.",
      button: "Book a viewing",
    },
    thankYou: {
      title: "Viewing requested",
      description:
        "An agent will call you to confirm the time. Please carry a photo ID for the visit.",
    },
    fields: [
      q.text("Your name", true),
      q.phone("Phone number", true, { placeholder: "+91 98765 43210" }),
      q.email("Email", false),
      q.text("Property you are interested in", true, {
        placeholder: "Listing name, address or reference number",
      }),
      q.radio("Are you looking to", ["Buy", "Rent", "Just browsing"], true),
      q.radio(
        "Your budget",
        [
          "Under 50 lakh",
          "50 lakh to 1 crore",
          "1 to 2 crore",
          "Above 2 crore",
          "Rent: under 30k",
          "Rent: 30k and above",
        ],
        true,
      ),
      q.date("Preferred viewing date", true),
      q.radio("Preferred time", ["Morning", "Afternoon", "Evening"], true),
      q.radio(
        "When do you plan to decide?",
        ["This month", "In 1 to 3 months", "Later this year", "Not sure"],
        false,
      ),
      q.long("Anything specific you are looking for?", false),
    ],
  },
  {
    title: "Rental Application",
    category: "REAL_ESTATE",
    description:
      "Collect what a landlord needs to shortlist tenants: household, income range, move-in date and references.",
    theme: "velvet-charcoal",
    submitButtonText: "Submit rental application",
    estimatedTime: "4 minutes",
    welcome: {
      title: "Apply to rent this home",
      description:
        "Answer a few questions so the owner can shortlist quickly. Please do not share ID numbers or bank details in this form.",
      button: "Start application",
    },
    thankYou: {
      title: "Application submitted",
      description:
        "The owner will review applications within three days and contact shortlisted tenants for the next step.",
    },
    fields: [
      q.text("Full name", true),
      q.email("Email", true),
      q.phone("Phone number", true),
      q.text("Property address you are applying for", true),
      q.date("Preferred move-in date", true),
      q.select("Number of people who will live here", ["1", "2", "3", "4", "5 or more"], true),
      q.radio(
        "Employment status",
        ["Salaried", "Self-employed", "Student", "Retired", "Other"],
        true,
      ),
      q.radio(
        "Monthly household income",
        ["Under 30k", "30k to 60k", "60k to 1 lakh", "Above 1 lakh"],
        true,
      ),
      q.yesNo("Do you have pets?", true),
      q.text("Current city and reason for moving", false),
      q.text("Name and phone of one reference", false, {
        description: "A previous landlord or employer",
      }),
    ],
  },
  {
    title: "Leave Request",
    category: "HR",
    description:
      "Replace chat messages with a tidy leave request: type, dates, handover and who covers.",
    theme: "clean-minimal-light",
    submitButtonText: "Submit leave request",
    estimatedTime: "1 minute",
    welcome: {
      title: "Request time off",
      description:
        "Fill in your dates and handover details. Your manager gets it instantly and will respond within one working day.",
      button: "Request leave",
    },
    thankYou: {
      title: "Request submitted",
      description:
        "Your manager has been notified. You will hear back within one working day. Please finish your handover before you leave.",
    },
    fields: [
      q.text("Employee name", true),
      q.email("Work email", true),
      q.select(
        "Team",
        ["Engineering", "Design", "Sales", "Marketing", "Operations", "Support", "HR"],
        true,
      ),
      q.radio(
        "Leave type",
        ["Casual leave", "Sick leave", "Annual leave", "Parental leave", "Unpaid leave"],
        true,
      ),
      q.date("First day of leave", true),
      q.date("Last day of leave", true),
      q.radio("Is this a half day?", ["No", "First half", "Second half"], true),
      q.text("Who will cover for you?", false, { placeholder: "Name of teammate" }),
      q.long("Handover notes or reason", false, {
        placeholder: "Pending tasks, links, anything the team needs",
      }),
      q.yesNo("Will you be reachable in an emergency?", true),
    ],
  },
  {
    title: "New Hire Onboarding Details",
    category: "HR",
    description:
      "Gather everything before day one: preferred name, equipment, dietary needs and emergency contact.",
    theme: "sky-clinic",
    submitButtonText: "Complete my onboarding",
    estimatedTime: "3 minutes",
    welcome: {
      title: "Welcome to the team",
      description:
        "A few details help us have your desk, laptop and accounts ready on day one. It only takes a few minutes.",
      button: "Get started",
    },
    thankYou: {
      title: "You are all set",
      description:
        "Thanks. Your laptop and accounts will be ready on your first day. Your buddy will message you the evening before.",
    },
    fields: [
      q.text("Full legal name", true),
      q.text("Name you like to be called", false, { placeholder: "e.g. Riya" }),
      q.email("Personal email", true, {
        description: "For documents before your work email is ready",
      }),
      q.phone("Mobile number", true),
      q.date("Your joining date", true),
      q.radio("Laptop preference", ["Windows", "Mac", "Linux"], true),
      q.select("T-shirt size", ["XS", "S", "M", "L", "XL", "XXL"], false),
      q.radio(
        "Food preference for team lunches",
        ["Vegetarian", "Non-vegetarian", "Vegan", "No preference"],
        false,
      ),
      q.text("Emergency contact name and relation", true),
      q.phone("Emergency contact number", true),
      q.long("Anything that would make your first week easier?", false),
    ],
  },
];
