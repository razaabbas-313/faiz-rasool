/**
 * Everything about the advisor lives here.
 * Any field left as "" is hidden on the site (no fake buttons or placeholders).
 */
export const agent = {
  name: "Faiz Rasool",
  shortName: "Faiz", // used where space is tight
  initials: "FR",
  role: "Life Insurance & Tayyab Takaful Advisor",
  roleShort: "Insurance & Takaful Advisor",
  designation: "", // job title printed on the policy illustration; empty = role above

  verifiedAffiliation: "", // only once confirmed with State Life

  whatsapp: "923068687309", // international digits only
  phone: "+92 306 8687309",
  phone2: "+92 306 6739544",
  email: "faizrasoolfr75@gmail.com",
  officeLocation: "",

  photo: "", // put the file in /public and write e.g. "/faiz.jpg"
  stateLifeLogo: "/state-life-logo.png",

  bio: [
    "Faiz Rasool helps Pakistani families think through life insurance and Tayyab Takaful options in plain language.",
    "Every consultation has one aim: that you understand your options, ask the right questions and see official product information before you decide.",
  ],

  services: [
    { id: "family", icon: "shield", title: "Family Protection", topic: "Family protection", article: "a1",
      text: "How would your household manage if your income stopped?" },
    { id: "education", icon: "cap", title: "Children's Education & Marriage", topic: "Child education & marriage planning", article: "a2",
      text: "Set money aside for the milestones you already know are coming." },
    { id: "savings", icon: "coins", title: "Long-Term Savings", topic: "Long-term savings", article: "a4",
      text: "A regular habit that combines protection with saving." },
    { id: "retirement", icon: "sunset", title: "Retirement", topic: "Retirement planning", article: "a4",
      text: "Plan the years after your working income ends." },
    { id: "takaful", icon: "handshake", title: "Tayyab Takaful", topic: "Tayyab Takaful", article: "a3",
      text: "Shariah-compliant, cooperative family protection." },
  ],

  // ---- Faiz Rasool's book. Set to null to remove the section. Empty fields are hidden. ----
  book: {
    title: "پیشہ ورانہ سیلز",
    titleEnglish: "Professional Sales",
    subtitle: "20 عملی اصول اور کامیابی کا مکمل روڈ میپ",
    cover: "/book.jpg", // picture of the book in /public
    price: 0,        // in rupees; 0 = "Ask for the price"
    delivery: "",    // e.g. "Delivery across Pakistan in 3 to 5 days"
    language: "Urdu",
    pages: 0,
    description: "An Urdu book by Faiz Rasool on professional sales: 20 practical principles and a complete roadmap to success.",
    highlights: [],  // e.g. ["What a nominee is", "How claims work"]
  },

  siteTitle: "Faiz Rasool | Life Insurance & Tayyab Takaful Advisor",
  siteDescription: "Calculate an approximate premium, explore family protection and Tayyab Takaful plans, and request a free consultation with Faiz Rasool.",
  siteUrl: "",
  theme: { navy: "#004fb6" }, // browser toolbar colour
  privacyNote: "Details you type here stay in your browser and are only used to prepare a message that you choose to send.",
};

/** Official State Life links, read from statelife.com.pk on 30 Nov 2026. Re-verify before launch. */
export const official = {
  site: "https://www.statelife.com.pk/en",
  takafulCategory: "https://www.statelife.com.pk/en/productcategory/takaful-products",
  premiumCalculator: "https://statelife.com.pk/en/premium-calculator",
  contact: "https://www.statelife.com.pk/en/page/contacts-us",
  support: "https://statelife.com.pk/en/support",
  helpline: { display: "051-111-777-542", tel: "+92051111777542" },
  established: "1972",
  productList: "https://www.statelife.com.pk/en/productlist/",
  policyLogin: "https://www.statelife.com.pk/en/login",
  epay: "https://epay.statelife.com.pk/ords/dgpay/r/digital-payments/epay-new-page",
  complaints: "https://complaints.statelife.com.pk/",
};
