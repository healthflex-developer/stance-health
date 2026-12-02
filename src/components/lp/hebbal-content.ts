// Default copy for the Hebbal launch landing page (/lp/hebbal).
// content/pages/lp/hebbal.json holds the published version of the same
// fields, so the admin can edit them. These values are used when a field
// is missing or blank there.

import { VIDEO_ASSETS } from "@/lib/constants";

// Kept in public/ (not uploaded to S3). The fields are named photo / mapImage
// rather than image, because published "image" fields are rewritten to S3.
const IMG = "/assets/images/hebbal";

export const HEBBAL_HERO = {
  headingPrefix: "Stance Health is coming to",
  headingHighlight: "Hebbal",
  ctaLabel: "Join the Waitlist",
  video: `${VIDEO_ASSETS}/hero_assessment.mp4`,
  trustLabel: "Trusted care, proven results",
  stats: [
    { icon: "pin", label: "6 centres across Bengaluru" },
    { icon: "users", label: "4,800+ patients treated" },
    { icon: "pulse", label: "68,000+ sessions delivered" },
    { icon: "star", label: "4.9/5 from 1,200+ reviews" },
  ],
};

export const HEBBAL_TESTIMONIALS = {
  headingPrefix: "What Our",
  headingHighlight: "Patients Say",
  testimonials: [
    {
      name: "Ritura Biswas",
      role: "Fintech Growth Lead",
      condition: "ACL & Meniscus Surgery",
      photo: `${IMG}/hebbal-02-a2f9f34c37.png`,
      quote:
        "I tore through an ACL, surgery 6 months ago and have worked with multiple people to get back to action. The thoroughness of assessment and knowledgeable consultation with the Physio at Stance helped me to understand the underlying issues which helped me to plan my recovery better.",
    },
    {
      name: "Anuj Jindal",
      role: "SVP MediAssist",
      condition: "Chronic Back Pain",
      photo: `${IMG}/hebbal-03-6df4a9d4ec.png`,
      quote:
        "After dealing with prolonged back pain for years, I had the opportunity of visiting Stance where I received a comprehensive assessment of my spinal condition. The transparent diagnosis and data-based assessments provided a series of relief to upkeep my rehab goals.",
    },
    {
      name: "Nikhil Thard",
      role: "Chairman Edifice Labs",
      condition: "Low Back Pain",
      photo: `${IMG}/hebbal-04-a86184d9f9.png`,
      quote:
        "After consulting with the physios at Stance, they reassured me that I was undergoing progress and worked all my problems out. They explained the process of treatment and care enabled me to gain immense confidence in my abilities.",
    },
    {
      name: "Divyanshu",
      role: "Founder Glam+",
      condition: "Health Enthusiast",
      photo: `${IMG}/hebbal-05-ca5b007831.png`,
      quote:
        "The team at Stance helped with a thorough assessment of my body to understand the right exercise programme, creating personalised plans that significantly improved my athletic performance.",
    },
    {
      name: "Ashish Lingamneni",
      role: "Marketing Leader",
      condition: "Basketball Enthusiast",
      photo: `${IMG}/hebbal-06-51adeb8ece.png`,
      quote:
        "Stance’s approach to sports rehabilitation is exceptional. Their expertise in biomechanics and movement analysis helped me return to peak performance.",
    },
    {
      name: "Aastha Gupta",
      role: "Adobe Digital Experience Architect",
      condition: "Anterior Knee Pain",
      photo: `${IMG}/hebbal-07-9c670bde61.png`,
      quote:
        "The detailed assessment gave me a clear understanding of my knee condition. The personalised rehab programme has dramatically reduced my pain.",
    },
  ],
};

export const HEBBAL_WAITLIST = {
  headingPrefix: "Be the first to know about",
  headingHighlight: "Hebbal",
  description: "Join the waitlist for updates on our upcoming Hebbal centre.",
  ctaLabel: "Join the Waitlist",
  successTitle: "You’re on the list!",
  successMessage: "We’ll keep you updated on our Hebbal launch.",
};

export const HEBBAL_AUDIENCE = {
  headingPrefix: "Built for",
  headingHighlight: "Every Body in Motion",
  items: [
    {
      icon: "desk",
      title: "Desk-Job Professionals",
      description:
        "Address everyday aches, stiffness and movement limitations associated with prolonged sitting and sedentary routines.",
    },
    {
      icon: "shield",
      title: "Recovering from Injury",
      description:
        "Get a better understanding of your movement and physical capabilities, with a structured approach to rehabilitation and recovery.",
    },
    {
      icon: "check-circle",
      title: "Runners & Gym-Goers",
      description:
        "Train smarter, understand your movement patterns and address limitations that may affect your training and fitness goals.",
    },
    {
      icon: "bell",
      title: "Athletes",
      description:
        "Understand your movement, identify performance gaps and work towards improving strength, efficiency and sport-specific performance.",
    },
  ],
};

export const HEBBAL_WHY_STANCE = {
  eyebrow: "Why Stance Health?",
  headingPrefix: "Your Body Deserves",
  headingHighlight: "More Than a Quick Fix.",
  items: [
    { icon: "heart", title: "Expert-led physiotherapy", description: "Care from experienced clinicians who guide every step." },
    { icon: "check-square", title: "Personalised treatment plans", description: "A plan built around your body, goals and lifestyle." },
    { icon: "search", title: "Focus on identifying root causes", description: "We look beyond the pain to find what is driving it." },
    {
      icon: "home",
      title: "Recovery, strength and performance under one roof",
      description: "From rehab to peak performance, all in one place.",
    },
  ],
};

export const HEBBAL_TOOLS = {
  eyebrow: "Our Assessment Tools",
  tools: [
    {
      name: "VALD ForceFrame",
      heading: "Measure Strength and Identify Imbalances",
      description:
        "ForceFrame gives our team objective measurements of strength across major joints and muscle groups. This allows us to identify weaknesses and side-to-side imbalances, personalise your treatment and show you how your strength is improving over time.",
      points: [
        "Joint-specific strength measurement",
        "Immediate left-to-right comparison",
        "Repeatable positions for future reassessment",
      ],
      photo: `${IMG}/hebbal-08-e86e3de85d.jpg`,
      photoAlt: "VALD ForceFrame strength assessment",
    },
    {
      name: "VALD ForceDecks",
      heading: "Understand Power, Balance and Movement",
      description:
        "By analysing how you jump, land, balance and absorb force, ForceDecks helps our team identify movement strategies that may limit your recovery or performance. You receive a clearer understanding of your capabilities and a progression plan based on measurable results.",
      points: [
        "Jump height, force and power",
        "Landing symmetry and balance",
        "Load absorption and weight distribution",
      ],
      photo: `${IMG}/hebbal-09-23e1f684b4.jpg`,
      photoAlt: "VALD ForceDecks balance and power assessment",
    },
    {
      name: "VALD DynaMo",
      heading: "Pinpoint Muscle Weaknesses",
      description:
        "Portable strength testing with Dynamo enables our team to assess specific muscles and joints wherever targeted testing is required. The results help us focus your treatment on the areas that need the most attention and demonstrate whether those areas are becoming stronger.",
      points: ["Push and pull strength tests", "Grip strength measurement", "Portable, targeted testing"],
      photo: `${IMG}/hebbal-10-f1acf15cc7.jpg`,
      photoAlt: "VALD DynaMo portable muscle testing",
    },
    {
      name: "Output Sports Sensors",
      heading: "Personalise Training Intensity",
      description:
        "Output Sports sensors provide real-time information about movement velocity, power and exercise performance. This helps our team select appropriate loads, adjust your training intensity and progress exercises at the right time, giving you a programme that responds to your individual capabilities.",
      points: [
        "Movement and repetition velocity",
        "Power measurement",
        "Set-to-set and reassessment comparison",
      ],
      photo: `${IMG}/hebbal-11-595cd19d9f.jpg`,
      photoAlt: "Output Sports sensor for training intensity",
    },
    {
      name: "VALD SmartSpeed",
      heading: "Track Speed and Agility",
      description:
        "SmartSpeed timing gates accurately measure acceleration, sprint speed and change-of-direction performance. Our team uses this information to tailor speed and agility training, while helping you track progress and prepare for the real demands of your sport.",
      points: [
        "Sprint speed and total time",
        "Acceleration and split times",
        "Selected agility and reactivity tests",
      ],
      photo: `${IMG}/hebbal-12-f0d128a881.jpg`,
      photoAlt: "VALD SmartSpeed timing gates for agility",
    },
  ],
};

export const HEBBAL_PERFORMANCE = {
  eyebrow: "Objective Performance Data",
  headingPrefix: "See exactly where",
  headingHighlight: "you stand",
  description:
    "Side-to-side comparisons make strength gaps easy to understand and give your clinician a clear benchmark for the next phase of your programme.",
  metrics: [
    { title: "Knee Flexion – Prone", left: "117.3 N", right: "117.8 N", leftBar: "70", rightBar: "72", asymmetry: "Asymmetry: 0.4% Left" },
    { title: "Knee Extension", left: "325.1 N", right: "440.2 N", leftBar: "55", rightBar: "85", asymmetry: "Asymmetry: 26.1% Left" },
    { title: "Ankle Plantarflexion", left: "607.3 N", right: "692.4 N", leftBar: "72", rightBar: "88", asymmetry: "Asymmetry: 12.3% Left" },
    { title: "Hip AD/AB – 45", left: "234.5 N", right: "251.8 N", leftBar: "78", rightBar: "85", asymmetry: "Asymmetry: 6.9% Right" },
  ],
};

export const HEBBAL_HOW_IT_WORKS = {
  headingPrefix: "Your Journey Towards",
  headingHighlight: "Better Movement",
  headingSuffix: "Starts Here.",
  steps: [
    { icon: "calendar", title: "Book Your Assessment" },
    { icon: "pulse", title: "First Assessment" },
    { icon: "file", title: "Report & Insights" },
    { icon: "check-square", title: "Personalised Plan" },
    { icon: "trend", title: "Recovery Journey" },
  ],
};

const maps = (query: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;

export const HEBBAL_CENTRES = {
  eyebrow: "Our Centres",
  headingPrefix: "Find us in",
  headingHighlight: "Bangalore",
  bookLabel: "Book an Appointment",
  waitlistLabel: "Join the Waitlist",
  directionsLabel: "Get Directions",
  centres: [
    {
      slug: "hebbal",
      name: "Hebbal",
      title: "Stance Health Hebbal",
      address:
        "4th Floor, Old No 3148, 8 & 491/1, Dasarahalli Main Rd, F Block, Sahakara Nagar, Byatarayanapura, Bangalore, Karnataka 560092",
      mapUrl: maps("Stance Health - Sports and Orthopaedic Physiotherapy | Hebbal, Dasarahalli Main Rd, Sahakar Nagar, Bengaluru 560092"),
      mapImage: `${IMG}/hebbal-13-d82da53ad2.webp`,
      mapImageAlt: "Map of the Stance Health Hebbal centre on Dasarahalli Main Road, Sahakara Nagar",
      comingSoon: "true",
    },
    {
      slug: "whitefield",
      name: "Whitefield",
      title: "Stance Health Whitefield",
      address:
        "149, 4th Floor, Doddanakundi, 2nd Phase, Industrial Area Hoodi Village, KEB Colony, Industrial Area, Whitefield, Bangalore, Karnataka 560048",
      mapUrl: maps(
        "Stance Health, 149, 4th Floor, Doddanakundi, 2nd Phase, Industrial Area Hoodi Village, KEB Colony, Industrial Area, Whitefield, Bengaluru, Karnataka 560048",
      ),
      mapImage: `${IMG}/hebbal-14-3fde77d20c.webp`,
      mapImageAlt: "Map of the Stance Health Whitefield centre",
      comingSoon: "",
    },
    {
      slug: "koramangala",
      name: "Koramangala",
      title: "Stance Health Koramangala",
      address: "22, 80 Feet Rd, S.T. Bed, 4th Block, Koramangala, Bangalore, Karnataka 560034",
      mapUrl: maps("Stance Health, 22, 80 Feet Rd, S.T. Bed, 4th Block, Koramangala, Bengaluru, Karnataka 560034"),
      mapImage: `${IMG}/hebbal-15-3e35e120d3.webp`,
      mapImageAlt: "Map of the Stance Health Koramangala centre",
      comingSoon: "",
    },
    {
      slug: "hsr-layout",
      name: "HSR Layout",
      title: "Stance Health HSR Layout",
      address:
        "2nd Floor, 1555, 19th Main Rd, opp. to IOCL Fuel Station, Agara Village, 1st Sector, HSR Layout, Bangalore, Karnataka 560102",
      mapUrl: maps(
        "Stance Health, 2nd Floor, 1555, 19th Main Rd, opp. to IOCL Fuel Station, Agara Village, 1st Sector, HSR Layout, Bengaluru, Karnataka 560102",
      ),
      mapImage: `${IMG}/hebbal-16-b38cef7eca.webp`,
      mapImageAlt: "Map of the Stance Health HSR Layout centre",
      comingSoon: "",
    },
    {
      slug: "indiranagar",
      name: "Indiranagar",
      title: "Stance Health Indiranagar",
      address:
        "3rd Floor, Srinivasan Towers, ESI Hospital Road, Defence Colony, Indiranagar, Bangalore, Karnataka 560008",
      mapUrl: maps(
        "Stance Health, 3rd Floor, Srinivasan Towers, ESI Hospital Road, Defence Colony, Indiranagar, Bengaluru, Karnataka 560008",
      ),
      mapImage: `${IMG}/hebbal-17-1fccd64762.webp`,
      mapImageAlt: "Map of the Stance Health Indiranagar centre",
      comingSoon: "",
    },
    {
      slug: "jp-nagar",
      name: "JP Nagar",
      title: "Stance Health JP Nagar",
      address:
        "2nd Floor, V.B.R Ruddhi, Ward No.57, 558, 9th Cross Rd, 3rd Phase, J. P. Nagar, Bangalore, Karnataka 560078",
      mapUrl: maps(
        "Stance Health, 2nd Floor, V.B.R Ruddhi, Ward No.57, 558, 9th Cross Rd, 3rd Phase, J. P. Nagar, Bengaluru, Karnataka 560078",
      ),
      mapImage: `${IMG}/hebbal-18-f806a65580.webp`,
      mapImageAlt: "Map of the Stance Health JP Nagar centre",
      comingSoon: "",
    },
  ],
};

export const HEBBAL_FAQ = {
  headingHighlight: "Frequently Asked",
  headingSuffix: "Questions",
  faqs: [
    {
      question: "What is an objective movement assessment?",
      answer:
        "An objective movement assessment evaluates how your body moves using clinical evaluation methods and appropriate assessment tools. It helps identify movement limitations, strength imbalances and areas that may need attention.",
    },
    {
      question: "Who should get a movement assessment?",
      answer:
        "Anyone looking to understand their movement better can benefit from an assessment. This includes athletes, runners, gym-goers, people recovering from injuries and individuals experiencing everyday pain or stiffness.",
    },
    {
      question: "Do I need to be injured to book an assessment?",
      answer:
        "No. You don’t need to be injured to get assessed. An assessment can also help you understand your current movement capabilities, establish a baseline and identify areas to work on for better performance.",
    },
    {
      question: "What happens during my first assessment?",
      answer:
        "Your first assessment typically involves understanding your concerns, activity levels and goals, followed by relevant clinical, movement, strength and mobility evaluations. The exact assessment will depend on your individual needs.",
    },
    {
      question: "Will I receive a report after my assessment?",
      answer:
        "Your assessment findings can help you understand your movement patterns, current limitations and areas that may need improvement. The team will explain the relevant findings and discuss the next steps with you.",
    },
    {
      question: "How is my personalised recovery plan created?",
      answer:
        "Your plan is developed based on your assessment findings, individual goals, physical capabilities and clinical requirements. It may include physiotherapy, strength and conditioning, mobility work and other relevant interventions.",
    },
    {
      question: "Can I track my progress over time?",
      answer:
        "Yes. Follow-up assessments can help evaluate changes in relevant movement and performance parameters, allowing your team to review progress and adjust your programme when needed.",
    },
    {
      question: "Where is Stance Health’s new centre located?",
      answer:
        "Stance Health is bringing its assessment-led physiotherapy and performance approach to Hebbal, Bengaluru. Join our waitlist or get in touch with our team to know more about the centre and book your assessment.",
    },
  ],
};

export const HEBBAL_FINAL_CTA = {
  heading: "Move Better. Recover Smarter. Perform Stronger.",
  ctaLabel: "Join the Waitlist",
};
