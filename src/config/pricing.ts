import type { LanguageCode } from "./brand";

export interface PricingPlan {
  id: "free" | "basic" | "pro" | "premium";
  name: Record<LanguageCode, string>;
  monthlyInr: number;
  annualInr: number;
  badge?: Record<LanguageCode, string>;
  summary: Record<LanguageCode, string>;
  highlighted?: boolean;
  ctaLabel: Record<LanguageCode, string>;
  limits: {
    dailyMessages: string;
    practiceSets: string;
    learningMemory: boolean;
  };
  features: Record<LanguageCode, string[]>;
}

/**
 * Default configurable pricing plans.
 * In Phase 6, these values will be read from the admin-managed database table
 * with this file serving as the fallback configuration.
 */
export const pricingPlans: PricingPlan[] = [
  {
    id: "free",
    name: {
      en: "Free",
      hi: "फ्री",
      hinglish: "Free",
    },
    monthlyInr: 0,
    annualInr: 0,
    summary: {
      en: "Start exploring step-by-step AI explanations and chapter basics.",
      hi: "स्टेप-बाय-स्टेप AI व्याख्या और अध्याय की बुनियादी समझ शुरू करें।",
      hinglish: "Step-by-step AI explanations aur chapter basics try karein.",
    },
    ctaLabel: {
      en: "Start Learning Free",
      hi: "मुफ़्त शुरू करें",
      hinglish: "Free Start Karein",
    },
    limits: {
      dailyMessages: "15 messages / day",
      practiceSets: "2 practice sets / week",
      learningMemory: false,
    },
    features: {
      en: [
        "15 daily AI teacher messages",
        "CBSE Class 9 & 10 chapter overviews",
        "2 practice quizzes per week",
        "Hindi, English & Hinglish support",
        "7-day recent session history",
      ],
      hi: [
        "प्रतिदिन 15 AI शिक्षक संदेश",
        "CBSE कक्षा 9 व 10 अध्याय परिचय",
        "सप्ताह में 2 अभ्यास क्विज़",
        "हिंदी, अंग्रेज़ी और हिंग्लिश सपोर्ट",
        "7 दिनों का सत्र इतिहास",
      ],
      hinglish: [
        "Roz 15 AI teacher messages",
        "CBSE Class 9 & 10 chapter overviews",
        "Hafte mein 2 practice quizzes",
        "Hindi, English & Hinglish support",
        "7 din ki session history",
      ],
    },
  },
  {
    id: "basic",
    name: {
      en: "Basic",
      hi: "बेसिक",
      hinglish: "Basic",
    },
    monthlyInr: 199,
    annualInr: 1990,
    summary: {
      en: "Consistent daily doubt solving and chapter-wise practice for regular study.",
      hi: "नियमित पढ़ाई के लिए दैनिक डाउट सॉल्विंग और अध्याय-वार अभ्यास।",
      hinglish: "Rozana doubt solving aur chapter-wise practice ke liye.",
    },
    ctaLabel: {
      en: "Choose Basic",
      hi: "बेसिक चुनें",
      hinglish: "Basic Chunein",
    },
    limits: {
      dailyMessages: "60 messages / day",
      practiceSets: "10 practice sets / week",
      learningMemory: false,
    },
    features: {
      en: [
        "60 daily AI teacher messages",
        "All Teach, Simple & Step-by-Step modes",
        "10 chapter practice quizzes per week",
        "Standard subject progress tracking",
        "Saved questions & personal notes",
      ],
      hi: [
        "प्रतिदिन 60 AI शिक्षक संदेश",
        "Teach, Simple और Step-by-Step मोड",
        "सप्ताह में 10 अभ्यास क्विज़",
        "विषय-वार प्रगति ट्रैकिंग",
        "सेव किए गए प्रश्न और नोट्स",
      ],
      hinglish: [
        "Roz 60 AI teacher messages",
        "Teach, Simple aur Step-by-Step modes",
        "Hafte mein 10 practice quizzes",
        "Standard subject progress tracking",
        "Saved questions aur personal notes",
      ],
    },
  },
  {
    id: "pro",
    name: {
      en: "Pro",
      hi: "प्रो",
      hinglish: "Pro",
    },
    monthlyInr: 399,
    annualInr: 3990,
    badge: {
      en: "Most Popular",
      hi: "सबसे लोकप्रिय",
      hinglish: "Most Popular",
    },
    highlighted: true,
    summary: {
      en: "Full personal learning memory, weak-topic detection, and adaptive tests.",
      hi: "पर्सनल लर्निंग मेमोरी, कमज़ोर टॉपिक पहचान और अडैप्टिव टेस्ट।",
      hinglish: "Personal learning memory, weak-topic detection aur adaptive tests.",
    },
    ctaLabel: {
      en: "Choose Pro",
      hi: "प्रो चुनें",
      hinglish: "Pro Chunein",
    },
    limits: {
      dailyMessages: "180 messages / day",
      practiceSets: "Unlimited quizzes & tests",
      learningMemory: true,
    },
    features: {
      en: [
        "180 daily AI teacher messages",
        "Personal Learning Memory across sessions",
        "Weak concept detection & revision prompts",
        "Custom AI test generator & retake mode",
        "Realistic study planner with rest slots",
      ],
      hi: [
        "प्रतिदिन 180 AI शिक्षक संदेश",
        "सत्रों में पर्सनल लर्निंग मेमोरी",
        "कमज़ोर टॉपिक पहचान व रिवीजन सुझाव",
        "कस्टम AI टेस्ट जनरेटर",
        "आराम के समय सहित स्मार्ट स्टडी प्लानर",
      ],
      hinglish: [
        "Roz 180 AI teacher messages",
        "Sessions ke across Personal Learning Memory",
        "Weak concept detection aur revision prompts",
        "Custom AI test generator & retake mode",
        "Rest slots ke saath smart study planner",
      ],
    },
  },
  {
    id: "premium",
    name: {
      en: "Premium",
      hi: "प्रीमियम",
      hinglish: "Premium",
    },
    monthlyInr: 699,
    annualInr: 6990,
    summary: {
      en: "Deep progress diagnostics, highest limits, and early access to voice & image doubts.",
      hi: "विस्तृत प्रगति विश्लेषण, उच्चतम सीमाएँ और वॉइस व इमेज डाउट फीचर्स।",
      hinglish: "Detailed analytics, highest limits aur voice/image doubt access.",
    },
    ctaLabel: {
      en: "Choose Premium",
      hi: "प्रीमियम चुनें",
      hinglish: "Premium Chunein",
    },
    limits: {
      dailyMessages: "400 messages / day",
      practiceSets: "Unlimited + Priority",
      learningMemory: true,
    },
    features: {
      en: [
        "400 daily AI teacher messages",
        "Detailed topic-level mastery analytics",
        "Image-based doubt upload (when enabled)",
        "Browser voice-input & spoken review mode",
        "Priority curriculum updates & support",
      ],
      hi: [
        "प्रतिदिन 400 AI शिक्षक संदेश",
        "टॉपिक-स्तरीय दक्षता विश्लेषण",
        "इमेज आधारित डाउट अपलोड (उपलब्ध होने पर)",
        "वॉइस इनपुट और बोलकर रिवीजन मोड",
        "प्राथमिकता सपोर्ट और अपडेट्स",
      ],
      hinglish: [
        "Roz 400 AI teacher messages",
        "Topic-level mastery analytics",
        "Image-based doubt upload (jab active ho)",
        "Voice input aur spoken review mode",
        "Priority curriculum updates & support",
      ],
    },
  },
];

export interface CbseLaunchPlan {
  id: "free" | "student_plus" | "board_exam_pass" | "annual_student";
  name: string;
  priceInr: number;
  durationDays: number | null;
  durationLabel: string;
  recommended?: boolean;
  summary: string;
  limits: {
    dailyAiMessages: number;
    monthlyEvaluations: number;
    monthlyMockTests: number;
    fullPyqAccess: boolean;
    mistakeBookLimit: number | null;
  };
  features: string[];
}

/**
 * Configurable CBSE Freemium Launch Plans (Phase 8).
 * Server overrides from Firestore `system_settings/plans` take precedence at runtime.
 */
export const cbseLaunchPlans: CbseLaunchPlan[] = [
  {
    id: "free",
    name: "Free",
    priceInr: 0,
    durationDays: null,
    durationLabel: "Forever",
    summary: "Essential AI Tutor, starter PYQ explorer, and basic progress tracking.",
    limits: {
      dailyAiMessages: 15,
      monthlyEvaluations: 2,
      monthlyMockTests: 2,
      fullPyqAccess: false,
      mistakeBookLimit: 25,
    },
    features: [
      "15 daily AI Tutor messages (EN / HI / Hinglish)",
      "Basic Notes Studio & chapter guides",
      "Limited PYQ Library access",
      "2 AI Board Examiner evaluations / month",
      "2 Mock Tests / month & basic Mistake Book",
    ],
  },
  {
    id: "student_plus",
    name: "Student Plus",
    priceInr: 99,
    durationDays: 30,
    durationLabel: "30 days",
    summary: "Full PYQ library, Smart Revision Engine, and Adaptive Study Planner.",
    limits: {
      dailyAiMessages: 60,
      monthlyEvaluations: 15,
      monthlyMockTests: 10,
      fullPyqAccess: true,
      mistakeBookLimit: null,
    },
    features: [
      "60 daily AI Tutor messages",
      "Full verified CBSE PYQ Library & Interactive PDF Reader",
      "15 AI Board Examiner evaluations / month",
      "10 Mock Tests / month & Full Mistake Book",
      "Smart Revision Engine & Adaptive Study Planner",
    ],
  },
  {
    id: "board_exam_pass",
    name: "Board Exam Pass",
    priceInr: 299,
    durationDays: 90,
    durationLabel: "90 days",
    recommended: true,
    summary: "Recommended seasonal pass for final board exam preparation & deep practice.",
    limits: {
      dailyAiMessages: 180,
      monthlyEvaluations: 45,
      monthlyMockTests: 30,
      fullPyqAccess: true,
      mistakeBookLimit: null,
    },
    features: [
      "Everything in Student Plus",
      "180 daily AI Tutor messages & 45 AI evaluations / month",
      "30 Mock Exams / month with board-pattern breakdown",
      "Exam Readiness Dashboard & 2027 Pattern Predictor",
      "Personalised 90-day revision sprint plan",
    ],
  },
  {
    id: "annual_student",
    name: "Annual Student Plan",
    priceInr: 699,
    durationDays: 365,
    durationLabel: "365 days",
    summary: "Year-round CBSE preparation, long-term mistake memory, and highest allowances.",
    limits: {
      dailyAiMessages: 250,
      monthlyEvaluations: 120,
      monthlyMockTests: 80,
      fullPyqAccess: true,
      mistakeBookLimit: null,
    },
    features: [
      "Everything in Student Plus for a full academic year",
      "250 daily AI Tutor messages & 120 AI evaluations / month",
      "80 Mock Tests / month across Class 10 & 12 subjects",
      "Year-round Mistake Book & revision history",
      "Priority curriculum & SQP updates",
    ],
  },
];
