import {
  getActive2027Chapters,
  getExamSubjectById,
  SYLLABUS_VERSION_2027,
} from "@/lib/exam-intelligence/curriculum-2027";
import type {
  ExamChapterDefinition,
  ExamClassLevel,
  ExamSubjectCatalogItem,
  ExtractedPYQQuestion,
} from "@/lib/exam-intelligence/types";
import type {
  AcademicSessionId,
  HighlightCategory,
  HighlightColorGroup,
  NcertChapterContent,
  NcertMedium,
  NcertParagraph,
  ParagraphContentKind,
} from "../types";
import {
  buildNcertDocumentRecord,
  getCleanQuestionsForChapter,
  isOfficialHindiNcertAvailable,
} from "./ncert-document-registry";

interface CuratedParagraphSpec {
  sectionNumber: string;
  sectionTitleEn: string;
  sectionTitleHi: string;
  pageNumber: number;
  contentKind: ParagraphContentKind;
  textEn: string;
  textHi: string;
  formulaDisplay?: string;
  tableDataEn?: { headers: string[]; rows: string[][] };
  tableDataHi?: { headers: string[]; rows: string[][] };
  diagramMetaEn?: { title: string; caption: string; labels: string[] };
  diagramMetaHi?: { title: string; caption: string; labels: string[] };
  associatedConcepts: string[];
  preferredCategory?: HighlightCategory;
}

/**
 * Curated open-syllabus structured NCERT chapter study corpus.
 * Copyrighted verbatim NCERT PDFs are NOT embedded here; each entry provides
 * original curriculum-aligned textbook structure, formulas, reactions, tables,
 * and concept IDs mapped directly to official CBSE 2026-27 topics and PYQs.
 */
const CURATED_CHAPTER_CORPUS: Record<string, CuratedParagraphSpec[]> = {
  "c10-math-ch1": [
    {
      sectionNumber: "1.1",
      sectionTitleEn: "Introduction & Prime Factorisation",
      sectionTitleHi: "भूमिका और अभाज्य गुणनखंडन",
      pageNumber: 1,
      contentKind: "paragraph",
      textEn:
        "Every composite number can be broken down into a product of prime numbers using a factor tree. Under the rationalized CBSE 2026–27 syllabus, Euclid's Division Lemma and terminating/non-terminating decimal theorems are excluded; board testing focuses on prime factorisation, HCF-LCM applications, and irrationality proofs.",
      textHi:
        "प्रत्येक भाज्य संख्या को गुणनखंड वृक्ष की सहायता से अभाज्य संख्याओं के गुणनफल के रूप में व्यक्त किया जा सकता है। संशोधित CBSE 2026–27 पाठ्यक्रम के अनुसार यूक्लिड विभाजन प्रमेयिका हटाई गई है; परीक्षा में अभाज्य गुणनखंडन, HCF–LCM तथा अपरिमेयता सिद्ध करने पर मुख्य ध्यान है।",
      associatedConcepts: [],
    },
    {
      sectionNumber: "1.2",
      sectionTitleEn: "Fundamental Theorem of Arithmetic",
      sectionTitleHi: "अंकगणित की आधारभूत प्रमेय",
      pageNumber: 2,
      contentKind: "theorem",
      textEn:
        "Theorem 1.1 (Fundamental Theorem of Arithmetic): Every composite number can be expressed (factorised) as a product of primes, and this factorisation is unique, apart from the order in which the prime factors occur.",
      textHi:
        "प्रमेय 1.1 (अंकगणित की आधारभूत प्रमेय): प्रत्येक भाज्य संख्या को अभाज्य संख्याओं के एक गुणनफल के रूप में व्यक्त (गुणनखंडित) किया जा सकता है, तथा यह गुणनखंडन अभाज्य गुणनखंडों के आने वाले क्रम के बिना अद्वितीय होता है।",
      formulaDisplay: "N = p₁^{a₁} × p₂^{a₂} × ... × p_k^{a_k}  (p₁ < p₂ < ... < p_k)",
      associatedConcepts: ["c10-m1-fta"],
      preferredCategory: "important_definition",
    },
    {
      sectionNumber: "1.2",
      sectionTitleEn: "Fundamental Theorem of Arithmetic",
      sectionTitleHi: "अंकगणित की आधारभूत प्रमेय",
      pageNumber: 3,
      contentKind: "formula",
      textEn:
        "For any two positive integers a and b, HCF(a, b) equals the product of the smallest power of each common prime factor, whereas LCM(a, b) equals the product of the greatest power of each prime factor involved in the numbers. Crucially, HCF(a, b) × LCM(a, b) = a × b (this identity holds strictly for two integers, not three). Also, a number 6^n or 4^n ends with the digit 0 only if its prime factorisation contains both 2 and 5.",
      textHi:
        "किन्हीं दो धनात्मक पूर्णांकों a और b के लिए, HCF(a, b) उभयनिष्ठ अभाज्य गुणनखंडों की सबसे छोटी घातों का गुणनफल होता है, तथा LCM(a, b) संख्याओं से संबद्ध प्रत्येक अभाज्य गुणनखंड की सबसे बड़ी घातों का गुणनफल होता है। सूत्र: HCF(a, b) × LCM(a, b) = a × b। संख्या 6^n या 4^n अंक 0 पर तभी समाप्त होगी जब उसके गुणनखंड में 2 और 5 दोनों हों।",
      formulaDisplay: "HCF(a, b) × LCM(a, b) = a × b",
      associatedConcepts: ["c10-m1-fta"],
      preferredCategory: "frequently_asked",
    },
    {
      sectionNumber: "1.3",
      sectionTitleEn: "Revisiting Irrational Numbers",
      sectionTitleHi: "अपरिमेय संख्याओं का पुनर्भ्रमण",
      pageNumber: 5,
      contentKind: "theorem",
      textEn:
        "Theorem 1.2: Let p be a prime number. If p divides a², then p divides a, where a is a positive integer. Using proof by contradiction, assume √2 = a/b where a and b are coprime integers (b ≠ 0). Squaring gives 2b² = a², so 2 divides a² and hence 2 divides a. Substituting a = 2c shows 2 also divides b, contradicting coprimality.",
      textHi:
        "प्रमेय 1.2: मान लीजिए p एक अभाज्य संख्या है। यदि p, a² को विभाजित करती है, तो p, a को भी विभाजित करेगी, जहाँ a एक धनात्मक पूर्णांक है। विरोधाभास विधि से √2, √3 या √5 को अपरिमेय सिद्ध करने हेतु इसे सह-अभाज्य पूर्णांकों a/b के रूप में मानकर दोनों पक्षों का वर्ग करते हैं।",
      formulaDisplay: "p | a²  ⇒  p | a   (p prime)  |  √2 ∉ ℚ",
      associatedConcepts: ["c10-m1-irrat"],
      preferredCategory: "frequently_asked",
    },
  ],
  "c10-math-ch4": [
    {
      sectionNumber: "4.1",
      sectionTitleEn: "Standard Form of a Quadratic Equation",
      sectionTitleHi: "द्विघात समीकरण का मानक रूप",
      pageNumber: 1,
      contentKind: "definition",
      textEn:
        "A quadratic equation in the variable x is an equation of the form ax² + bx + c = 0, where a, b, c are real numbers and a ≠ 0. Any value α satisfying aα² + bα + c = 0 is called a root (or zero) of the quadratic equation.",
      textHi:
        "चर x में एक द्विघात समीकरण ax² + bx + c = 0 के प्रकार की होती है, जहाँ a, b, c वास्तविक संख्याएँ हैं और a ≠ 0 है।",
      formulaDisplay: "ax² + bx + c = 0   (a ≠ 0)",
      associatedConcepts: ["c10-m4-roots"],
      preferredCategory: "important_definition",
    },
    {
      sectionNumber: "4.3",
      sectionTitleEn: "Quadratic Formula & Discriminant",
      sectionTitleHi: "द्विघाती सूत्र और विविक्तकर",
      pageNumber: 4,
      contentKind: "formula",
      textEn:
        "For ax² + bx + c = 0 (a ≠ 0), the discriminant is D = b² - 4ac and the roots are given by the quadratic formula x = (-b ± √(b² - 4ac)) / (2a). Nature of roots: (i) Two distinct real roots if b² - 4ac > 0; (ii) Two equal real roots if b² - 4ac = 0; (iii) No real roots if b² - 4ac < 0.",
      textHi:
        "समीकरण ax² + bx + c = 0 का विविक्तकर D = b² - 4ac होता है तथा मूल द्विघाती सूत्र x = (-b ± √(b² - 4ac)) / (2a) से प्राप्त होते हैं। मूलों की प्रकृति: D > 0 पर दो भिन्न वास्तविक मूल, D = 0 पर दो बराबर वास्तविक मूल, और D < 0 पर कोई वास्तविक मूल नहीं।",
      formulaDisplay: "D = b² - 4ac   |   x = (-b ± √D) / (2a)",
      associatedConcepts: ["c10-m4-disc", "c10-m4-roots"],
      preferredCategory: "frequently_asked",
    },
    {
      sectionNumber: "4.4",
      sectionTitleEn: "Situational Word Problems",
      sectionTitleHi: "व्यावहारिक इबारती प्रश्न",
      pageNumber: 6,
      contentKind: "example",
      textEn:
        "CBSE board Section D (5-mark) and Section E case-based questions frequently model train speed-time (t = d/v), upstream/downstream boat motion (v_up = v - u, v_down = v + u), pipe-filling rates, and rectangular area constraints into quadratic equations. Always discard negative physical quantities like negative speed or time.",
      textHi:
        "CBSE बोर्ड परीक्षा के 5-अंक के प्रश्नों में रेलगाड़ी की चाल, धारा के प्रतिकूल/अनुकूल नाव की चाल तथा आयत के क्षेत्रफल से जुड़े व्यावहारिक प्रश्न पूछे जाते हैं। ऋणात्मक चाल या समय को अमान्य मानकर त्याग देना चाहिए।",
      associatedConcepts: ["c10-m4-word"],
      preferredCategory: "numerical_concept",
    },
  ],
  "c10-math-ch6": [
    {
      sectionNumber: "6.2",
      sectionTitleEn: "Basic Proportionality Theorem (Thales's Theorem)",
      sectionTitleHi: "आधारभूत आनुपातिकता प्रमेय (थेल्स प्रमेय)",
      pageNumber: 2,
      contentKind: "theorem",
      textEn:
        "Theorem 6.1 (BPT): If a line is drawn parallel to one side of a triangle to intersect the other two sides in distinct points, the other two sides are divided in the same ratio. That is, in ΔABC, if DE ∥ BC intersects AB at D and AC at E, then AD/DB = AE/EC.",
      textHi:
        "प्रमेय 6.1 (आधारभूत आनुपातिकता प्रमेय): यदि किसी त्रिभुज की एक भुजा के समांतर अन्य दो भुजाओं को भिन्न-भिन्न बिंदुओं पर प्रतिच्छेद करने के लिए एक रेखा खींची जाए, तो ये अन्य दो भुजाएँ एक ही अनुपात में विभाजित हो जाती हैं (AD/DB = AE/EC)।",
      formulaDisplay: "DE ∥ BC  ⇒  AD / DB = AE / EC",
      diagramMetaEn: {
        title: "Diagram 6.1: Triangle ABC with DE ∥ BC",
        caption: "Construct perpendiculars EN ⊥ AB and DM ⊥ AC; compare areas of ΔADE, ΔBDE, and ΔCDE.",
        labels: ["A", "D", "E", "B", "C", "AD/DB = AE/EC"],
      },
      diagramMetaHi: {
        title: "चित्र 6.1: त्रिभुज ABC जिसमें DE ∥ BC",
        caption: "EN ⊥ AB तथा DM ⊥ AC लंब खींचकर त्रिभुजों के क्षेत्रफलों की तुलना करें।",
        labels: ["A", "D", "E", "B", "C", "AD/DB = AE/EC"],
      },
      associatedConcepts: ["c10-m6-bpt"],
      preferredCategory: "frequently_asked",
    },
    {
      sectionNumber: "6.3",
      sectionTitleEn: "Criteria for Similarity of Triangles",
      sectionTitleHi: "त्रिभुजों की समरूपता के लिए कसौटियाँ",
      pageNumber: 4,
      contentKind: "definition",
      textEn:
        "Two triangles are similar (ΔABC ~ ΔDEF) if their corresponding angles are equal and their corresponding sides are in the same ratio. Core similarity criteria: AAA (or AA), SSS, and SAS. Note: Under the 2026–27 CBSE syllabus, Theorem 6.6 (ratio of areas) and Pythagoras theorem proof are excluded; riders focus on AA/SAS/SSS and BPT.",
      textHi:
        "दो त्रिभुज समरूप होते हैं यदि उनके संगत कोण बराबर हों तथा संगत भुजाएँ एक ही अनुपात में हों। मुख्य कसौटियाँ: AAA (या AA), SSS, और SAS।",
      formulaDisplay: "ΔABC ~ ΔDEF  ⇔  ∠A=∠D, ∠B=∠E, ∠C=∠F  and  AB/DE = BC/EF = AC/DF",
      associatedConcepts: ["c10-m6-sim"],
      preferredCategory: "important_definition",
    },
  ],
  "c10-math-ch8": [
    {
      sectionNumber: "8.1",
      sectionTitleEn: "Trigonometric Ratios & Standard Angles",
      sectionTitleHi: "त्रिकोणमितीय अनुपात और विशिष्ट कोण",
      pageNumber: 1,
      contentKind: "table",
      textEn:
        "In a right triangle ABC right-angled at B, sin A = Perpendicular/Hypotenuse, cos A = Base/Hypotenuse, tan A = Perpendicular/Base = sin A / cos A. Standard values at 0°, 30°, 45°, 60°, and 90° are tested extensively in 1-mark MCQs and 2/3-mark evaluation problems.",
      textHi:
        "समकोण त्रिभुज ABC (∠B = 90°) में sin A = लंब/कर्ण, cos A = आधार/कर्ण, tan A = लंब/आधार। 0°, 30°, 45°, 60° तथा 90° के मान बहुविकल्पीय एवं 2–3 अंकों के प्रश्नों में बार-बार पूछे जाते हैं।",
      tableDataEn: {
        headers: ["Angle θ", "0°", "30°", "45°", "60°", "90°"],
        rows: [
          ["sin θ", "0", "1/2", "1/√2", "√3/2", "1"],
          ["cos θ", "1", "√3/2", "1/√2", "1/2", "0"],
          ["tan θ", "0", "1/√3", "1", "√3", "Not defined"],
        ],
      },
      tableDataHi: {
        headers: ["कोण θ", "0°", "30°", "45°", "60°", "90°"],
        rows: [
          ["sin θ", "0", "1/2", "1/√2", "√3/2", "1"],
          ["cos θ", "1", "√3/2", "1/√2", "1/2", "0"],
          ["tan θ", "0", "1/√3", "1", "√3", "अपरिभाषित"],
        ],
      },
      associatedConcepts: ["c10-m8-ratios"],
      preferredCategory: "frequently_asked",
    },
    {
      sectionNumber: "8.3",
      sectionTitleEn: "Trigonometric Identities",
      sectionTitleHi: "त्रिकोणमितीय सर्वसमिकाएँ",
      pageNumber: 4,
      contentKind: "formula",
      textEn:
        "Three fundamental Pythagorean identities hold for valid acute angles: (1) sin²A + cos²A = 1, (2) 1 + tan²A = sec²A (0° ≤ A < 90°), and (3) 1 + cot²A = cosec²A (0° < A ≤ 90°). Complementary angle formulas (sin(90°-A)=cos A) were removed in the rationalized syllabus.",
      textHi:
        "तीन मुख्य त्रिकोणमितीय सर्वसमिकाएँ: (1) sin²A + cos²A = 1, (2) 1 + tan²A = sec²A, तथा (3) 1 + cot²A = cosec²A। इनका उपयोग सिद्ध करने वाले प्रश्नों में होता है।",
      formulaDisplay: "sin²θ + cos²θ = 1   |   sec²θ - tan²θ = 1   |   cosec²θ - cot²θ = 1",
      associatedConcepts: ["c10-m8-id"],
      preferredCategory: "important_formula",
    },
  ],
  "c10-sci-ch1": [
    {
      sectionNumber: "1.1",
      sectionTitleEn: "Chemical Equations & Balancing",
      sectionTitleHi: "रासायनिक समीकरण और संतुलन",
      pageNumber: 1,
      contentKind: "paragraph",
      textEn:
        "A chemical equation must be balanced to satisfy the Law of Conservation of Mass: the total number of atoms of each element remains equal on reactant and product sides. Include physical states (s), (l), (g), and (aq) along with reaction conditions such as Δ (heat) or sunlight.",
      textHi:
        "द्रव्यमान संरक्षण के नियम के पालन हेतु रासायनिक समीकरण को संतुलित करना आवश्यक है ताकि अभिकारकों और उत्पादों दोनों ओर प्रत्येक तत्व के परमाणुओं की संख्या समान रहे।",
      associatedConcepts: ["c10-s1-types"],
      preferredCategory: "syllabus_critical",
    },
    {
      sectionNumber: "1.2",
      sectionTitleEn: "Types of Chemical Reactions",
      sectionTitleHi: "रासायनिक अभिक्रियाओं के प्रकार",
      pageNumber: 3,
      contentKind: "reaction",
      textEn:
        "Key reaction classes: (1) Combination: CaO(s) + H₂O(l) → Ca(OH)₂(aq) + Heat (exothermic slaking of lime); (2) Thermal & Photolytic Decomposition: 2FeSO₄(s) → Fe₂O₃(s) + SO₂(g) + SO₃(g), 2AgCl(s) → 2Ag(s) + Cl₂(g) in sunlight; (3) Displacement: Fe(s) + CuSO₄(aq) → FeSO₄(aq) + Cu(s); (4) Double Displacement (precipitation): Na₂SO₄(aq) + BaCl₂(aq) → BaSO₄(s)↓ + 2NaCl(aq).",
      textHi:
        "मुख्य अभिक्रियाएँ: (1) संयोजन: CaO + H₂O → Ca(OH)₂ + ऊष्मा; (2) ऊष्मीय एवं प्रकाशीय वियोजन: 2FeSO₄ → Fe₂O₃ + SO₂ + SO₃, तथा सूर्य के प्रकाश में 2AgCl → 2Ag + Cl₂; (3) विस्थापन: Fe + CuSO₄ → FeSO₄ + Cu; (4) द्विविस्थापन (अवक्षेपण): Na₂SO₄ + BaCl₂ → BaSO₄↓ + 2NaCl।",
      formulaDisplay: "2Pb(NO₃)₂(s) —Δ→ 2PbO(s) + 4NO₂(g) [brown fumes] + O₂(g)",
      associatedConcepts: ["c10-s1-types"],
      preferredCategory: "scientific_reaction",
    },
    {
      sectionNumber: "1.3",
      sectionTitleEn: "Oxidation, Reduction & Redox Reactions",
      sectionTitleHi: "उपचयन, अपचयन और रेडॉक्स अभिक्रियाएँ",
      pageNumber: 6,
      contentKind: "definition",
      textEn:
        "Oxidation is the gain of oxygen or loss of hydrogen; Reduction is the loss of oxygen or gain of hydrogen. In CuO + H₂ → Cu + H₂O, CuO is reduced to Cu (oxidising agent) while H₂ is oxidised to H₂O (reducing agent). Corrosion and rancidity are practical consequences of oxidation.",
      textHi:
        "ऑक्सीकरण (उपचयन) में ऑक्सीजन की वृद्धि या हाइड्रोजन का ह्रास होता है, जबकि अपचयन में ऑक्सीजन का ह्रास या हाइड्रोजन की वृद्धि होती है। CuO + H₂ → Cu + H₂O में CuO अपचयित होता है तथा H₂ उपचयित होता है।",
      formulaDisplay: "CuO + H₂ —Δ→ Cu + H₂O   (Redox Reaction)",
      associatedConcepts: ["c10-s1-redox"],
      preferredCategory: "frequently_asked",
    },
  ],
  "c10-sci-ch2": [
    {
      sectionNumber: "2.2",
      sectionTitleEn: "pH Scale & Importance in Everyday Life",
      sectionTitleHi: "pH स्केल और दैनिक जीवन में महत्व",
      pageNumber: 3,
      contentKind: "definition",
      textEn:
        "The pH scale measures hydrogen ion concentration [H⁺(aq)] from 0 (very acidic) to 14 (very alkaline), with pH = 7 neutral. Tooth enamel (calcium hydroxyapatite) begins to corrode when mouth pH drops below 5.5; acid rain has pH < 5.6; bee sting injects methanoic acid neutralised by mild baking soda.",
      textHi:
        "pH स्केल विलयन में हाइड्रोजन आयन की सांद्रता मापता है (0 से 14, उदासीन pH = 7)। मुँह का pH 5.5 से कम होने पर दाँतों का क्षय प्रारंभ होता है। अम्लीय वर्षा का pH 5.6 से कम होता है।",
      associatedConcepts: ["c10-s2-ph"],
      preferredCategory: "competency_based",
    },
    {
      sectionNumber: "2.4",
      sectionTitleEn: "Chlor-Alkali Process & Important Salts",
      sectionTitleHi: "क्लोर-क्षार प्रक्रिया और महत्वपूर्ण लवण",
      pageNumber: 5,
      contentKind: "reaction",
      textEn:
        "Passing electricity through aqueous brine (NaCl) produces NaOH, Cl₂ (at anode), and H₂ (at cathode). Bleaching powder: Ca(OH)₂ + Cl₂ → CaOCl₂ + H₂O. Baking soda (NaHCO₃) decomposes on heating to Na₂CO₃; Washing soda is Na₂CO₃·10H₂O; Plaster of Paris (CaSO₄·½H₂O) sets into Gypsum (CaSO₄·2H₂O) with water.",
      textHi:
        "ब्राइन के विद्युत अपघटन (क्लोर-क्षार प्रक्रिया) से NaOH, Cl₂ तथा H₂ प्राप्त होते हैं। विरंजक चूर्ण (CaOCl₂), बेकिंग सोडा (NaHCO₃), धोने का सोडा (Na₂CO₃·10H₂O) और प्लास्टर ऑफ पेरिस (CaSO₄·½H₂O) के सूत्र व समीकरण बोर्ड परीक्षा के लिए अत्यंत महत्वपूर्ण हैं।",
      formulaDisplay: "CaSO₄·½H₂O + 1½H₂O → CaSO₄·2H₂O (Gypsum)",
      associatedConcepts: ["c10-s2-salts"],
      preferredCategory: "scientific_reaction",
    },
  ],
  "c10-sci-ch5": [
    {
      sectionNumber: "5.2",
      sectionTitleEn: "Nutrition: Photosynthesis & Human Digestion",
      sectionTitleHi: "पोषण: प्रकाश संश्लेषण एवं मानव पाचन",
      pageNumber: 2,
      contentKind: "reaction",
      textEn:
        "Autotrophs convert CO₂ and H₂O into carbohydrates in the presence of sunlight and chlorophyll: 6CO₂ + 12H₂O → C₆H₁₂O₆ + 6O₂ + 6H₂O. Three key events: absorption of light by chlorophyll, conversion to chemical energy & photolysis of water, and reduction of CO₂ to carbohydrates. In humans, salivary amylase breaks starch, pepsin (in acidic HCl medium) digests proteins, bile emulsifies fats, and villi absorb nutrients.",
      textHi:
        "स्वपोषी जीव क्लोरोफिल और सूर्य के प्रकाश की उपस्थिति में CO₂ तथा जल से कार्बोहाइड्रेट का निर्माण करते हैं। मानव पाचन तंत्र में लार एमाइलेस, पेप्सिन (अम्लीय HCl माध्यम में), पित्त रस (वसा का इमल्सीकरण) तथा दीर्घरोम (villi) प्रमुख भूमिका निभाते हैं।",
      formulaDisplay: "6CO₂ + 12H₂O —Chlorophyll / Sunlight→ C₆H₁₂O₆ + 6O₂ + 6H₂O",
      associatedConcepts: ["c10-s5-nutr"],
      preferredCategory: "frequently_asked",
    },
    {
      sectionNumber: "5.4",
      sectionTitleEn: "Transportation & Excretion (Heart & Nephron)",
      sectionTitleHi: "वहन एवं उत्सर्जन (हृदय तथा नेफ्रॉन)",
      pageNumber: 5,
      contentKind: "diagram",
      textEn:
        "Humans have double circulation (pulmonary + systemic) through a 4-chambered heart preventing mixing of oxygenated and deoxygenated blood. In kidneys, each nephron filters blood via Bowman's capsule and glomerulus, followed by selective reabsorption of glucose, amino acids, salts, and water along the tubule.",
      textHi:
        "मानव हृदय के चार कोष्ठक ऑक्सीजनित और विऑक्सीजनित रक्त को मिलने से रोकते हैं (दोहरा परिसंचरण)। वृक्क की निस्यंदन इकाई नेफ्रॉन (वृक्काणु) है जहाँ बोमन संपुट और केशिकागुच्छ निस्यंदन करते हैं।",
      diagramMetaEn: {
        title: "Diagram 5.10 & 5.14: Double Circulation & Nephron Structure",
        caption: "CBSE commonly tests labelling of Vena Cava, Aorta, Pulmonary Vein/Artery, Glomerulus, and Bowman's Capsule.",
        labels: ["Glomerulus", "Bowman's Capsule", "Tubular Reabsorption", "Collecting Duct"],
      },
      diagramMetaHi: {
        title: "चित्र 5.10 व 5.14: दोहरा परिसंचरण और वृक्काणु (नेफ्रॉन)",
        caption: "महाधमनी, महाशिरा, केशिकागुच्छ व बोमन संपुट का नामांकन परीक्षा में पूछा जाता है।",
        labels: ["केशिकागुच्छ", "बोमन संपुट", "पुनरावशोषण", "संग्राहक वाहिनी"],
      },
      associatedConcepts: ["c10-s5-trans"],
      preferredCategory: "important_diagram",
    },
  ],
  "c10-sci-ch9": [
    {
      sectionNumber: "9.2",
      sectionTitleEn: "Spherical Mirrors, Ray Diagrams & Mirror Formula",
      sectionTitleHi: "गोलीय दर्पण, किरण आरेख और दर्पण सूत्र",
      pageNumber: 2,
      contentKind: "formula",
      textEn:
        "Under New Cartesian Sign Convention, object distance u is always negative, focal length f of a concave mirror is negative and convex mirror is positive. Mirror formula: 1/f = 1/v + 1/u, and magnification m = h'/h = -v/u. A negative m indicates a real and inverted image.",
      textHi:
        "नई कार्तीय चिह्न परिपाटी के अनुसार बिंब दूरी u सदैव ऋणात्मक होती है; अवतल दर्पण की फोकस दूरी f ऋणात्मक तथा उत्तल दर्पण की धनात्मक होती है। दर्पण सूत्र: 1/f = 1/v + 1/u तथा आवर्धन m = -v/u।",
      formulaDisplay: "1/f = 1/v + 1/u   |   m = h'/h = -v/u",
      associatedConcepts: ["c10-s9-mir"],
      preferredCategory: "frequently_asked",
    },
    {
      sectionNumber: "9.3",
      sectionTitleEn: "Refraction, Snell's Law, Lens Formula & Power",
      sectionTitleHi: "अपवर्तन, स्नेल का नियम, लेंस सूत्र और लेंस की क्षमता",
      pageNumber: 5,
      contentKind: "formula",
      textEn:
        "Snell's law of refraction: sin i / sin r = n₂₁ = v₁ / v₂. Lens formula: 1/f = 1/v - 1/u; magnification m = +v/u. Power of a lens P = 1/f (in metres) measured in Dioptre (D); convex lenses have positive power and concave lenses have negative power.",
      textHi:
        "स्नेल का अपवर्तन नियम: sin i / sin r = नियतांक (अपवर्तनांक)। लेंस सूत्र: 1/f = 1/v - 1/u, आवर्धन m = v/u, तथा लेंस की क्षमता P = 1/f (मीटर में), मात्रक डाइऑप्टर (D)।",
      formulaDisplay: "1/f = 1/v - 1/u   |   P = 1/f(m) Dioptre",
      associatedConcepts: ["c10-s9-lens"],
      preferredCategory: "numerical_concept",
    },
  ],
  "c10-sci-ch11": [
    {
      sectionNumber: "11.4",
      sectionTitleEn: "Ohm's Law, Resistance & Series-Parallel Circuits",
      sectionTitleHi: "ओम का नियम, प्रतिरोध एवं श्रेणी-पार्श्व संयोजन",
      pageNumber: 3,
      contentKind: "formula",
      textEn:
        "Ohm's Law: At constant temperature, potential difference V across a metallic conductor is directly proportional to current I (V = IR). Resistance R = ρL/A depends on length L, cross-sectional area A, and material resistivity ρ (in Ω·m). Equivalent resistance: R_s = R₁ + R₂ + R₃ (series) and 1/R_p = 1/R₁ + 1/R₂ + 1/R₃ (parallel).",
      textHi:
        "ओम का नियम: नियत ताप पर चालक के सिरों का विभवांतर V प्रवाहित धारा I के समानुपाती होता है (V = IR)। प्रतिरोध R = ρL/A। श्रेणीक्रम में R_s = R₁ + R₂ और पार्श्वक्रम में 1/R_p = 1/R₁ + 1/R₂।",
      formulaDisplay: "V = I·R   |   R = ρ(L/A)   |   1/R_p = 1/R₁ + 1/R₂",
      associatedConcepts: ["c10-s11-ohm"],
      preferredCategory: "frequently_asked",
    },
    {
      sectionNumber: "11.7",
      sectionTitleEn: "Joule's Law of Heating & Electric Power",
      sectionTitleHi: "जूल का तापन नियम एवं विद्युत शक्ति",
      pageNumber: 6,
      contentKind: "formula",
      textEn:
        "Heat produced in a resistor R carrying current I for time t is H = I²Rt. Electric power P = VI = I²R = V²/R. The commercial unit of electrical energy is kilowatt-hour (1 kWh = 3.6 × 10⁶ J). Household circuits connect appliances in parallel so each gets full 220V and independent switching.",
      textHi:
        "प्रतिरोधक R में समय t तक धारा I प्रवाहित होने पर उत्पन्न ऊष्मा H = I²Rt होती है। विद्युत शक्ति P = VI = I²R = V²/R। ऊर्जा की व्यावसायिक इकाई 1 kWh = 3.6 × 10⁶ जूल है।",
      formulaDisplay: "H = I²Rt   |   P = VI = I²R = V²/R   |   1 kWh = 3.6 × 10⁶ J",
      associatedConcepts: ["c10-s11-pow"],
      preferredCategory: "numerical_concept",
    },
  ],
  "c12-phy-ch1": [
    {
      sectionNumber: "1.6",
      sectionTitleEn: "Coulomb's Law, Electric Field & Dipole",
      sectionTitleHi: "कूलाम का नियम, वैद्युत क्षेत्र एवं द्विध्रुव",
      pageNumber: 2,
      contentKind: "formula",
      textEn:
        "An electric dipole consists of equal and opposite charges ±q separated by 2a, with dipole moment p = q·2a directed from -q to +q. In a uniform electric field E, torque τ = p × E (pE sinθ) and potential energy U = -p·E. Axial field E_axial = 2kp/r³ and equatorial field E_eq = kp/r³ for r >> a.",
      textHi:
        "वैद्युत द्विध्रुव आघूर्ण p = q·2a (-q से +q की ओर)। एकसमान वैद्युत क्षेत्र E में बल आघूर्ण τ = pE sinθ होता है। अक्षीय स्थिति में क्षेत्र निरक्षीय स्थिति से दोगुना होता है।",
      formulaDisplay: "τ = p × E   |   E_axial = 2kp/r³   |   E_eq = kp/r³",
      associatedConcepts: ["c12-p1-gauss"],
      preferredCategory: "important_formula",
    },
    {
      sectionNumber: "1.14",
      sectionTitleEn: "Gauss's Law & Its Applications",
      sectionTitleHi: "गौस का नियम एवं इसके अनुप्रयोग",
      pageNumber: 5,
      contentKind: "theorem",
      textEn:
        "Gauss's Law states that total electric flux Φ_E through any closed Gaussian surface equals q_enclosed / ε₀. Key board derivations: (1) Infinitely long uniformly charged straight wire: E = λ / (2πε₀r); (2) Uniformly charged infinite plane sheet: E = σ / (2ε₀); (3) Thin spherical shell: E = kq/r² outside and E = 0 inside.",
      textHi:
        "गौस का नियम: किसी बंद पृष्ठ से गुजरने वाला कुल वैद्युत फ्लक्स Φ = q_in / ε₀ होता है। प्रमुख निगमन: अनंत लंबाई के तार हेतु E = λ/(2πε₀r), अनंत समतल चादर हेतु E = σ/(2ε₀), और गोलीय कोश के भीतर E = 0।",
      formulaDisplay: "∮ E · dA = q_enclosed / ε₀",
      associatedConcepts: ["c12-p1-gauss"],
      preferredCategory: "frequently_asked",
    },
  ],
  "c12-phy-ch3": [
    {
      sectionNumber: "3.5",
      sectionTitleEn: "Drift Velocity, Mobility & Kirchhoff's Rules",
      sectionTitleHi: "अपवाह वेग, गतिशीलता एवं किरचॉफ के नियम",
      pageNumber: 3,
      contentKind: "formula",
      textEn:
        "Drift velocity v_d = -(eE/m)τ, giving current I = neAv_d and conductivity σ = ne²τ/m. Kirchhoff's Junction Rule (ΣI = 0) expresses conservation of charge, while Loop Rule (ΣΔV = 0) expresses conservation of energy. Balanced Wheatstone bridge condition: R₁/R₂ = R₃/R₄.",
      textHi:
        "अपवाह वेग v_d = (eE/m)τ तथा धारा I = neAv_d। किरचॉफ का संधि नियम आवेश संरक्षण पर तथा पाश नियम ऊर्जा संरक्षण पर आधारित है। संतुलित व्हीटस्टोन सेतु: R₁/R₂ = R₃/R₄।",
      formulaDisplay: "I = n e A v_d   |   v_d = (eE/m)τ   |   R₁/R₂ = R₃/R₄",
      associatedConcepts: ["c12-p3-kvl"],
      preferredCategory: "frequently_asked",
    },
  ],
  "c12-chem-ch1": [
    {
      sectionNumber: "1.4",
      sectionTitleEn: "Henry's Law & Raoult's Law",
      sectionTitleHi: "हेनरी का नियम और राउल्ट का नियम",
      pageNumber: 2,
      contentKind: "formula",
      textEn:
        "Henry's Law: Partial pressure of a gas in vapour phase is proportional to its mole fraction in solution (p = K_H · x). Raoult's Law for volatile liquids: p_total = p₁°x₁ + p₂°x₂. Solutions showing positive deviation form minimum-boiling azeotropes; negative deviation forms maximum-boiling azeotropes.",
      textHi:
        "हेनरी का नियम: वाष्प अवस्था में गैस का आंशिक दाब विलयन में उसके मोल-अंश के समानुपाती होता है (p = K_H · x)। राउल्ट का नियम: p_कुल = p₁°x₁ + p₂°x₂।",
      formulaDisplay: "p = K_H · x   |   ΔT_b = i · K_b · m   |   π = i · C R T",
      associatedConcepts: ["c12-c1-col"],
      preferredCategory: "frequently_asked",
    },
  ],
  "c12-chem-ch2": [
    {
      sectionNumber: "2.3",
      sectionTitleEn: "Nernst Equation, Kohlrausch's Law & Electrolysis",
      sectionTitleHi: "नर्नस्ट समीकरण, कोलराउश का नियम और विद्युत-अपघटन",
      pageNumber: 3,
      contentKind: "formula",
      textEn:
        "At 298 K, Nernst equation for an electrode/cell is E_cell = E°_cell - (0.0591 / n) log([Products]/[Reactants]), and ΔG° = -nFE°_cell. Kohlrausch's law of independent migration of ions: Λ°_m = ν₊λ°₊ + ν₋λ°₋ enables computing limiting molar conductivity and degree of dissociation α = Λ_m / Λ°_m of weak electrolytes.",
      textHi:
        "298 K पर नर्नस्ट समीकरण: E_cell = E°_cell - (0.0591/n) log Q तथा ΔG° = -nFE°_cell। कोलराउश के नियम से दुर्बल विद्युत-अपघट्यों की सीमांत मोलर चालकता व वियोजन की मात्रा α ज्ञात की जाती है।",
      formulaDisplay: "E_cell = E°_cell - (0.0591/n) log₁₀ Q   |   ΔG° = -nFE°_cell",
      associatedConcepts: ["c12-c2-nernst"],
      preferredCategory: "numerical_concept",
    },
  ],
  "c12-bio-ch1": [
    {
      sectionNumber: "1.4",
      sectionTitleEn: "Double Fertilisation, Gametogenesis & Menstrual Cycle",
      sectionTitleHi: "द्विनिषेचन, युग्मकजनन एवं आर्तव चक्र",
      pageNumber: 3,
      contentKind: "definition",
      textEn:
        "In angiosperms, one male gamete fuses with the egg cell (syngamy → diploid zygote 2n), and the second male gamete fuses with the two polar nuclei (triple fusion → triploid PEN 3n); together this is Double Fertilisation. In humans, LH surge at mid-cycle (Day 14) triggers ovulation, corpus luteum secretes progesterone to maintain endometrium, and placenta acts as an endocrine tissue secreting hCG, hPL, estrogens, and progestogens.",
      textHi:
        "आवृतबीजी पादपों में एक नर युग्मक अंड कोशिका से (संयुग्मन → 2n युग्मनज) तथा दूसरा ध्रुवीय केंद्रकों से (त्रिसंलयन → 3n PEN) मिलता है; इसे द्विनिषेचन कहते हैं। मानव में 14वें दिन LH सर्ज अंडोत्सर्ग को प्रेरित करता है और कॉर्पस ल्यूटियम प्रोजेस्टेरोन स्रावित करता है।",
      associatedConcepts: ["c12-b1-repro"],
      preferredCategory: "frequently_asked",
    },
  ],
};

function resolveHighlightCategoryAndColor(params: {
  specPreferred?: HighlightCategory;
  contentKind: ParagraphContentKind;
  matchedQuestions: ExtractedPYQQuestion[];
  hasConcept: boolean;
}): { category: HighlightCategory; color: HighlightColorGroup } | null {
  const { specPreferred, contentKind, matchedQuestions, hasConcept } = params;
  const distinctYears = new Set(matchedQuestions.map((q) => q.year)).size;
  const hasOfficialMs = matchedQuestions.some(
    (q) => q.officialAnswer?.sourceType === "official_marking_scheme"
  );

  // Never highlight generic intro text with zero concept & zero PYQ evidence
  if (!hasConcept && matchedQuestions.length === 0 && !specPreferred) {
    return null;
  }

  let category: HighlightCategory = specPreferred || "syllabus_critical";
  if (distinctYears >= 2) {
    category = "frequently_asked";
  } else if (matchedQuestions.length > 0 && !specPreferred) {
    category = hasOfficialMs ? "historical_pyq" : "competency_based";
  } else if (contentKind === "formula") {
    category = specPreferred || "important_formula";
  } else if (contentKind === "definition" || contentKind === "theorem") {
    category = specPreferred || "important_definition";
  } else if (contentKind === "reaction") {
    category = "scientific_reaction";
  } else if (contentKind === "diagram") {
    category = "important_diagram";
  }

  let color: HighlightColorGroup = "sky";
  if (category === "frequently_asked" || category === "historical_pyq") {
    color = "amber";
  } else if (hasOfficialMs && (category === "scientific_reaction" || category === "important_definition" || category === "important_formula")) {
    color = "emerald";
  } else if (category === "competency_based" || category === "numerical_concept") {
    color = "violet";
  } else if (category === "important_definition" || category === "important_formula" || category === "important_diagram" || category === "scientific_reaction") {
    color = "emerald";
  }

  return { category, color };
}

function buildDynamicSyllabusParagraphs(
  subject: ExamSubjectCatalogItem,
  chapter: ExamChapterDefinition,
  medium: NcertMedium,
  chapterQuestions: ExtractedPYQQuestion[]
): NcertParagraph[] {
  const isHindi = medium === "Hindi";
  const paragraphs: NcertParagraph[] = [];
  let offset = 0;

  const introText = isHindi
    ? `अध्याय ${chapter.number}: ${chapter.nameHi || chapter.nameEn} (${chapter.unitName})। ${chapter.syllabusNote ? `CBSE 2026–27 पाठ्यक्रम सूचना: ${chapter.syllabusNote}` : "यह अध्याय CBSE 2026–27 पाठ्यक्रम के अनुरूप है।"} अधिकृत NCERT पाठ्यपुस्तक पढ़ने के लिए ऊपर दिए गए आधिकारिक ncert.nic.in लिंक का उपयोग करें या अपना स्थानीय NCERT PDF अपलोड करें।`
    : `Chapter ${chapter.number}: ${chapter.nameEn} (${chapter.unitName}). ${chapter.syllabusNote ? `CBSE 2026–27 Syllabus Note: ${chapter.syllabusNote}` : "Aligned strictly to the CBSE 2026–27 syllabus."} Open the official ncert.nic.in textbook link above or load your local authorised NCERT chapter PDF for full page-by-page reading.`;

  paragraphs.push({
    paragraphId: `${chapter.id}-sec0-p1`,
    chapterId: chapter.id,
    sectionId: `${chapter.id}-sec0`,
    sectionNumber: `${chapter.number}.0`,
    sectionTitle: isHindi ? "अध्याय अवलोकन एवं पाठ्यक्रम स्थिति" : "Chapter Overview & Syllabus Alignment",
    pageNumber: 1,
    orderIndex: 0,
    contentKind: "paragraph",
    textContent: introText,
    language: medium,
    boundingRect: { x: 0.06, y: 0.08, width: 0.88, height: 0.14 },
    textOffsets: { start: offset, end: offset + introText.length },
    associatedConcepts: [],
  });
  offset += introText.length + 1;

  chapter.topics.forEach((topic, idx) => {
    const isRemoved = topic.status === "removed_from_2026_27";
    const topicQs = chapterQuestions.filter((q) => q.sharedConceptId === topic.id);
    const bodyText = isHindi
      ? `विषय ${chapter.number}.${idx + 1} — ${topic.nameHi || topic.nameEn}। मुख्य परीक्षा अवधारणाएँ एवं शब्दावली: ${topic.keywords.join(", ")}। ${isRemoved ? "सूचना: यह विषय 2026–27 पाठ्यक्रम से हटाया गया है।" : `इस अवधारणा से संबंधित ${topicQs.length} सत्यापित CBSE बोर्ड प्रश्न उपलब्ध हैं।`}`
      : `Topic ${chapter.number}.${idx + 1} — ${topic.nameEn}. Key NCERT terms & examinable concepts: ${topic.keywords.join(", ")}. ${isRemoved ? "Note: This subtopic is marked removed in the 2026–27 rationalized syllabus." : `${topicQs.length} verified CBSE historical question(s) map to this concept.`}`;

    const hl = isRemoved
      ? null
      : resolveHighlightCategoryAndColor({
          specPreferred: topicQs.length > 0 ? "frequently_asked" : "syllabus_critical",
          contentKind: "definition",
          matchedQuestions: topicQs,
          hasConcept: true,
        });

    const pId = `${chapter.id}-sec${idx + 1}-p1`;
    paragraphs.push({
      paragraphId: pId,
      chapterId: chapter.id,
      sectionId: `${chapter.id}-sec${idx + 1}`,
      sectionNumber: `${chapter.number}.${idx + 1}`,
      sectionTitle: isHindi ? topic.nameHi || topic.nameEn : topic.nameEn,
      pageNumber: idx + 1,
      orderIndex: idx + 1,
      contentKind: "definition",
      textContent: bodyText,
      language: medium,
      boundingRect: { x: 0.06, y: 0.12 + (idx % 3) * 0.25, width: 0.88, height: 0.18 },
      textOffsets: { start: offset, end: offset + bodyText.length },
      associatedConcepts: isRemoved ? [] : [topic.id],
      highlight: hl
        ? {
            paragraphId: pId,
            highlightCategory: hl.category,
            colorGroup: hl.color,
            conceptId: topic.id,
            historicalQuestionCount: topicQs.length,
            linkedQuestionIds: topicQs.slice(0, 12).map((q) => q.id),
            relatedChapterId: chapter.id,
            importanceScore: Number(Math.min(1, 0.45 + topicQs.length * 0.08).toFixed(2)),
            evidenceSource: topicQs.length > 0 ? "CBSE PYQ Archive + 2026–27 Syllabus" : "CBSE 2026–27 Core Syllabus",
            verificationStatus: topicQs.length > 0 ? "verified" : "curriculum_critical",
          }
        : undefined,
    });
    offset += bodyText.length + 1;
  });

  return paragraphs;
}

export function getNcertChapterContent(params: {
  classLevel: ExamClassLevel;
  subjectId: string;
  chapterId: string;
  medium: NcertMedium;
  session?: AcademicSessionId;
}): NcertChapterContent | null {
  const subject = getExamSubjectById(params.subjectId);
  if (!subject || subject.classLevel !== params.classLevel) return null;

  const chapters = getActive2027Chapters(subject.id);
  const chapter = chapters.find((c) => c.id === params.chapterId) || chapters[0];
  if (!chapter) return null;

  const hindiCheck = isOfficialHindiNcertAvailable(subject.id);
  const hindiUnavailable = params.medium === "Hindi" && !hindiCheck.available;

  const chapterQuestions = getCleanQuestionsForChapter(
    params.classLevel,
    subject.id,
    chapter.id
  );

  const curatedSpecs = CURATED_CHAPTER_CORPUS[chapter.id];
  let paragraphs: NcertParagraph[] = [];

  if (!hindiUnavailable) {
    if (curatedSpecs && curatedSpecs.length > 0) {
      let offset = 0;
      paragraphs = curatedSpecs.map((spec, idx) => {
        const isHi = params.medium === "Hindi";
        const textContent = isHi ? spec.textHi : spec.textEn;
        const sectionTitle = isHi ? spec.sectionTitleHi : spec.sectionTitleEn;
        const pId = `${chapter.id}-p${idx + 1}`;

        const matchedQs = chapterQuestions.filter((q) =>
          spec.associatedConcepts.includes(q.sharedConceptId)
        );
        const hl = resolveHighlightCategoryAndColor({
          specPreferred: spec.preferredCategory,
          contentKind: spec.contentKind,
          matchedQuestions: matchedQs,
          hasConcept: spec.associatedConcepts.length > 0,
        });

        const para: NcertParagraph = {
          paragraphId: pId,
          chapterId: chapter.id,
          sectionId: `${chapter.id}-s-${spec.sectionNumber.replace(/\./g, "_")}`,
          sectionNumber: spec.sectionNumber,
          sectionTitle,
          pageNumber: spec.pageNumber,
          orderIndex: idx,
          contentKind: spec.contentKind,
          textContent,
          language: params.medium,
          boundingRect: {
            x: 0.06,
            y: Number((0.1 + (idx % 3) * 0.27).toFixed(3)),
            width: 0.88,
            height: 0.2,
          },
          textOffsets: { start: offset, end: offset + textContent.length },
          associatedConcepts: spec.associatedConcepts,
          formulaDisplay: spec.formulaDisplay,
          tableData: isHi ? spec.tableDataHi || spec.tableDataEn : spec.tableDataEn,
          diagramMeta: isHi ? spec.diagramMetaHi || spec.diagramMetaEn : spec.diagramMetaEn,
          highlight: hl
            ? {
                paragraphId: pId,
                highlightCategory: hl.category,
                colorGroup: hl.color,
                conceptId: spec.associatedConcepts[0] || chapter.id,
                historicalQuestionCount: matchedQs.length,
                linkedQuestionIds: matchedQs.slice(0, 15).map((q) => q.id),
                relatedChapterId: chapter.id,
                importanceScore: Number(
                  Math.min(1, 0.5 + Math.min(8, matchedQs.length) * 0.06).toFixed(2)
                ),
                evidenceSource:
                  matchedQs.length > 0
                    ? `Verified CBSE PYQ Archive (${matchedQs.length} matched)`
                    : "CBSE 2026–27 Syllabus Core Concept",
                verificationStatus: matchedQs.length > 0 ? "verified" : "curriculum_critical",
              }
            : undefined,
        };
        offset += textContent.length + 1;
        return para;
      });
    } else {
      paragraphs = buildDynamicSyllabusParagraphs(
        subject,
        chapter,
        params.medium,
        chapterQuestions
      );
    }
  }

  const pageCount = Math.max(1, ...paragraphs.map((p) => p.pageNumber));
  const seenSections = new Map<
    string,
    { sectionId: string; sectionNumber: string; title: string; pageNumber: number }
  >();
  for (const p of paragraphs) {
    if (!seenSections.has(p.sectionId)) {
      seenSections.set(p.sectionId, {
        sectionId: p.sectionId,
        sectionNumber: p.sectionNumber,
        title: p.sectionTitle,
        pageNumber: p.pageNumber,
      });
    }
  }

  const document = buildNcertDocumentRecord({
    subject,
    chapter,
    medium: params.medium,
    session: params.session ?? SYLLABUS_VERSION_2027,
    hasRichContent: Boolean(curatedSpecs && curatedSpecs.length > 0),
    pageCount,
  });

  return {
    document,
    sections: Array.from(seenSections.values()),
    paragraphs,
    hindiEditionAvailable: hindiCheck.available,
    hindiAvailabilityMessage: hindiUnavailable ? hindiCheck.reason : undefined,
    syllabusAlert2027: chapter.syllabusNote,
    hasRichTextualContent: Boolean(curatedSpecs && curatedSpecs.length > 0),
  };
}

export function findParagraphById(paragraphId: string): {
  content: NcertChapterContent;
  paragraph: NcertParagraph;
} | null {
  // Parse chapterId prefix if structured like "<chapterId>-p1" or "<chapterId>-sec1-p1"
  const classes: ExamClassLevel[] = ["Class 10", "Class 12"];
  for (const cls of classes) {
    // Try both mediums
    for (const medium of ["English", "Hindi"] as NcertMedium[]) {
      const prefix = paragraphId.split("-p")[0].split("-sec")[0];
      // Find subject containing this chapter prefix
      const subjects = ["c10-math-standard", "c10-math-basic", "c10-science", "c10-social-science", "c10-english", "c10-hindi-a", "c10-hindi-b", "c10-it", "c10-ai", "c12-physics", "c12-chemistry", "c12-biology", "c12-math", "c12-applied-math", "c12-accountancy", "c12-business-studies", "c12-economics", "c12-history", "c12-geography", "c12-political-science", "c12-cs"];
      for (const sid of subjects) {
        const subj = getExamSubjectById(sid);
        if (!subj || subj.classLevel !== cls) continue;
        const ch = subj.chapters.find((c) => c.id === prefix || paragraphId.startsWith(`${c.id}-`));
        if (!ch) continue;
        const content = getNcertChapterContent({
          classLevel: cls,
          subjectId: sid,
          chapterId: ch.id,
          medium,
        });
        const found = content?.paragraphs.find((p) => p.paragraphId === paragraphId);
        if (content && found) {
          return { content, paragraph: found };
        }
      }
    }
  }
  return null;
}
