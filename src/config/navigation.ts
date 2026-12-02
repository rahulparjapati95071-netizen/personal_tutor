import type { LanguageCode } from "./brand";

export interface NavItem {
  href: string;
  label: Record<LanguageCode, string>;
}

export const publicNavItems: NavItem[] = [
  {
    href: "/",
    label: { en: "Home", hi: "होम", hinglish: "Home" },
  },
  {
    href: "/#features",
    label: { en: "Features", hi: "विशेषताएँ", hinglish: "Features" },
  },
  {
    href: "/#how-it-works",
    label: { en: "How It Works", hi: "कैसे काम करता है", hinglish: "How It Works" },
  },
  {
    href: "/#pricing",
    label: { en: "Pricing", hi: "प्लान", hinglish: "Pricing" },
  },
];

export const footerColumns = {
  product: [
    { href: "/#features", label: { en: "Features", hi: "विशेषताएँ", hinglish: "Features" } },
    { href: "/#how-it-works", label: { en: "How It Works", hi: "कैसे काम करता है", hinglish: "How It Works" } },
    { href: "/#preview", label: { en: "Interactive Demo", hi: "इंटरैक्टिव डेमो", hinglish: "Interactive Demo" } },
    { href: "/#pricing", label: { en: "Pricing", hi: "प्लान", hinglish: "Pricing" } },
  ],
  resources: [
    { href: "/#subjects", label: { en: "CBSE Class 9 & 10", hi: "CBSE कक्षा 9 व 10", hinglish: "CBSE Class 9 & 10" } },
    { href: "/#faq", label: { en: "FAQ", hi: "सवाल-जवाब", hinglish: "FAQ" } },
    { href: "/signup", label: { en: "Student Onboarding", hi: "छात्र शुरुआत", hinglish: "Student Onboarding" } },
    { href: "/dashboard", label: { en: "Student Workspace", hi: "स्टूडेंट वर्कस्पेस", hinglish: "Student Workspace" } },
  ],
  legal: [
    { href: "/privacy", label: { en: "Privacy Policy", hi: "गोपनीयता नीति", hinglish: "Privacy Policy" } },
    { href: "/terms", label: { en: "Terms of Use", hi: "सेवा की शर्तें", hinglish: "Terms of Use" } },
    { href: "/contact", label: { en: "Contact Support", hi: "संपर्क करें", hinglish: "Contact Support" } },
  ],
};
