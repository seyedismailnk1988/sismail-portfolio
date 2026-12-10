/* =========================================================================
   SITE CONFIG — every personal detail, text and asset path lives here.
   Edit this file only; index.html and main.js read from it.
   ========================================================================= */
window.SITE = {
  name: { first: "Seyed", last: "Ismail" },
  role: "Product Designer",
  tagline: "Turning ideas into impactful experiences.",
  capabilities: [
    { icon: "monitor", label: "Product Design & UI/UX" },
    { icon: "code",    label: "Web & App Development" },
    { icon: "cube",    label: "3D & Animation" },
    { icon: "chart",   label: "Data & AI" }
  ],

  contact: {
    email: "sismail77@gmail.com",
    linkedin: "https://www.linkedin.com/in/seyed-ismail-nizam-kareem",
    instagram: "https://www.instagram.com/your-handle",   // SAMPLE — replace with your Instagram
    whatsapp: "https://wa.me/971566649673",
    cv: "assets/cv/Seyed_Ismail_Senior_Product_Designer_CV.pdf"
  },
  letsTalk: "mailto:sismail77@gmail.com?subject=Let%E2%80%99s%20talk",

  /* Pages — one full-screen video each. Scroll length is in viewport heights.
     focus = object-position used to keep the subject in frame (desktop / mobile).
     Drop in your Google Flow videos with the same file names to replace the interim ones. */
  pages: [
    {
      id: "light",
      video: "assets/video/01-light.mp4",
      poster: "assets/video/01-light.jpg",
      length: 3,
      focus: { desktop: "30% 50%", mobile: "27% 50%" },
      // Moments (0–1 through the video) when the safelight switches — used for the click sound.
      lampSwitches: [0.19, 0.40, 0.44, 0.47, 0.51, 0.58]
    },
    {
      // Seamless hand-off: you lower your hand from the lamp, walk to the tray and lift the print.
      // Generated in Google Flow (Veo 3.1, first frame = page 1, last frame = page 2). No flash, no text.
      id: "walk",
      video: "assets/video/01b-walk.mp4",
      poster: "assets/video/01b-walk.jpg",
      length: 2.5,
      seamless: true,
      counted: false,
      focus: { desktop: "50% 50%", mobile: "36% 50%" }
    },
    {
      id: "develop",
      video: "assets/video/02-develop.mp4",
      poster: "assets/video/02-develop.jpg",
      length: 4,
      focus: { desktop: "50% 50%", mobile: "50% 60%" }
    }
  ],

  /* Page 2 */
  develop: {
    lines: ["Every project starts as a blank sheet.", "Then I develop it, layer by layer."],
    featured: {
      eyebrow: "Featured project",
      title: "Travel Sailo",
      category: "Mobility & Transportation Platform",
      summary: "End-to-end passenger and business booking experiences for a premium ride-hailing platform in Dubai.",
      highlights: ["Booking journey", "Payments & BNPL — Tabby, Tamara", "Wallet & Shukran Points", "Airport & hotel transfers"],
      image: "assets/projects/travel-sailo/cover.webp",
      imageAlt: "Travel Sailo passenger app: home, ride options and payment method screens",
      link: "https://seyed-ismail-portfolio.vercel.app/projects/travel-sailo.html",
      linkLabel: "Open case study"
    }
  }
};
