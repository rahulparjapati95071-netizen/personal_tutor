import type { LanguageCode } from "@/config/brand";
import type { AccordionItemData } from "@/components/ui/accordion";

export const landingContent = {
  hero: {
    badge: {
      en: "Built for CBSE Class 9 & 10 • English, हिन्दी & Hinglish",
      hi: "CBSE कक्षा 9 और 10 के लिए • हिंदी, अंग्रेज़ी और हिंग्लिश",
      hinglish: "CBSE Class 9 & 10 ke liye • Hindi, English aur Hinglish",
    },
    headline: {
      en: "Meet Your Personal AI Teacher.",
      hi: "मिलिए अपने पर्सनल AI शिक्षक से।",
      hinglish: "Miliye Apne Personal AI Teacher Se.",
    },
    subheadline: {
      en: "Learn smarter, understand faster, and improve every day with an AI teacher designed around your learning style.",
      hi: "अपनी सीखने की गति के अनुसार तैयार AI शिक्षक के साथ स्मार्ट तरीके से पढ़ें, कठिन कॉन्सेप्ट आसानी से समझें और हर दिन बेहतर बनें।",
      hinglish:
        "Apni learning style ke hisaab se banaye gaye AI teacher ke saath smartly padhein, concepts jaldi samjhein aur roz improve karein.",
    },
    primaryCta: {
      en: "Start Learning Free",
      hi: "मुफ़्त सीखना शुरू करें",
      hinglish: "Start Learning Free",
    },
    secondaryCta: {
      en: "Explore Features",
      hi: "विशेषताएँ देखें",
      hinglish: "Explore Features",
    },
    trustNote: {
      en: "No credit card required • Transparent AI explanations • Student privacy first",
      hi: "किसी कार्ड की आवश्यकता नहीं • पारदर्शी AI व्याख्या • छात्र गोपनीयता सर्वोपरि",
      hinglish: "Koi card zaroori nahi • Transparent AI explanations • Student privacy first",
    },
  },
  problemSolution: {
    eyebrow: {
      en: "Why traditional self-study gets stuck",
      hi: "सामान्य पढ़ाई में छात्र कहाँ अटकते हैं",
      hinglish: "Self-study mein students kahan atak jaate hain",
    },
    heading: {
      en: "Built to solve the real gaps students face every evening.",
      hi: "छात्रों की रोज़मर्रा की पढ़ाई की असली चुनौतियों का समाधान।",
      hinglish: "Students ki rozana ki padhai ki real problems ka structured solution.",
    },
    pairs: [
      {
        problem: {
          en: "Difficult concepts with textbook jargon",
          hi: "कठिन परिभाषाएँ और भारी भाषा",
          hinglish: "Textbook ki mushkil bhasha",
        },
        solution: {
          en: "Step-by-step explanations in simple English, pure Hindi, or natural Hinglish.",
          hi: "सरल हिंदी, अंग्रेज़ी या हिंग्लिश में स्टेप-बाय-स्टेप आसान व्याख्या।",
          hinglish: "Simple Hindi, English ya Hinglish mein step-by-step clear explanation.",
        },
      },
      {
        problem: {
          en: "Expensive private coaching & fixed timings",
          hi: "महँगी कोचिंग और तय समय की पाबंदी",
          hinglish: "Mehangi coaching aur fixed batch timings",
        },
        solution: {
          en: "Personal teaching support at home whenever a doubt comes up—with a generous Free plan.",
          hi: "जब भी डाउट आए घर से सीखें—पारदर्शी और किफ़ायती प्लान के साथ।",
          hinglish: "Jab bhi doubt aaye ghar se padhein—accessible Free plan ke saath.",
        },
      },
      {
        problem: {
          en: "No personal attention in crowded batches",
          hi: "भीड़ वाली कक्षा में व्यक्तिगत ध्यान न मिलना",
          hinglish: "Bheed wale batches mein personal attention ki kami",
        },
        solution: {
          en: "Adapts to your class, checks understanding with gentle questions, and never rushes.",
          hi: "आपकी कक्षा के अनुसार समझाता है, छोटे प्रश्न पूछता है और धैर्य से सिखाता है।",
          hinglish: "Aapki class ke hisaab se padhata hai aur bina jaldi kiye samajh check karta hai.",
        },
      },
      {
        problem: {
          en: "Limited practice & no personalized revision",
          hi: "कम अभ्यास और अनियोजित रिवीजन",
          hinglish: "Kam practice aur bina plan ka revision",
        },
        solution: {
          en: "Tracks weak concepts like valency or sign errors and builds targeted practice & revision.",
          hi: "कमज़ोर टॉपिक्स को पहचानकर सही समय पर अभ्यास और रिवीजन का सुझाव देता है।",
          hinglish: "Weak concepts track karke sahi waqt par targeted practice aur revision karwata hai.",
        },
      },
    ],
  },
  features: {
    eyebrow: {
      en: "Platform Capabilities",
      hi: "प्लेटफ़ॉर्म की विशेषताएँ",
      hinglish: "Platform Capabilities",
    },
    heading: {
      en: "Not a generic chatbot. A complete learning system.",
      hi: "केवल चैटबॉट नहीं—एक संपूर्ण शिक्षण प्रणाली।",
      hinglish: "Sirf ek chatbot nahi. Ek complete learning system.",
    },
    subheading: {
      en: "Designed around how CBSE Class 9 & 10 students actually understand, practice, and remember.",
      hi: "CBSE कक्षा 9 व 10 के छात्रों के समझने, अभ्यास करने और याद रखने के तरीके पर आधारित।",
      hinglish: "CBSE Class 9 & 10 students ke samajhne, practice karne aur yaad rakhne ke tarike par bana.",
    },
    items: [
      {
        id: "ai-teacher",
        title: {
          en: "Personal AI Teacher",
          hi: "पर्सनल AI शिक्षक",
          hinglish: "Personal AI Teacher",
        },
        description: {
          en: "Guides you patiently with hints and follow-up questions instead of dumping answers.",
          hi: "सीधे उत्तर देने के बजाय संकेत और प्रश्नों के माध्यम से समझ विकसित करता है।",
          hinglish: "Seedha answer dene ke bajay hints aur follow-up questions se samajh banata hai.",
        },
      },
      {
        id: "step-by-step",
        title: {
          en: "Step-by-Step Explanations",
          hi: "स्टेप-बाय-स्टेप व्याख्या",
          hinglish: "Step-by-Step Explanations",
        },
        description: {
          en: "Switch between Teach Me, Explain Simply, Step-by-Step, and Doubt Solving modes.",
          hi: "Teach Me, Explain Simply, Step-by-Step और Doubt Solving मोड में बदलें।",
          hinglish: "Teach Me, Explain Simply, Step-by-Step aur Doubt Solving modes mein padhein.",
        },
      },
      {
        id: "bilingual",
        title: {
          en: "Hindi, English & Hinglish",
          hi: "हिंदी, अंग्रेज़ी और हिंग्लिश",
          hinglish: "Hindi, English & Hinglish",
        },
        description: {
          en: "Clear Devanagari Hindi and comfortable Hinglish alongside standard English terms.",
          hi: "शुद्ध देवनागरी हिंदी और सरल हिंग्लिश के साथ अंग्रेज़ी तकनीकी शब्दों की समझ।",
          hinglish: "Accurate Devanagari Hindi aur natural Hinglish ke saath English terms ki clarity.",
        },
      },
      {
        id: "practice",
        title: {
          en: "AI Practice Questions",
          hi: "AI अभ्यास प्रश्न",
          hinglish: "AI Practice Questions",
        },
        description: {
          en: "MCQs, fill-in-the-blanks, numericals, and short answers tuned to your level.",
          hi: "MCQ, रिक्त स्थान, न्यूमेरिकल और लघु उत्तरीय प्रश्न आपकी तैयारी के अनुसार।",
          hinglish: "MCQs, fill-in-the-blanks, numericals aur short answers aapke level ke hisaab se.",
        },
      },
      {
        id: "tests",
        title: {
          en: "Personalized Tests",
          hi: "पर्सनलाइज़्ड टेस्ट",
          hinglish: "Personalized Tests",
        },
        description: {
          en: "Create chapter tests by difficulty and retake only the questions you missed.",
          hi: "अध्याय और कठिनाई स्तर चुनकर टेस्ट दें और गलत प्रश्नों का दोबारा अभ्यास करें।",
          hinglish: "Chapter aur difficulty select karke test dein aur galat sawalon ko retake karein.",
        },
      },
      {
        id: "memory",
        title: {
          en: "Learning Memory",
          hi: "लर्निंग मेमोरी",
          hinglish: "Learning Memory",
        },
        description: {
          en: "Remembers topics studied, recurring mistakes, and concepts needing revision.",
          hi: "पढ़े गए टॉपिक्स, दोहराई जाने वाली गलतियों और रिवीजन की ज़रूरत को याद रखता है।",
          hinglish: "Padhe hue topics, common mistakes aur pending revision ko yaad rakhta hai.",
        },
      },
      {
        id: "planner",
        title: {
          en: "Smart Study Planner",
          hi: "स्मार्ट स्टडी प्लानर",
          hinglish: "Smart Study Planner",
        },
        description: {
          en: "Builds realistic daily and weekly schedules with rest breaks—no overload.",
          hi: "आराम के समय के साथ व्यावहारिक दैनिक और साप्ताहिक अध्ययन योजना।",
          hinglish: "Rest breaks ke saath realistic daily aur weekly study timetable banata hai.",
        },
      },
      {
        id: "progress",
        title: {
          en: "Progress Tracking",
          hi: "प्रगति ट्रैकिंग",
          hinglish: "Progress Tracking",
        },
        description: {
          en: "Honest accuracy and chapter completion insights based on your actual sessions.",
          hi: "आपके वास्तविक अभ्यास और टेस्ट के आधार पर स्पष्ट प्रगति विश्लेषण।",
          hinglish: "Aapke actual quizzes aur sessions par based honest accuracy tracking.",
        },
      },
    ],
  },
  howItWorks: {
    eyebrow: {
      en: "How It Works",
      hi: "यह कैसे काम करता है",
      hinglish: "Kaise Kaam Karta Hai",
    },
    heading: {
      en: "Four focused steps from confusion to clarity.",
      hi: "उलझन से स्पष्टता तक के चार सरल चरण।",
      hinglish: "Confusion se clarity tak 4 simple steps.",
    },
    steps: [
      {
        step: "01",
        title: {
          en: "Choose your class",
          hi: "अपनी कक्षा चुनें",
          hinglish: "Apni class chunein",
        },
        description: {
          en: "Select CBSE Class 9 or Class 10 and your preferred language: Hindi, English, or Hinglish.",
          hi: "CBSE कक्षा 9 या 10 चुनें और हिंदी, अंग्रेज़ी या हिंग्लिश भाषा सेट करें।",
          hinglish: "CBSE Class 9 ya 10 aur apni pasandida bhasha (Hindi, English ya Hinglish) chunein.",
        },
      },
      {
        step: "02",
        title: {
          en: "Select a subject",
          hi: "विषय और अध्याय चुनें",
          hinglish: "Subject aur chapter chunein",
        },
        description: {
          en: "Pick Mathematics, Science, Social Science, English, or Hindi and jump to your chapter.",
          hi: "गणित, विज्ञान, सामाजिक विज्ञान, अंग्रेज़ी या हिंदी में से अपना अध्याय चुनें।",
          hinglish: "Maths, Science, Social Science, English ya Hindi mein se chapter select karein.",
        },
      },
      {
        step: "03",
        title: {
          en: "Learn with your AI teacher",
          hi: "AI शिक्षक के साथ सीखें",
          hinglish: "AI teacher ke saath seekhein",
        },
        description: {
          en: "Understand concepts step by step, ask follow-up doubts, and answer guided check-ins.",
          hi: "स्टेप-बाय-स्टेप कॉन्सेप्ट समझें, तुरंत सवाल पूछें और अपनी समझ जाँचें।",
          hinglish: "Step-by-step concepts samjhein, doubts poochein aur guided questions solve karein.",
        },
      },
      {
        step: "04",
        title: {
          en: "Practice and improve",
          hi: "अभ्यास करें और सुधारें",
          hinglish: "Practice karein aur improve karein",
        },
        description: {
          en: "Take adaptive quizzes, review mistakes politely, and revisit weak concepts over time.",
          hi: "क्विज़ हल करें, गलतियों को सुधारें और कमज़ोर टॉपिक्स का सही समय पर रिवीजन करें।",
          hinglish: "Adaptive quizzes dein, mistakes samjhein aur weak topics ko strengthen karein.",
        },
      },
    ],
  },
  benefits: {
    eyebrow: {
      en: "Curriculum & Outcomes",
      hi: "पाठ्यक्रम और लाभ",
      hinglish: "Curriculum & Benefits",
    },
    heading: {
      en: "Structured around CBSE Class 9 & 10 core subjects.",
      hi: "CBSE कक्षा 9 और 10 के मुख्य विषयों पर केंद्रित।",
      hinglish: "CBSE Class 9 & 10 ke core subjects ke liye structured.",
    },
    subheading: {
      en: "Starting with deep coverage of Class 10 Mathematics and Science, alongside Social Science, English, and Hindi.",
      hi: "कक्षा 10 गणित और विज्ञान की गहन सामग्री के साथ सामाजिक विज्ञान, अंग्रेज़ी और हिंदी का सहयोग।",
      hinglish:
        "Class 10 Mathematics aur Science ki deep coverage se shuru, saath mein Social Science, English aur Hindi.",
    },
    points: [
      {
        en: "Understand difficult concepts without memorizing blindly",
        hi: "रटने के बजाय कठिन कॉन्सेप्ट को जड़ से समझें",
        hinglish: "Ratta maarne ke bina mushkil concepts ko depth mein samjhein",
      },
      {
        en: "Build a calm daily practice habit with clear targets",
        hi: "स्पष्ट लक्ष्यों के साथ नियमित अभ्यास की आदत बनाएं",
        hinglish: "Clear daily goals ke saath regular practice ki habit banayein",
      },
      {
        en: "Identify recurring mistakes before school exams",
        hi: "परीक्षा से पहले बार-बार होने वाली गलतियों को पहचानें",
        hinglish: "School exams se pehle apni common mistakes identify karein",
      },
      {
        en: "Revise chapters systematically with saved notes",
        hi: "सेव किए गए नोट्स से अध्यायों का व्यवस्थित रिवीजन करें",
        hinglish: "Saved notes aur summaries se systematic chapter revision karein",
      },
    ],
    subjects: [
      { name: { en: "Mathematics", hi: "गणित", hinglish: "Mathematics" }, focus: "Priority • Class 9 & 10" },
      { name: { en: "Science", hi: "विज्ञान", hinglish: "Science" }, focus: "Priority • Class 9 & 10" },
      { name: { en: "Social Science", hi: "सामाजिक विज्ञान", hinglish: "Social Science" }, focus: "Class 9 & 10" },
      { name: { en: "English", hi: "अंग्रेज़ी", hinglish: "English" }, focus: "Class 9 & 10" },
      { name: { en: "Hindi", hi: "हिंदी", hinglish: "Hindi" }, focus: "Class 9 & 10" },
    ],
  },
  faq: {
    eyebrow: {
      en: "Questions & Answers",
      hi: "सामान्य प्रश्न",
      hinglish: "FAQ",
    },
    heading: {
      en: "Clear answers for students and parents.",
      hi: "छात्रों और अभिभावकों के लिए स्पष्ट उत्तर।",
      hinglish: "Students aur parents ke liye clear answers.",
    },
    items: {
      en: [
        {
          id: "hindi-support",
          question: "Can I study in Hindi or Hinglish instead of pure English?",
          answer:
            "Yes. You can switch between English, Hindi (Devanagari script), and Hinglish at any time. For Hindi-medium students, the AI teacher explains concepts in clear Hindi while also introducing key English exam terms when helpful.",
        },
        {
          id: "just-answers",
          question: "Will the AI just give me homework answers?",
          answer:
            "No. VIDYAAI is designed to teach, not to do homework for you. It starts with simple explanations or hints, walks through reasoning step by step, and asks quick check-in questions so you genuinely understand the concept.",
        },
        {
          id: "cbse-affiliation",
          question: "Is VIDYAAI officially affiliated with CBSE or NCERT?",
          answer:
            "No. VIDYAAI is an independent AI learning platform aligned to CBSE Class 9 and Class 10 subject areas. Students should always cross-check important formulas and definitions with their school textbooks.",
        },
        {
          id: "privacy-safety",
          question: "How is student privacy protected, especially for younger learners?",
          answer:
            "Student learning records are isolated per account, never sold, and never used for advertising. For students under 18, our onboarding flow includes clear parental consent and privacy controls aligned with applicable Indian DPDP standards.",
        },
        {
          id: "pricing-cancel",
          question: "Can I start for free and cancel a paid plan anytime?",
          answer:
            "Yes. The Free plan lets you try the AI teacher and practice quizzes with no payment details required. Any future paid subscription can be paused or cancelled directly from Account Settings with no hidden steps.",
        },
      ],
      hi: [
        {
          id: "hindi-support",
          question: "क्या मैं अंग्रेज़ी के बजाय हिंदी या हिंग्लिश में पढ़ सकता/सकती हूँ?",
          answer:
            "हाँ। आप कभी भी हिंदी (देवनागरी), अंग्रेज़ी या हिंग्लिश चुन सकते हैं। हिंदी माध्यम के छात्रों को स्पष्ट हिंदी में समझाया जाता है और ज़रूरत पड़ने पर मुख्य अंग्रेज़ी शब्द भी बताए जाते हैं।",
        },
        {
          id: "just-answers",
          question: "क्या AI केवल होमवर्क के उत्तर दे देगा?",
          answer:
            "नहीं। VIDYAAI को सिखाने के लिए बनाया गया है। यह पहले आसान संकेत और स्टेप-बाय-स्टेप तर्क देता है और छोटे प्रश्न पूछकर सुनिश्चित करता है कि आपको विषय सच में समझ आ गया है।",
        },
        {
          id: "cbse-affiliation",
          question: "क्या VIDYAAI आधिकारिक रूप से CBSE या NCERT से जुड़ा है?",
          answer:
            "नहीं। VIDYAAI एक स्वतंत्र AI शिक्षण मंच है जो CBSE कक्षा 9 और 10 के विषयों के अनुसार बनाया गया है। छात्रों को अपनी पाठ्यपुस्तकों से भी मिलान करना चाहिए।",
        },
        {
          id: "privacy-safety",
          question: "छात्रों के डेटा और गोपनीयता की सुरक्षा कैसे की जाती है?",
          answer:
            "हर छात्र का डेटा सुरक्षित और अलग रखा जाता है, और कभी भी विज्ञापन या डेटा बिक्री के लिए उपयोग नहीं होता। नाबालिग छात्रों के लिए अभिभावक सहमति की प्रक्रिया शामिल है।",
        },
        {
          id: "pricing-cancel",
          question: "क्या मैं मुफ़्त शुरुआत कर सकता हूँ और प्लान कभी भी रद्द कर सकता हूँ?",
          answer:
            "हाँ। फ्री प्लान के लिए किसी कार्ड की ज़रूरत नहीं है। पेड प्लान को आप अपनी अकाउंट सेटिंग्स से कभी भी आसानी से बंद कर सकते हैं।",
        },
      ],
      hinglish: [
        {
          id: "hindi-support",
          question: "Kya main English ki jagah Hindi ya Hinglish mein padh sakta hoon?",
          answer:
            "Haan. Aap kabhi bhi Hindi (Devanagari), English ya Hinglish switch kar sakte hain. Hindi-medium students ko clear Hindi mein samjhaya jata hai aur zaroori English terms bhi bataye jaate hain.",
        },
        {
          id: "just-answers",
          question: "Kya AI sirf homework ke answers copy karne ke liye de dega?",
          answer:
            "Nahi. VIDYAAI sikhane ke liye bana hai. Pehle hints aur step-by-step logic deta hai, aur chhote check-in questions poochta hai taaki concept sach mein clear ho.",
        },
        {
          id: "cbse-affiliation",
          question: "Kya VIDYAAI CBSE ya NCERT se officially affiliated hai?",
          answer:
            "Nahi. VIDYAAI ek independent AI learning platform hai jo CBSE Class 9 aur 10 ke syllabus topics ke hisaab se bana hai. Apni NCERT textbook se hamesha verify karein.",
        },
        {
          id: "privacy-safety",
          question: "Students ka data aur privacy kaise safe rehti hai?",
          answer:
            "Har student ka data isolated rehta hai, ads ke liye use nahi hota aur kisi ko becha nahi jata. Under-18 students ke liye parental consent flow shamil hai.",
        },
        {
          id: "pricing-cancel",
          question: "Kya main Free start kar sakta hoon aur plan kabhi bhi cancel kar sakta hoon?",
          answer:
            "Haan. Free plan bina kisi card ke shuru hota hai. Kisi bhi paid plan ko Account Settings se kabhi bhi bina kisi hidden step ke cancel kiya ja sakta hai.",
        },
      ],
    } satisfies Record<LanguageCode, AccordionItemData[]>,
  },
  finalCta: {
    heading: {
      en: "Your Personal Learning Journey Starts Here.",
      hi: "आपकी व्यक्तिगत सीखने की यात्रा यहीं से शुरू होती है।",
      hinglish: "Your Personal Learning Journey Starts Here.",
    },
    subtext: {
      en: "Set up your class, subject, and preferred language in under two minutes.",
      hi: "दो मिनट से कम समय में अपनी कक्षा, विषय और भाषा चुनकर शुरुआत करें।",
      hinglish: "2 minute se kam mein apni class, subject aur language set karke shuru karein.",
    },
    button: {
      en: "Start Learning Free",
      hi: "मुफ़्त सीखना शुरू करें",
      hinglish: "Start Learning Free",
    },
  },
};
