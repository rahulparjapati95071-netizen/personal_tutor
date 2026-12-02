export type LanguageCode = "en" | "hi" | "hinglish";

export interface BrandIdentity {
  name: string;
  shortName: string;
  tagline: Record<LanguageCode, string>;
  description: Record<LanguageCode, string>;
  supportEmail: string;
  domain: string;
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    success: string;
    warning: string;
    error: string;
  };
  supportedClasses: readonly string[];
  supportedBoards: readonly string[];
  supportedLanguages: readonly {
    code: LanguageCode;
    label: string;
    nativeLabel: string;
  }[];
  curriculumYear: string;
}

/**
 * Central configurable brand definition.
 * Future phases can override these defaults from environment variables or admin settings.
 */
export const brandConfig: BrandIdentity = {
  name: process.env.NEXT_PUBLIC_BRAND_NAME || "VIDYAAI",
  shortName: process.env.NEXT_PUBLIC_BRAND_SHORT_NAME || "VidyaAI",
  tagline: {
    en: "Your Personal AI Teacher for CBSE Class 9 & 10",
    hi: "कक्षा 9 और 10 (CBSE) के लिए आपका पर्सनल AI शिक्षक",
    hinglish: "CBSE Class 9 aur 10 ke liye aapka Personal AI Teacher",
  },
  description: {
    en: "Learn concepts step by step in Hindi, English, or Hinglish with adaptive practice, test analysis, and a personalized study memory.",
    hi: "हिंदी, अंग्रेज़ी या हिंग्लिश में स्टेप-बाय-स्टेप कॉन्सेप्ट समझें—अभ्यास प्रश्नों, टेस्ट विश्लेषण और पर्सनलाइज़्ड लर्निंग मेमोरी के साथ।",
    hinglish:
      "Hindi, English ya Hinglish mein concepts step-by-step samjhein—smart practice, test analysis aur personalized study memory ke saath.",
  },
  supportEmail: "support@vidyaai.example",
  domain: "https://vidyaai.example",
  colors: {
    primary: "#4F46E5",
    secondary: "#8B5CF6",
    accent: "#3B82F6",
    success: "#16A34A",
    warning: "#F59E0B",
    error: "#DC2626",
  },
  supportedClasses: ["Class 9", "Class 10"],
  supportedBoards: ["CBSE", "State Board (Expanding)"],
  supportedLanguages: [
    { code: "en", label: "English", nativeLabel: "EN" },
    { code: "hi", label: "Hindi", nativeLabel: "हिन्दी" },
    { code: "hinglish", label: "Hinglish", nativeLabel: "Hinglish" },
  ],
  curriculumYear: "2026-27",
};
