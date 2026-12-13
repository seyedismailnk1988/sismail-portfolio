/* =========================================================================
   SITE CONFIG — every personal detail, text, asset path and project lives here.
   Edit this file only; index.html and main.js read from it.
   ========================================================================= */
window.SITE = {
  name: { first: "Seyed", last: "Ismail" },
  role: "Product Designer",
  tagline: "Turning ideas into impactful experiences.",
  // Hero row. Items with link: open that contact link (cv downloads, linkedin opens in a new tab).
  capabilities: [
    { icon: "monitor", label: "Product Design & UI/UX" },
    { icon: "cv",      label: "Download CV", link: "cv" },          // opens contact.cv

    { icon: "cube",    label: "3D & Animation" },
    { icon: "linkedin", label: "LinkedIn", link: "linkedin" }   // opens contact.linkedin
  ],

  contact: {
    email: "sismail77@gmail.com",
    linkedin: "https://www.linkedin.com/in/seyed-ismail-nizam-kareem",
    instagram: "https://www.instagram.com/your-handle",   // SAMPLE — replace with your Instagram
    whatsapp: "https://wa.me/971566649673",
    cv: "assets/cv/Seyed_Ismail_Senior_Product_Designer_CV.pdf"
  },
  letsTalk: "#contact",

  /* Contact — the last section. Messages are delivered by FormSubmit to contact.email. */
  contactSection: {
    eyebrow: "Let's capture the next one",
    title: "Contact",
    formEndpoint: "https://formsubmit.co/ajax/sismail77@gmail.com"
  },

  /* ---------------------------------------------------------------------
     THE FILM
     intro: Screen 01 — plays by itself on load; the safelight then flickers every few seconds.
     walk:  Screen 02 — scrubbed by scroll: you walk to the tray and develop the print.
     hang:  Screen 03 — scrubbed by scroll: the print is clipped to the line.
            Its last frame is the interactive darkroom where each print opens a project.
     flow: how far the visitor scrolls for each part, and when text fades in/out.
     focus: object-position that keeps the subject in frame (desktop / mobile).
     --------------------------------------------------------------------- */
  film: {
    intro: { video: "assets/video/01-light.mp4", poster: "assets/video/01-light.jpg", focus: { desktop: "30% 50%", mobile: "27% 50%" },
             lampSwitches: [0.19, 0.40, 0.44, 0.47, 0.51, 0.58] },
    walk:  { video: "assets/video/01b-walk.mp4", frames: { dir: "assets/frames/walk", count: 190, v: 2 }, poster: "assets/video/01b-walk.jpg", focus: { desktop: "50% 50%", mobile: "50% 50%" } },
    hang:  { video: "assets/video/02-hang.mp4", frames: { dir: "assets/frames/hang", count: 190, v: 2 }, poster: "assets/video/02-hang.jpg", focus: { desktop: "50% 50%", mobile: "50% 50%" },
             frame: { width: 1280, height: 720 } },
    /* About + Contact — two more scrubbed clips after the prints.
       aboutOn: true once assets/video/03-wall-v2.mp4 and 04-contact.mp4 are in place. */
    aboutOn: true,
    // the wall clip has the photos, pins and ABOUT label in it from the first frame.
    wall:    { video: "assets/video/03-wall-v2.mp4", frames: { dir: "assets/frames/wall", count: 192, v: 2 },    poster: "assets/video/03-wall-v2.jpg",    focus: { desktop: "50% 50%", mobile: "12% 50%" } },
    // the contact clip has "Let's capture the next one / Contact" printed on the sheet in the video itself
    contact: { video: "assets/video/04-contact-v2.mp4", frames: { dir: "assets/frames/contact", count: 156, v: 2 }, poster: "assets/video/04-contact-v2.jpg", focus: { desktop: "68% 50%", mobile: "50% 50%" } },
    // these clips open on a different spot, so each dissolves in from the previous screen
    blend: { wall: 0.28, contact: 0.26 },
    flickerEvery: 3,   // seconds between safelight flickers on Screen 01
    softFlicker: [2.6, 5.2],   // Work + Contact: a gentle safelight flicker every 2.6–5.2 s (irregular)
    /* The flow follows the scroll at a steady pace — lengths are in screen heights. */
    flow: {
      walk: 1.6,              // Screen 02: walk to the tray and develop the print
      hang: 1.1,              // Screen 03: hang the print on the line
      workHold: 0.4,          // rest on the hanging prints so they can be clicked
      wall: 1.1,              // Screen 04 (About): you look over the finished photo wall
      wallHold: 0.35,         // short rest on the wall to read the story
      contact: 1.5,           // Screen 05 (Contact): you lift the printed sign and face the camera
      endHold: 0.25,          // short rest on Contact
      heroGone: 0.22,         // hero has fully faded by this point of the walk
      headingIn: [0.42, 0.62],// Screen 02 heading fades in over this part of the walk
      headingOut: 0.14,       // ...and fades out over the first part of the hanging
      smoothing: 0.085        // how softly the film glides after the scroll (lower = softer)
    }
  },

  /* Screens 04–05 — About + Contact. Frame positions are pixels in the 1280×720 video frame. */
  aboutMe: {
    contact: {                                  // Screen 05 — written on the sheet you hold up
      kicker: "Let's capture",
      line: "the next one",
      title: "Contact",
      sheet: [[418, 377], [858, 380], [855, 708], [415, 706]]
    },
    wall: {                                     // Screen 04 — photo wall + story card
      label: "About",
      eyebrow: "About me",
      title: "The story so far",
      text: "A product designer who thinks like a photographer: every idea starts as a blank sheet, and I develop it layer by layer through research, testing and craft, from Dubai's ride-hailing to real-estate platforms.",
      chips: ["Photography", "Cricket", "UI/UX", "Prototyping", "AI & motion"],
      stats: [["10+", "Years in product design"], ["15+", "Years in IT"], ["100+", "Users in research"]],
      // photos: src + the four corners of the pinned print they sit on (drawn in this order)
      photos: [
        { src: "assets/about/seyed-print.webp", alt: "Seyed holding a developed print in the darkroom", q: [[434, 252], [574, 256], [572, 466], [396, 466]] },
        { src: "assets/about/cricket.webp", alt: "Cricket bat and ball at sunset", q: [[118, 182], [420, 216], [396, 416], [96, 376]] },
        { src: "assets/about/seyed-portrait.webp", alt: "Portrait of Seyed Ismail", q: [[584, 40], [780, 82], [742, 284], [530, 280]] },
        { src: "assets/about/desert.webp", alt: "Traveller on desert dunes at sunset", q: [[608, 298], [890, 330], [868, 528], [582, 494]] },
        { src: "assets/about/workspace.webp", alt: "Wireframe sketches, film camera and coffee on a desk", q: [[58, 476], [350, 382], [414, 578], [114, 676]] },
        { src: "assets/about/seyed-darkroom.webp", alt: "Seyed switching on the darkroom safelight", q: [[412, 490], [704, 482], [712, 668], [414, 694]] }
      ],
      pins: [[274, 190], [480, 243], [683, 55], [756, 308], [215, 422], [556, 476]],
      labelAt: [150, 54]
    }
  },

  /* Page-load animation: a safelight drop bounces across these words, then opens onto the site. */
  loader: { words: ["Turning", "ideas into", "impactful", "experiences"] },

  /* Timeline navigation at the bottom of the screen — label + the moment it jumps to. */
  timeline: [
    { label: "Intro", at: "intro" },
    { label: "Develop", at: "develop" },
    { label: "Work", at: "work" },
    { label: "About", at: "about" },
    { label: "Contact", at: "contact" }
  ],

  /* Screen 02 */
  develop: {
    eyebrow: "Selected work",
    lines: ["Every project starts as a blank sheet.", "Then I develop it, layer by layer."],
    hint: "Click a print to open the project"
  },

  /* ---------------------------------------------------------------------
     PROJECTS — each one opens in the darkroom lightbox.
     prints: clickable shapes in the final frame of the hang clip (pixel points on the
     1280 × 720 frame). Move the points if you replace the video.
     --------------------------------------------------------------------- */
  projects: [
    {
      id: "travel-sailo",
      title: "Travel Sailo",
      subtitle: "End-to-End Product Design, UX Research & Growth Optimisation",
      category: "Mobility & Transportation Platform",
      meta: [["Role", "Senior UI/UX Designer"], ["Period", "Aug 2025 – Aug 2026"], ["Platforms", "iOS · Android · Web"], ["Location", "Dubai, UAE"]],
      prints: [
        [[405,215],[572,218],[566,440],[400,432]]
      ],
      cover: { src: "assets/projects/travel-sailo/hero.webp", alt: "Travel Sailo passenger app: home, destination search, ride options, payment method and driver search" },
      overview: "Travel Sailo is a premium ride-hailing platform in Dubai for passengers and business customers. I led UX/UI across web and mobile for the complete customer journey — from the first search to payment, confirmation, wallet and loyalty — and the driver-side onboarding behind it.",
      process: [
        ["Research", "One-to-one driver interviews on onboarding, vehicle approval and RTA document verification; moderated usability tests on core booking tasks."],
        ["Define", "Usability issues ranked by severity and impact on the booking journey, so fixes went where drop-offs happened."],
        ["Design", "End-to-end flows for search, ride selection, cart, guest details, payment, confirmation, hotel concierge and airport transfers."],
        ["Validate", "Design iterations measured through A/B tests in Amplitude to reduce friction and booking drop-offs."]
      ],
      features: [
        "Passenger and business booking journeys across web and mobile",
        "Ride and vehicle selection with fare ranges and discounts",
        "Card payments and Buy Now, Pay Later with Tabby and Tamara",
        "Travel Sailo Wallet and Shukran Points loyalty",
        "Hotel concierge and airport transfer booking",
        "Promotions: first-ride, loyalty and warranty-based offers",
        "Driver onboarding and RTA document verification"
      ],
      solutions: [
        ["Getting to the airport took too many steps.", "Destination search pairs pickup and drop-off with Recents, Saved and Airports tabs — DXB terminals, DWC and SHJ are one tap away."],
        ["Price uncertainty when choosing a ride.", "Every ride class shows arrival time, seats and a fare range, with the original price struck through when a discount applies."],
        ["Payment choice felt confusing.", "The payment sheet separates Pay in App (card, Apple Pay, Wallet with balance) from Pay to Driver (cash or card machine), with promo and referral codes in one place."],
        ["Uncertainty after tapping Ride Now.", "A status sheet keeps pickup and drop-off pinned on the map and shows driver search as a progress bar with time remaining and a clear Cancel."]
      ],
      outcomes: {
        note: "Design iterations were validated through A/B tests in Amplitude, focused on reducing friction and booking drop-offs and improving conversion.",
        metrics: []
      },
      gallery: [
        { src: "assets/projects/travel-sailo/journey-02-home.webp", caption: "Home — ‘Where to?’ and offers" },
        { src: "assets/projects/travel-sailo/journey-04-airports.webp", caption: "One-tap airport selection" },
        { src: "assets/projects/travel-sailo/journey-05-ride-selection.webp", caption: "Ride options and fares" },
        { src: "assets/projects/travel-sailo/journey-06-promo-applied.webp", caption: "Discount applied" },
        { src: "assets/projects/travel-sailo/journey-07-payment-method.webp", caption: "Payment method and wallet" },
        { src: "assets/projects/travel-sailo/journey-09-rides-list.webp", caption: "Route, payment and coupon review" },
        { src: "assets/projects/travel-sailo/journey-08-finding-driver.webp", caption: "Driver search status" },
        { src: "assets/projects/travel-sailo/journey-03-where-to.webp", caption: "Pickup and destination" }
      ],
      link: null
    },
    {
      id: "jll",
      title: "JLL",
      subtitle: "Real Estate Platform — Research-led Property Discovery",
      category: "Real Estate & Property Experience",
      meta: [["Role", "Lead Product Designer"], ["Company", "Jamoons Digital"], ["Period", "May 2023 – Jul 2025"], ["Platforms", "Web · Mobile"]],
      prints: [
        [[572,218],[752,215],[750,450],[566,440]],
        [[955,122],[1062,108],[1066,302],[955,310]]
      ],
      cover: { src: "assets/projects/jll/cover.webp", alt: "Illustrative concept of a property search platform on laptop and phone" },
      overview: "As Lead Product Designer at Jamoons Digital, I led research-driven design for the JLL real estate platform on web and mobile. Research with more than 100 users reshaped how people search for and discover property.",
      process: [
        ["Research", "Quantitative and qualitative research and usability testing with 100+ users."],
        ["Define", "Navigation and discovery problems translated into clear priorities for search and filtering."],
        ["Design", "30+ high-fidelity prototypes, user journeys and motion-enhanced interfaces."],
        ["Collaborate", "Cross-functional work with developers, product managers, marketing and stakeholders to streamline handoff."]
      ],
      features: [
        "Advanced property search",
        "Smart search filters",
        "Personalised recommendations and user journeys",
        "Premium listing visibility",
        "Motion-enhanced, cross-platform interfaces"
      ],
      solutions: [
        ["People struggled to find relevant properties.", "Search and discovery redesigned with smart filters and advanced search to simplify navigation."],
        ["Relevant listings were hard to notice.", "Journeys personalised through recommendations and premium listing visibility."],
        ["Slow iteration between design and build.", "A streamlined handoff that reduced iteration cycles and improved implementation efficiency."]
      ],
      outcomes: {
        note: "Platform outcomes over the period of the redesign.",
        metrics: [["+30%", "Platform revenue"], ["−15%", "Bounce rate"], ["100+", "Users in research & testing"], ["30+", "High-fidelity prototypes"]]
      },
      gallery: [
        { src: "assets/projects/jll/screen-1.webp", caption: "Search with smart filters (illustrative)" },
        { src: "assets/projects/jll/screen-2.webp", caption: "Results with map and premium listings (illustrative)" },
        { src: "assets/projects/jll/screen-3.webp", caption: "Property detail and enquiry (illustrative)" }
      ],
      link: null
    },
    {
      id: "citibank",
      title: "Citibank",
      subtitle: "Digital Banking Experiences Across Five Markets",
      category: "Financial Services & Digital Banking",
      meta: [["Role", "Designer · via Rage Communications"], ["Period", "2013 – 2020"], ["Markets", "PH · MY · TH · SG · AU"], ["Scope", "Web, email, cards"]],
      prints: [
        [[752,215],[950,210],[945,470],[750,450]],
        [[1088,95],[1245,68],[1275,285],[1108,315]]
      ],
      cover: { src: "assets/projects/citibank/cover.webp", alt: "Illustrative concept of a digital banking site and card campaign" },
      overview: "Through Rage Communications, I designed digital assets for Citibank’s online presence and regional campaigns in the Philippines, Malaysia, Thailand, Singapore and Australia — working with developers, copywriters and creative directors.",
      process: [
        ["Collaborate", "Worked with developers, copywriters and creative directors across regional teams."],
        ["Design", "Responsive interfaces, forms, dashboards and email templates within Citi’s brand system."],
        ["Localise", "Layouts adapted for Filipino, Thai and Malay."],
        ["Refine", "Multiple revision rounds with Citibank’s global marketing teams."]
      ],
      features: [
        "Online mortgage-broker accreditation form (Citibank Australia)",
        "Application status dashboard with follow-up notifications",
        "Salesforce email automation through each accreditation stage",
        "Multi-language layouts for regional markets",
        "Credit and debit card designs, including Mastercard promotions",
        "Citi World Privileges website with location-based offers",
        "Responsive EDMs and campaign assets"
      ],
      solutions: [
        ["Applicants didn’t know where their accreditation stood.", "A status dashboard with notifications for any follow-up action, plus a clear confirmation page."],
        ["Long, multi-stage approvals.", "Automated emails at every stage — from ‘Take your first step’ to ‘You’re now accredited’ — including a respectful message when unsuccessful."],
        ["One brand, many languages.", "Layouts adapted for text length and script while keeping a consistent Citi visual system."]
      ],
      outcomes: { note: "", metrics: [] },
      gallery: [
        { src: "assets/projects/citibank/screen-1.webp", caption: "Accreditation form (illustrative)" },
        { src: "assets/projects/citibank/screen-2.webp", caption: "Application status dashboard (illustrative)" },
        { src: "assets/projects/citibank/screen-3.webp", caption: "Email campaign journey (illustrative)" }
      ],
      link: null
    }
  ]
};
