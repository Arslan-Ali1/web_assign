/**
 * Shared sample catalogue and business-rule configuration for ArslanAli Portfolio.
 *
 * Let R be the last digit of the student's roll number.
 * Update ROLL_LAST_DIGIT below if your roll number ends in a different digit;
 * all derived rules (discount rate, service charge, and max quantity cap)
 * update automatically across the application.
 */

const ROLL_LAST_DIGIT = 5;

const BUSINESS_RULES = {
  rollLastDigit: ROLL_LAST_DIGIT,
  discountRatePercent: 5 + ROLL_LAST_DIGIT, // 10% when R = 5
  discountMinDistinctItems: 3,
  serviceChargePkr: 100 + 20 * ROLL_LAST_DIGIT, // PKR 200 when R = 5
  maxQuantityCap: 2 + ROLL_LAST_DIGIT, // 7 when R = 5
  maxPlanTotalUnits: 15 // Additional rule: Studio Workload Cap across entire plan
};

/**
 * Nine original personal-portfolio services across three categories.
 * Every record uses a unique ID, name, category, unit price (PKR),
 * available capacity, and short description.
 */
const SERVICE_CATALOGUE = [
  {
    id: "SVC-101",
    name: "Landing Page Wireframe",
    category: "Design & UI",
    price: 2500,
    capacity: 4,
    description: "Structured wireframe layout and user flow for a focused single-page launch."
  },
  {
    id: "SVC-102",
    name: "Custom UI Component Kit",
    category: "Design & UI",
    price: 4000,
    capacity: 8,
    description: "Reusable buttons, cards, badges, and typography tokens matched to your brand."
  },
  {
    id: "SVC-103",
    name: "Mobile Prototype Screens",
    category: "Design & UI",
    price: 3200,
    capacity: 6,
    description: "Responsive mobile screen mockups tailored for 375px and tablet breakpoints."
  },
  {
    id: "SVC-201",
    name: "Responsive Section Build",
    category: "Frontend Development",
    price: 4500,
    capacity: 10,
    description: "Semantic HTML5 and Flexbox/Grid section built cleanly from approved layouts."
  },
  {
    id: "SVC-202",
    name: "Interactive DOM Module",
    category: "Frontend Development",
    price: 5500,
    capacity: 9,
    description: "Dynamic filtering, live calculations, and form validation in vanilla JavaScript."
  },
  {
    id: "SVC-203",
    name: "Multi-Page Portfolio Setup",
    category: "Frontend Development",
    price: 8500,
    capacity: 3,
    description: "Complete multi-page static website architecture with shared navigation and styling."
  },
  {
    id: "SVC-301",
    name: "Speed & Asset Optimization",
    category: "Optimization & Care",
    price: 2000,
    capacity: 12,
    description: "Image compression, clean CSS organization, and fast first-paint tuning."
  },
  {
    id: "SVC-302",
    name: "SEO & Semantic Audit",
    category: "Optimization & Care",
    price: 1800,
    capacity: 7,
    description: "Heading hierarchy, meta tags, accessible labels, and W3C markup validation."
  },
  {
    id: "SVC-303",
    name: "Deployment & Hosting Check",
    category: "Optimization & Care",
    price: 1500,
    capacity: 5,
    description: "Pre-launch link verification, favicon check, and static hosting setup."
  }
];
