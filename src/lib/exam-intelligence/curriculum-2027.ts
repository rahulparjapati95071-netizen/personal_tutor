import type {
  ExamChapterDefinition,
  ExamClassLevel,
  ExamSubjectCatalogItem,
} from "./types";

export const SYLLABUS_VERSION_2027 = "2026-27" as const;

export const EXAM_TARGET_WINDOW = {
  cycleLabel: "CBSE Board Examination 2027",
  plannedWindow: "February–March 2027 (Planned Product Target — Subject to Official CBSE Date Sheet)",
  dateSheetStatus: "Awaiting Official CBSE 2027 Date Sheet",
  officialDateSheetUrl: "https://www.cbse.gov.in/cbsenew/cbse.html",
};

const class10Catalog: ExamSubjectCatalogItem[] = [
  {
    id: "c10-math-standard",
    classLevel: "Class 10",
    name: "Mathematics Standard",
    nameHi: "गणित (मानक)",
    code: "041",
    supportedMediums: ["English", "Hindi"],
    stream: "Core",
    curriculumYear: SYLLABUS_VERSION_2027,
    officialSyllabusUrl:
      "https://cbseacademic.nic.in/web_material/CurriculumMain27/Sec/Maths_Sec_2026-27.pdf",
    examPatternSummary: {
      totalMarks: 100,
      theoryMarks: 80,
      internalOrPracticalMarks: 20,
      durationMinutes: 180,
      sectionsSummary:
        "Sec A: 18 MCQs + 2 Assertion-Reason (1m) | Sec B: 5 VSA (2m) | Sec C: 6 SA (3m) | Sec D: 4 LA (5m) | Sec E: 3 Case-Based (4m)",
    },
    chapters: [
      {
        id: "c10-math-ch1",
        number: 1,
        unitName: "Unit I: Number Systems",
        nameEn: "Real Numbers",
        nameHi: "वास्तविक संख्याएँ",
        syllabusStatus: "modified",
        syllabusNote: "Euclid's Division Lemma & decimal expansion theorem rationalized; focus on Fundamental Theorem of Arithmetic & irrationality proofs.",
        marksWeightageHint: 6,
        topics: [
          {
            id: "c10-m1-fta",
            nameEn: "Fundamental Theorem of Arithmetic & Prime Factorisation",
            nameHi: "अंकगणित की आधारभूत प्रमेय और अभाज्य गुणनखंडन",
            keywords: ["hcf", "lcm", "prime", "factorisation", "composite", "6^n", "fundamental theorem"],
            status: "active",
          },
          {
            id: "c10-m1-irrat",
            nameEn: "Irrationality Proofs (√2, √3, √5)",
            nameHi: "अपरिमेय संख्याओं की सिद्धि",
            keywords: ["irrational", "prove", "coprime", "contradiction", "अपरिमेय"],
            status: "active",
          },
        ],
      },
      {
        id: "c10-math-ch2",
        number: 2,
        unitName: "Unit II: Algebra",
        nameEn: "Polynomials",
        nameHi: "बहुपद",
        syllabusStatus: "modified",
        syllabusNote: "Division algorithm for polynomials removed in rationalized syllabus.",
        marksWeightageHint: 5,
        topics: [
          {
            id: "c10-m2-zeroes",
            nameEn: "Geometrical Meaning of Zeroes",
            nameHi: "शून्यकों का ज्यामितीय अर्थ",
            keywords: ["graph", "zeroes", "intersect", "x-axis", "शून्यक"],
            status: "active",
          },
          {
            id: "c10-m2-coeff",
            nameEn: "Relationship Between Zeroes and Coefficients",
            nameHi: "शून्यकों और गुणांकों में संबंध",
            keywords: ["alpha", "beta", "sum", "product", "quadratic polynomial", "α", "β"],
            status: "active",
          },
        ],
      },
      {
        id: "c10-math-ch3",
        number: 3,
        unitName: "Unit II: Algebra",
        nameEn: "Pair of Linear Equations in Two Variables",
        nameHi: "दो चर वाले रैखिक समीकरण युग्म",
        syllabusStatus: "modified",
        syllabusNote: "Cross-multiplication method & equations reducible to linear form excluded.",
        marksWeightageHint: 5,
        topics: [
          {
            id: "c10-m3-cons",
            nameEn: "Graphical & Algebraic Consistency (a1/a2, b1/b2, c1/c2)",
            nameHi: "संगत और असंगत युग्म",
            keywords: ["unique solution", "infinitely many", "no solution", "parallel", "coincident", "consistent"],
            status: "active",
          },
          {
            id: "c10-m3-alg",
            nameEn: "Substitution & Elimination Methods and Word Problems",
            nameHi: "प्रतिस्थापन और विलोपन विधि",
            keywords: ["substitution", "elimination", "linear equations", "age", "fraction", "upstream"],
            status: "active",
          },
        ],
      },
      {
        id: "c10-math-ch4",
        number: 4,
        unitName: "Unit II: Algebra",
        nameEn: "Quadratic Equations",
        nameHi: "द्विघात समीकरण",
        syllabusStatus: "modified",
        syllabusNote: "Completing the square method excluded; focus on factorisation, quadratic formula & discriminant.",
        marksWeightageHint: 6,
        topics: [
          {
            id: "c10-m4-roots",
            nameEn: "Solution by Factorisation & Quadratic Formula",
            nameHi: "गुणनखंड एवं द्विघाती सूत्र द्वारा हल",
            keywords: ["factorisation", "quadratic formula", "roots", "ax^2+bx+c", "द्विघात"],
            status: "active",
          },
          {
            id: "c10-m4-disc",
            nameEn: "Discriminant and Nature of Roots (b² - 4ac)",
            nameHi: "विविक्तकर और मूलों की प्रकृति",
            keywords: ["discriminant", "equal roots", "distinct real roots", "no real roots", "b^2-4ac", "find k"],
            status: "active",
          },
          {
            id: "c10-m4-word",
            nameEn: "Situational Word Problems (Speed, Age, Area)",
            nameHi: "व्यावहारिक प्रश्न",
            keywords: ["train", "speed", "consecutive", "tap", "motor boat", "area", "rectangular"],
            status: "active",
          },
        ],
      },
      {
        id: "c10-math-ch5",
        number: 5,
        unitName: "Unit II: Algebra",
        nameEn: "Arithmetic Progressions",
        nameHi: "समांतर श्रेढ़ियाँ",
        syllabusStatus: "active",
        marksWeightageHint: 4,
        topics: [
          {
            id: "c10-m5-nth",
            nameEn: "nth Term of an AP (an = a + (n-1)d)",
            nameHi: "समांतर श्रेढ़ी का nवाँ पद",
            keywords: ["common difference", "nth term", "ap", "arithmetic progression", "समांतर"],
            status: "active",
          },
          {
            id: "c10-m5-sum",
            nameEn: "Sum of First n Terms (Sn)",
            nameHi: "प्रथम n पदों का योग",
            keywords: ["sum of first", "sn", "ap", "installments", "case study"],
            status: "active",
          },
        ],
      },
      {
        id: "c10-math-ch6",
        number: 6,
        unitName: "Unit IV: Geometry",
        nameEn: "Triangles",
        nameHi: "त्रिभुज",
        syllabusStatus: "modified",
        syllabusNote: "Areas of similar triangles & Pythagoras theorem proof removed from board testing; focus on BPT & similarity criteria.",
        marksWeightageHint: 7,
        topics: [
          {
            id: "c10-m6-bpt",
            nameEn: "Basic Proportionality Theorem (Thales Theorem) & Converse",
            nameHi: "आधारभूत समानुपातिकता प्रमेय (थेल्स प्रमेय)",
            keywords: ["bpt", "thales", "parallel", "de || bc", "ratio of sides", "थेल्स"],
            status: "active",
          },
          {
            id: "c10-m6-sim",
            nameEn: "Criteria for Similarity of Triangles (AA, SSS, SAS)",
            nameHi: "त्रिभुजों की समरूपता की कसौटियाँ",
            keywords: ["similar", "aa similarity", "sas", "sss", "median", "समरूप"],
            status: "active",
          },
        ],
      },
      {
        id: "c10-math-ch7",
        number: 7,
        unitName: "Unit III: Coordinate Geometry",
        nameEn: "Coordinate Geometry",
        nameHi: "निर्देशांक ज्यामिति",
        syllabusStatus: "modified",
        syllabusNote: "Area of triangle formula removed.",
        marksWeightageHint: 6,
        topics: [
          {
            id: "c10-m7-dist",
            nameEn: "Distance Formula & Equidistant Points",
            nameHi: "दूरी सूत्र",
            keywords: ["distance", "equidistant", "collinear", "midpoint", "दूरी"],
            status: "active",
          },
          {
            id: "c10-m7-sec",
            nameEn: "Section Formula (Internal Division) & Midpoint",
            nameHi: "विभाजन सूत्र",
            keywords: ["section formula", "ratio", "k:1", "trisection", "parallelogram", "विभाजन"],
            status: "active",
          },
        ],
      },
      {
        id: "c10-math-ch8",
        number: 8,
        unitName: "Unit V: Trigonometry",
        nameEn: "Introduction to Trigonometry",
        nameHi: "त्रिकोणमिति का परिचय",
        syllabusStatus: "modified",
        syllabusNote: "Trigonometric ratios of complementary angles (90° - θ) removed.",
        marksWeightageHint: 7,
        topics: [
          {
            id: "c10-m8-ratios",
            nameEn: "Trigonometric Ratios & Standard Angles (0°–90°)",
            nameHi: "त्रिकोणमितीय अनुपात एवं मानक कोण",
            keywords: ["sin", "cos", "tan", "sec", "cosec", "cot", "30", "45", "60"],
            status: "active",
          },
          {
            id: "c10-m8-id",
            nameEn: "Trigonometric Identities Proofs",
            nameHi: "त्रिकोणमितीय सर्वसमिकाएँ",
            keywords: ["sin^2", "cos^2", "sec^2", "tan^2", "prove that", "identity", "सर्वसमिका"],
            status: "active",
          },
        ],
      },
      {
        id: "c10-math-ch9",
        number: 9,
        unitName: "Unit V: Trigonometry",
        nameEn: "Some Applications of Trigonometry",
        nameHi: "त्रिकोणमिति के कुछ अनुप्रयोग",
        syllabusStatus: "active",
        marksWeightageHint: 5,
        topics: [
          {
            id: "c10-m9-hd",
            nameEn: "Heights and Distances (Angle of Elevation & Depression)",
            nameHi: "ऊँचाई और दूरी (उन्नयन व अवनमन कोण)",
            keywords: ["elevation", "depression", "tower", "lighthouse", "shadow", "balloon", "उन्नयन"],
            status: "active",
          },
        ],
      },
      {
        id: "c10-math-ch10",
        number: 10,
        unitName: "Unit IV: Geometry",
        nameEn: "Circles",
        nameHi: "वृत्त",
        syllabusStatus: "active",
        marksWeightageHint: 8,
        topics: [
          {
            id: "c10-m10-tan",
            nameEn: "Tangent Perpendicular to Radius & Tangents from External Point",
            nameHi: "स्पर्श रेखा और बाह्य बिंदु से खींची गई स्पर्श रेखाएँ",
            keywords: ["tangent", "radius", "external point", "concentric", "quadrilateral circumscribing", "स्पर्श"],
            status: "active",
          },
        ],
      },
      {
        id: "c10-math-ch11-old",
        number: 11,
        unitName: "Unit IV: Geometry (Rationalized)",
        nameEn: "Constructions",
        nameHi: "रचनाएँ",
        syllabusStatus: "removed_from_2026_27",
        syllabusNote: "Deleted from CBSE Class 10 syllabus — excluded from 2027 predictions.",
        topics: [],
      },
      {
        id: "c10-math-ch11",
        number: 11,
        unitName: "Unit VI: Mensuration",
        nameEn: "Areas Related to Circles",
        nameHi: "वृत्तों से संबंधित क्षेत्रफल",
        syllabusStatus: "active",
        marksWeightageHint: 4,
        topics: [
          {
            id: "c10-m11-sec",
            nameEn: "Area of Sector and Segment of a Circle",
            nameHi: "त्रिज्यखंड और वृत्तखंड का क्षेत्रफल",
            keywords: ["sector", "segment", "chord", "arc length", "clock", "brooch", "त्रिज्यखंड"],
            status: "active",
          },
        ],
      },
      {
        id: "c10-math-ch12",
        number: 12,
        unitName: "Unit VI: Mensuration",
        nameEn: "Surface Areas and Volumes",
        nameHi: "पृष्ठीय क्षेत्रफल और आयतन",
        syllabusStatus: "modified",
        syllabusNote: "Frustum of a cone removed; focus on combinations of solids.",
        marksWeightageHint: 6,
        topics: [
          {
            id: "c10-m12-comb",
            nameEn: "Surface Area & Volume of Combinations of Solids",
            nameHi: "ठोसों के संयोजन का पृष्ठीय क्षेत्रफल और आयतन",
            keywords: ["cylinder", "cone", "hemisphere", "sphere", "capsule", "tent", "आयतन"],
            status: "active",
          },
        ],
      },
      {
        id: "c10-math-ch13",
        number: 13,
        unitName: "Unit VII: Statistics & Probability",
        nameEn: "Statistics",
        nameHi: "सांख्यिकी",
        syllabusStatus: "modified",
        syllabusNote: "Ogive / cumulative frequency graphs removed.",
        marksWeightageHint: 6,
        topics: [
          {
            id: "c10-m13-mmm",
            nameEn: "Mean, Median & Mode of Grouped Data (Missing Frequencies)",
            nameHi: "वर्गीकृत आँकड़ों का माध्य, माध्यक और बहुलक",
            keywords: ["mean", "median", "mode", "modal class", "missing frequency", "empirical", "माध्यक"],
            status: "active",
          },
        ],
      },
      {
        id: "c10-math-ch14",
        number: 14,
        unitName: "Unit VII: Statistics & Probability",
        nameEn: "Probability",
        nameHi: "प्रायिकता",
        syllabusStatus: "active",
        marksWeightageHint: 5,
        topics: [
          {
            id: "c10-m14-prob",
            nameEn: "Theoretical Probability (Dice, Cards, Coins, Balls)",
            nameHi: "सैद्धांतिक प्रायिकता",
            keywords: ["probability", "dice", "deck of cards", "coin", "leap year", "प्रायिकता"],
            status: "active",
          },
        ],
      },
    ],
  },
  {
    id: "c10-math-basic",
    classLevel: "Class 10",
    name: "Mathematics Basic",
    nameHi: "गणित (आधारभूत)",
    code: "241",
    supportedMediums: ["English", "Hindi"],
    stream: "Core",
    curriculumYear: SYLLABUS_VERSION_2027,
    officialSyllabusUrl:
      "https://cbseacademic.nic.in/web_material/CurriculumMain27/Sec/Maths_Sec_2026-27.pdf",
    examPatternSummary: {
      totalMarks: 100,
      theoryMarks: 80,
      internalOrPracticalMarks: 20,
      durationMinutes: 180,
      sectionsSummary:
        "Same syllabus as 041 with direct NCERT-aligned difficulty | Sec A: 20 (1m) | Sec B: 5 (2m) | Sec C: 6 (3m) | Sec D: 4 (5m) | Sec E: 3 Case-Based (4m)",
    },
    chapters: [], // Inherits dynamically from c10-math-standard
  },
  {
    id: "c10-science",
    classLevel: "Class 10",
    name: "Science",
    nameHi: "विज्ञान",
    code: "086",
    supportedMediums: ["English", "Hindi"],
    stream: "Core",
    curriculumYear: SYLLABUS_VERSION_2027,
    officialSyllabusUrl:
      "https://cbseacademic.nic.in/web_material/CurriculumMain27/Sec/Science_Sec_2026-27.pdf",
    examPatternSummary: {
      totalMarks: 100,
      theoryMarks: 80,
      internalOrPracticalMarks: 20,
      durationMinutes: 180,
      sectionsSummary:
        "Sec A: 16 MCQ + 4 A-R (1m) | Sec B: 6 VSA (2m) | Sec C: 7 SA (3m) | Sec D: 3 LA (5m) | Sec E: 3 Case-Based (4m)",
    },
    chapters: [
      {
        id: "c10-sci-ch1",
        number: 1,
        unitName: "Unit I: Chemical Substances",
        nameEn: "Chemical Reactions and Equations",
        nameHi: "रासायनिक अभिक्रियाएँ एवं समीकरण",
        syllabusStatus: "active",
        marksWeightageHint: 6,
        topics: [
          {
            id: "c10-s1-types",
            nameEn: "Balancing Equations & Types of Reactions (Displacement, Decomposition, Redox)",
            nameHi: "संतुलित समीकरण एवं अभिक्रियाओं के प्रकार",
            keywords: ["balanced", "decomposition", "displacement", "redox", "oxidation", "reduction", "agno3", "bacl2", "फेरस", "उपचयन"],
            status: "active",
          },
          {
            id: "c10-s1-ranc",
            nameEn: "Corrosion & Rancidity",
            nameHi: "संक्षारण और विकृतगंधिता",
            keywords: ["corrosion", "rancidity", "nitrogen", "antioxidants", "संक्षारण"],
            status: "active",
          },
        ],
      },
      {
        id: "c10-sci-ch2",
        number: 2,
        unitName: "Unit I: Chemical Substances",
        nameEn: "Acids, Bases and Salts",
        nameHi: "अम्ल, क्षारक एवं लवण",
        syllabusStatus: "active",
        marksWeightageHint: 6,
        topics: [
          {
            id: "c10-s2-ph",
            nameEn: "Indicators, pH Scale & Neutralisation Reactions",
            nameHi: "सूचक, pH स्केल और उदासीनीकरण",
            keywords: ["ph", "phenolphthalein", "litmus", "antacid", "neutralisation", "tooth decay", "अम्ल"],
            status: "active",
          },
          {
            id: "c10-s2-salts",
            nameEn: "Chlor-Alkali Process, Bleaching Powder, Baking/Washing Soda & POP",
            nameHi: "महत्वपूर्ण लवण एवं प्लास्टर ऑफ पेरिस",
            keywords: ["chlor-alkali", "bleaching powder", "baking soda", "washing soda", "plaster of paris", "gypsum", "caocl2", "nahco3"],
            status: "active",
          },
        ],
      },
      {
        id: "c10-sci-ch3",
        number: 3,
        unitName: "Unit I: Chemical Substances",
        nameEn: "Metals and Non-metals",
        nameHi: "धातु एवं अधातु",
        syllabusStatus: "active",
        marksWeightageHint: 7,
        topics: [
          {
            id: "c10-s3-prop",
            nameEn: "Reactivity Series, Amphoteric Oxides & Ionic Bonding",
            nameHi: "सक्रियता श्रेणी, उभयधर्मी ऑक्साइड और आयनिक बंध",
            keywords: ["amphoteric", "al2o3", "ionic", "electron dot", "reactivity series", "aqua regia", "उभयधर्मी"],
            status: "active",
          },
          {
            id: "c10-s3-met",
            nameEn: "Extraction of Metals (Roasting, Calcination, Thermit, Refining)",
            nameHi: "धातुओं का निष्कर्षण (भर्जन, निस्तापन, थर्मिट)",
            keywords: ["roasting", "calcination", "thermit", "electrolytic refining", "galvanisation", "alloy", "भर्जन"],
            status: "active",
          },
        ],
      },
      {
        id: "c10-sci-ch4",
        number: 4,
        unitName: "Unit I: Chemical Substances",
        nameEn: "Carbon and its Compounds",
        nameHi: "कार्बन एवं उसके यौगिक",
        syllabusStatus: "active",
        marksWeightageHint: 6,
        topics: [
          {
            id: "c10-s4-bond",
            nameEn: "Covalent Bonding, Homologous Series & IUPAC Nomenclature",
            nameHi: "सहसंयोजी आबंध, समजातीय श्रेणी एवं नामकरण",
            keywords: ["homologous", "catenation", "tetravalency", "isomer", "iupac", "functional group", "समजातीय"],
            status: "active",
          },
          {
            id: "c10-s4-rxn",
            nameEn: "Ethanol, Ethanoic Acid, Esterification, Saponification & Soaps",
            nameHi: "एथेनॉल, एथेनोइक अम्ल, एस्टरीकरण, साबुनीकरण और मिसेल",
            keywords: ["esterification", "saponification", "micelle", "ethanol", "ethanoic", "hydrogenation", "साबुनीकरण"],
            status: "active",
          },
        ],
      },
      {
        id: "c10-sci-periodic-old",
        number: 99,
        unitName: "Rationalized Chapter",
        nameEn: "Periodic Classification of Elements",
        nameHi: "तत्वों का आवर्त वर्गीकरण",
        syllabusStatus: "removed_from_2026_27",
        syllabusNote: "Deleted in rationalized CBSE syllabus — excluded from 2027 predictions.",
        topics: [],
      },
      {
        id: "c10-sci-ch5",
        number: 5,
        unitName: "Unit II: World of Living",
        nameEn: "Life Processes",
        nameHi: "जैव प्रक्रम",
        syllabusStatus: "active",
        marksWeightageHint: 9,
        topics: [
          {
            id: "c10-s5-nutr",
            nameEn: "Autotrophic Photosynthesis & Human Digestive Enzymes",
            nameHi: "स्वपोषी प्रकाश संश्लेषण और मानव पाचन तंत्र",
            keywords: ["photosynthesis", "stomata", "amylase", "pepsin", "trypsin", "bile", "villi", "प्रकाश संश्लेषण"],
            status: "active",
          },
          {
            id: "c10-s5-resp",
            nameEn: "Aerobic & Anaerobic Respiration Pathways & Alveoli",
            nameHi: "वायवीय व अवायवीय श्वसन और कूपिका",
            keywords: ["pyruvate", "lactic acid", "mitochondria", "alveoli", "atp", "haemoglobin", "श्वसन"],
            status: "active",
          },
          {
            id: "c10-s5-trans",
            nameEn: "Double Circulation in Human Heart & Xylem/Phloem Transport",
            nameHi: "दोहरा परिसंचरण और जाइलम-फ्लोएम परिवहन",
            keywords: ["double circulation", "ventricle", "xylem", "phloem", "transpiration", "translocation", "परिसंचरण"],
            status: "active",
          },
          {
            id: "c10-s5-excr",
            nameEn: "Human Excretory System & Nephron Filtration",
            nameHi: "मानव उत्सर्जन तंत्र और नेफ्रॉन",
            keywords: ["nephron", "glomerulus", "reabsorption", "urine", "kidney", "dialysis", "वृक्काणु"],
            status: "active",
          },
        ],
      },
      {
        id: "c10-sci-ch6",
        number: 6,
        unitName: "Unit II: World of Living",
        nameEn: "Control and Coordination",
        nameHi: "नियंत्रण एवं समन्वय",
        syllabusStatus: "active",
        marksWeightageHint: 5,
        topics: [
          {
            id: "c10-s6-nerv",
            nameEn: "Neuron, Synapse, Reflex Arc & Human Brain Parts",
            nameHi: "न्यूरॉन, प्रतिवर्ती चाप और मानव मस्तिष्क",
            keywords: ["reflex arc", "synapse", "cerebellum", "medulla", "neuron", "प्रतिवर्ती"],
            status: "active",
          },
          {
            id: "c10-s6-horm",
            nameEn: "Plant Tropic Movements & Animal Endocrine Hormones",
            nameHi: "पादप हॉर्मोन व जंतु अंतःस्रावी हॉर्मोन",
            keywords: ["auxin", "phototropism", "insulin", "adrenaline", "thyroxine", "abscisic", "ऑक्सिन"],
            status: "active",
          },
        ],
      },
      {
        id: "c10-sci-ch7",
        number: 7,
        unitName: "Unit II: World of Living",
        nameEn: "How do Organisms Reproduce?",
        nameHi: "जीव जनन कैसे करते हैं?",
        syllabusStatus: "active",
        marksWeightageHint: 6,
        topics: [
          {
            id: "c10-s7-asex",
            nameEn: "Asexual Modes & Vegetative Propagation",
            nameHi: "अलैंगिक जनन और कायिक प्रवर्धन",
            keywords: ["binary fission", "budding", "regeneration", "spore", "vegetative propagation", "tissue culture"],
            status: "active",
          },
          {
            id: "c10-s7-sex",
            nameEn: "Flower Pollination, Human Reproduction & Contraception",
            nameHi: "परागण, मानव जनन और गर्भनिरोधन",
            keywords: ["pollination", "double fertilisation", "placenta", "testosterone", "contraception", "std", "परागण"],
            status: "active",
          },
        ],
      },
      {
        id: "c10-sci-ch8",
        number: 8,
        unitName: "Unit II: World of Living",
        nameEn: "Heredity",
        nameHi: "आनुवंशिकता",
        syllabusStatus: "modified",
        syllabusNote: "Evolution portion removed; focus on Mendel's laws, monohybrid/dihybrid crosses & sex determination.",
        marksWeightageHint: 5,
        topics: [
          {
            id: "c10-s8-mendel",
            nameEn: "Mendel's Crosses, Dominant/Recessive Traits & Sex Determination",
            nameHi: "मेंडल के प्रयोग और लिंग निर्धारण",
            keywords: ["mendel", "monohybrid", "dihybrid", "9:3:3:1", "dominant", "recessive", "xx", "xy", "sex determination"],
            status: "active",
          },
        ],
      },
      {
        id: "c10-sci-ch9",
        number: 9,
        unitName: "Unit III: Natural Phenomena",
        nameEn: "Light – Reflection and Refraction",
        nameHi: "प्रकाश – परावर्तन तथा अपवर्तन",
        syllabusStatus: "active",
        marksWeightageHint: 8,
        topics: [
          {
            id: "c10-s9-mir",
            nameEn: "Spherical Mirrors, Ray Diagrams & Mirror Formula",
            nameHi: "गोलीय दर्पण, किरण आरेख एवं दर्पण सूत्र",
            keywords: ["concave mirror", "convex mirror", "mirror formula", "magnification", "focal length", "ray diagram", "दर्पण"],
            status: "active",
          },
          {
            id: "c10-s9-lens",
            nameEn: "Refraction, Snell's Law, Refractive Index, Lens Formula & Power",
            nameHi: "अपवर्तन, अपवर्तनांक, लेंस सूत्र और क्षमता",
            keywords: ["refraction", "snell", "refractive index", "concave lens", "convex lens", "dioptre", "power of lens", "लेंस"],
            status: "active",
          },
        ],
      },
      {
        id: "c10-sci-ch10",
        number: 10,
        unitName: "Unit III: Natural Phenomena",
        nameEn: "The Human Eye and the Colourful World",
        nameHi: "मानव नेत्र तथा रंगबिरंगा संसार",
        syllabusStatus: "active",
        marksWeightageHint: 4,
        topics: [
          {
            id: "c10-s10-def",
            nameEn: "Defects of Vision (Myopia, Hypermetropia, Presbyopia)",
            nameHi: "दृष्टि दोष एवं उनका निवारण",
            keywords: ["myopia", "hypermetropia", "presbyopia", "accommodation", "निकट दृष्टि", "दूर दृष्टि"],
            status: "active",
          },
          {
            id: "c10-s10-disp",
            nameEn: "Prism Dispersion, Atmospheric Refraction & Tyndall Scattering",
            nameHi: "प्रिज्म वर्ण विक्षेपण, वायुमंडलीय अपवर्तन व प्रकीर्णन",
            keywords: ["prism", "dispersion", "rainbow", "twinkling", "tyndall", "blue sky", "प्रकीर्णन"],
            status: "active",
          },
        ],
      },
      {
        id: "c10-sci-ch11",
        number: 11,
        unitName: "Unit IV: Effects of Current",
        nameEn: "Electricity",
        nameHi: "विद्युत",
        syllabusStatus: "active",
        marksWeightageHint: 7,
        topics: [
          {
            id: "c10-s11-ohm",
            nameEn: "Ohm's Law, Resistance, Resistivity & Series-Parallel Circuits",
            nameHi: "ओम का नियम, प्रतिरोधकता और श्रेणी-समानांतर संयोजन",
            keywords: ["ohm", "resistivity", "series", "parallel", "equivalent resistance", "ammeter", "voltmeter", "प्रतिरोध"],
            status: "active",
          },
          {
            id: "c10-s11-pow",
            nameEn: "Joule's Heating Effect, Electric Power & kWh Numerics",
            nameHi: "जूल तापन नियम, विद्युत शक्ति और ऊर्जा",
            keywords: ["joule", "heating", "fuse", "tungsten", "power", "kwh", "watt", "विद्युत शक्ति"],
            status: "active",
          },
        ],
      },
      {
        id: "c10-sci-ch12",
        number: 12,
        unitName: "Unit IV: Effects of Current",
        nameEn: "Magnetic Effects of Electric Current",
        nameHi: "विद्युत धारा के चुंबकीय प्रभाव",
        syllabusStatus: "modified",
        syllabusNote: "Electric motor, electromagnetic induction & electric generator removed; focus on field lines, solenoid, Fleming's Left-Hand Rule & domestic circuits.",
        marksWeightageHint: 6,
        topics: [
          {
            id: "c10-s12-field",
            nameEn: "Magnetic Field Lines, Right-Hand Thumb Rule & Solenoid",
            nameHi: "चुंबकीय क्षेत्र रेखाएँ, परिनालिका और दक्षिण हस्त नियम",
            keywords: ["magnetic field", "solenoid", "electromagnet", "right-hand thumb", "परिनालिका"],
            status: "active",
          },
          {
            id: "c10-s12-flem",
            nameEn: "Force on Conductor (Fleming's Left-Hand Rule) & Domestic Circuits",
            nameHi: "फ्लेमिंग का वामहस्त नियम और घरेलू विद्युत परिपथ",
            keywords: ["fleming", "left-hand rule", "overloading", "short circuit", "earth wire", "fuse", "फ्लेमिंग"],
            status: "active",
          },
        ],
      },
      {
        id: "c10-sci-ch13",
        number: 13,
        unitName: "Unit V: Natural Resources",
        nameEn: "Our Environment",
        nameHi: "हमारा पर्यावरण",
        syllabusStatus: "active",
        marksWeightageHint: 5,
        topics: [
          {
            id: "c10-s13-eco",
            nameEn: "Food Chains, 10% Energy Law, Biological Magnification & Ozone",
            nameHi: "खाद्य श्रृंखला, 10% नियम, जैव आवर्धन और ओज़ोन परत",
            keywords: ["trophic level", "10%", "biomagnification", "ozone", "cfc", "biodegradable", "ओज़ोन"],
            status: "active",
          },
        ],
      },
    ],
  },
  {
    id: "c10-social-science",
    classLevel: "Class 10",
    name: "Social Science",
    nameHi: "सामाजिक विज्ञान",
    code: "087",
    supportedMediums: ["English", "Hindi"],
    stream: "Core",
    curriculumYear: SYLLABUS_VERSION_2027,
    officialSyllabusUrl:
      "https://cbseacademic.nic.in/web_material/CurriculumMain27/Sec/Social_Science_Sec_2026-27.pdf",
    examPatternSummary: {
      totalMarks: 100,
      theoryMarks: 80,
      internalOrPracticalMarks: 20,
      durationMinutes: 180,
      sectionsSummary:
        "Sec A: 20 MCQs | Sec B: 4 VSA (2m) | Sec C: 5 SA (3m) | Sec D: 4 LA (5m) | Sec E: 3 Case-Based (4m) | Sec F: Map Skill (5m)",
    },
    chapters: [
      {
        id: "c10-sst-his1",
        number: 1,
        unitName: "History: India and the Contemporary World – II",
        nameEn: "The Rise of Nationalism in Europe",
        nameHi: "यूरोप में राष्ट्रवाद का उदय",
        syllabusStatus: "active",
        marksWeightageHint: 6,
        topics: [
          {
            id: "c10-sst-h1-t1",
            nameEn: "French Revolution, Napoleonic Code, Unification of Germany & Italy",
            nameHi: "फ्रांसीसी क्रांति, जर्मनी और इटली का एकीकरण",
            keywords: ["mazzini", "bismarck", "garibaldi", "treaty of vienna", "zollverein", "allegory", "germania"],
            status: "active",
          },
        ],
      },
      {
        id: "c10-sst-his2",
        number: 2,
        unitName: "History: India and the Contemporary World – II",
        nameEn: "Nationalism in India",
        nameHi: "भारत में राष्ट्रवाद",
        syllabusStatus: "active",
        marksWeightageHint: 8,
        topics: [
          {
            id: "c10-sst-h2-t1",
            nameEn: "Non-Cooperation, Civil Disobedience (Salt March) & Collective Belonging",
            nameHi: "असहयोग और सविनय अवज्ञा आंदोलन",
            keywords: ["gandhi", "satyagraha", "non-cooperation", "dandi", "salt march", "jallianwala", "poona pact", "सविनय"],
            status: "active",
          },
        ],
      },
      {
        id: "c10-sst-pol1",
        number: 3,
        unitName: "Political Science: Democratic Politics – II",
        nameEn: "Power-sharing",
        nameHi: "सत्ता की साझेदारी",
        syllabusStatus: "active",
        marksWeightageHint: 5,
        topics: [
          {
            id: "c10-sst-p1-t1",
            nameEn: "Belgium vs Sri Lanka & Prudential/Moral Reasons",
            nameHi: "बेल्जियम, श्रीलंका और सत्ता के रूप",
            keywords: ["belgium", "sri lanka", "majoritarianism", "horizontal", "vertical", "prudential", "बेल्जियम"],
            status: "active",
          },
        ],
      },
      {
        id: "c10-sst-pol2",
        number: 4,
        unitName: "Political Science: Democratic Politics – II",
        nameEn: "Federalism",
        nameHi: "संघवाद",
        syllabusStatus: "active",
        marksWeightageHint: 5,
        topics: [
          {
            id: "c10-sst-p2-t1",
            nameEn: "Union/State/Concurrent Lists & 1992 Decentralisation",
            nameHi: "संघीय सूची और स्थानीय स्वशासन",
            keywords: ["federalism", "union list", "concurrent list", "panchayati raj", "decentralisation", "संघवाद"],
            status: "active",
          },
        ],
      },
      {
        id: "c10-sst-eco1",
        number: 5,
        unitName: "Economics: Understanding Economic Development",
        nameEn: "Sectors of the Indian Economy & Money and Credit",
        nameHi: "भारतीय अर्थव्यवस्था के क्षेत्रक एवं मुद्रा और साख",
        syllabusStatus: "active",
        marksWeightageHint: 10,
        topics: [
          {
            id: "c10-sst-e1-t1",
            nameEn: "Primary/Secondary/Tertiary Sectors, MGNREGA, Formal vs Informal Credit & SHGs",
            nameHi: "क्षेत्रक, मनरेगा, औपचारिक साख और स्वयं सहायता समूह",
            keywords: ["tertiary", "mgnrega", "collateral", "rbi", "self help group", "shg", "organised sector"],
            status: "active",
          },
        ],
      },
      {
        id: "c10-sst-geo1",
        number: 6,
        unitName: "Geography: Contemporary India – II",
        nameEn: "Resources, Agriculture & Manufacturing Industries",
        nameHi: "संसाधन, कृषि और विनिर्माण उद्योग",
        syllabusStatus: "active",
        marksWeightageHint: 10,
        topics: [
          {
            id: "c10-sst-g1-t1",
            nameEn: "Soil Types, Cropping Seasons, Water Harvesting & Industrial Pollution",
            nameHi: "मृदा प्रकार, फसलें, जल संरक्षण और उद्योग",
            keywords: ["alluvial", "black soil", "rabi", "kharif", "rainwater harvesting", "dam", "textile", "steel"],
            status: "active",
          },
        ],
      },
    ],
  },
  {
    id: "c10-english-ll",
    classLevel: "Class 10",
    name: "English Language & Literature",
    code: "184",
    supportedMediums: ["English"],
    stream: "Core",
    curriculumYear: SYLLABUS_VERSION_2027,
    officialSyllabusUrl:
      "https://cbseacademic.nic.in/web_material/CurriculumMain27/Sec/English_LL_Sec_2026-27.pdf",
    examPatternSummary: {
      totalMarks: 100,
      theoryMarks: 80,
      internalOrPracticalMarks: 20,
      durationMinutes: 180,
      sectionsSummary: "Sec A: Reading (20m) | Sec B: Grammar & Writing (20m) | Sec C: Literature (40m)",
    },
    chapters: [
      {
        id: "c10-eng-reading",
        number: 1,
        unitName: "Section A: Reading Skills",
        nameEn: "Discursive & Case-based Factual Passages",
        syllabusStatus: "active",
        marksWeightageHint: 20,
        topics: [
          {
            id: "c10-eng-r1",
            nameEn: "Inference, Vocabulary & Data Interpretation Passages",
            keywords: ["passage", "inference", "tone", "discursive", "case-based"],
            status: "active",
          },
        ],
      },
      {
        id: "c10-eng-grammar",
        number: 2,
        unitName: "Section B: Writing & Grammar",
        nameEn: "Tenses, Modals, Reported Speech, Formal Letters & Analytical Paragraphs",
        syllabusStatus: "active",
        marksWeightageHint: 20,
        topics: [
          {
            id: "c10-eng-g1",
            nameEn: "Editing, Gap Filling, Dialogue Reporting, Letter to Editor & Analytical Paragraph",
            keywords: ["tenses", "modals", "reported speech", "determiners", "letter to the editor", "analytical paragraph"],
            status: "active",
          },
        ],
      },
      {
        id: "c10-eng-lit",
        number: 3,
        unitName: "Section C: Literature (First Flight & Footprints Without Feet)",
        nameEn: "Prose, Poetry & Supplementary Reader Extracts & Long Answers",
        syllabusStatus: "active",
        marksWeightageHint: 40,
        topics: [
          {
            id: "c10-eng-l1",
            nameEn: "Lencho, Nelson Mandela, Anne Frank, Amanda, Bholi, Hari Singh",
            keywords: ["lencho", "mandela", "anne frank", "amanda", "bholi", "griffin", "tricki", "kisa gotami"],
            status: "active",
          },
        ],
      },
    ],
  },
  {
    id: "c10-english-comm",
    classLevel: "Class 10",
    name: "English Communicative",
    code: "101",
    supportedMediums: ["English"],
    stream: "Core",
    curriculumYear: SYLLABUS_VERSION_2027,
    officialSyllabusUrl:
      "https://cbseacademic.nic.in/web_material/CurriculumMain27/Sec/English_Comm_Sec_2026-27.pdf",
    examPatternSummary: {
      totalMarks: 100,
      theoryMarks: 80,
      internalOrPracticalMarks: 20,
      durationMinutes: 180,
      sectionsSummary: "Sec A: Reading (22m) | Sec B: Writing (22m) | Sec C: Grammar (10m) | Sec D: Literature (26m)",
    },
    chapters: [
      {
        id: "c10-engc-1",
        number: 1,
        unitName: "Reading & Writing",
        nameEn: "E-mail, Formal Letter, Article Writing & Integrated Grammar",
        syllabusStatus: "active",
        marksWeightageHint: 54,
        topics: [
          {
            id: "c10-engc-t1",
            nameEn: "Formal E-mails, Letters of Enquiry/Complaint, Articles & Omission/Editing",
            keywords: ["email", "article", "enquiry", "omission", "reordering"],
            status: "active",
          },
        ],
      },
    ],
  },
  {
    id: "c10-hindi-a",
    classLevel: "Class 10",
    name: "Hindi Course A",
    nameHi: "हिंदी पाठ्यक्रम 'अ'",
    code: "002",
    supportedMediums: ["Hindi"],
    stream: "Core",
    curriculumYear: SYLLABUS_VERSION_2027,
    officialSyllabusUrl:
      "https://cbseacademic.nic.in/web_material/CurriculumMain27/Sec/Hindi_A_Sec_2026-27.pdf",
    examPatternSummary: {
      totalMarks: 100,
      theoryMarks: 80,
      internalOrPracticalMarks: 20,
      durationMinutes: 180,
      sectionsSummary: "खंड अ: अपठित बोध (14) | खंड ब: व्यावहारिक व्याकरण (16) | खंड स: क्षितिज व कृतिका (30) | खंड द: रचनात्मक लेखन (20)",
    },
    chapters: [
      {
        id: "c10-hina-vyak",
        number: 1,
        unitName: "व्यावहारिक व्याकरण",
        nameEn: "वाक्य भेद, वाच्य, पद-परिचय एवं अलंकार",
        nameHi: "रचना के आधार पर वाक्य भेद, वाच्य, पद-परिचय एवं अलंकार",
        syllabusStatus: "active",
        marksWeightageHint: 16,
        topics: [
          {
            id: "c10-hina-t1",
            nameEn: "सरल, संयुक्त, मिश्र वाक्य; कर्तृ/कर्म/भाववाच्य; पद-परिचय; अलंकार",
            nameHi: "वाक्य रूपांतरण, वाच्य और अलंकार",
            keywords: ["सरल", "संयुक्त", "मिश्र", "वाच्य", "पद-परिचय", "अलंकार", "श्लेष", "उत्प्रेक्षा"],
            status: "active",
          },
        ],
      },
      {
        id: "c10-hina-lit",
        number: 2,
        unitName: "क्षितिज भाग-2 एवं कृतिका भाग-2",
        nameEn: "सूरदास के पद, राम-लक्ष्मण-परशुराम संवाद, नेताजी का चश्मा, बालगोबिन भगत",
        nameHi: "क्षितिज एवं कृतिका पाठ",
        syllabusStatus: "active",
        marksWeightageHint: 30,
        topics: [
          {
            id: "c10-hina-t2",
            nameEn: "काव्य खंड एवं गद्य खंड प्रश्नोत्तर",
            nameHi: "सूरदास, तुलसीदास, स्वयं प्रकाश, रामवृक्ष बेनीपुरी",
            keywords: ["सूरदास", "परशुराम", "नेताजी", "बालगोबिन", "लखनवी", "माता का अंचल"],
            status: "active",
          },
        ],
      },
    ],
  },
  {
    id: "c10-hindi-b",
    classLevel: "Class 10",
    name: "Hindi Course B",
    nameHi: "हिंदी पाठ्यक्रम 'ब'",
    code: "085",
    supportedMediums: ["Hindi"],
    stream: "Core",
    curriculumYear: SYLLABUS_VERSION_2027,
    officialSyllabusUrl:
      "https://cbseacademic.nic.in/web_material/CurriculumMain27/Sec/Hindi_B_Sec_2026-27.pdf",
    examPatternSummary: {
      totalMarks: 100,
      theoryMarks: 80,
      internalOrPracticalMarks: 20,
      durationMinutes: 180,
      sectionsSummary: "खंड अ: अपठित (14) | खंड ब: व्याकरण (16) | खंड स: स्पर्श व संचयन (28) | खंड द: लेखन (22)",
    },
    chapters: [
      {
        id: "c10-hinb-vyak",
        number: 1,
        unitName: "व्यावहारिक व्याकरण",
        nameEn: "पदबंध, वाक्य रूपांतरण, समास एवं मुहावरे",
        nameHi: "पदबंध, समास, वाक्य भेद और मुहावरे",
        syllabusStatus: "active",
        marksWeightageHint: 16,
        topics: [
          {
            id: "c10-hinb-t1",
            nameEn: "संज्ञा/विशेषण/क्रिया पदबंध, समास विग्रह और मुहावरे",
            nameHi: "पदबंध, समास और मुहावरे",
            keywords: ["पदबंध", "समास", "मुहावरे", "तत्पुरुष", "कर्मधारय", "बड़े भाई साहब"],
            status: "active",
          },
        ],
      },
    ],
  },
  {
    id: "c10-it",
    classLevel: "Class 10",
    name: "Information Technology",
    code: "402",
    supportedMediums: ["English"],
    stream: "Skill",
    curriculumYear: SYLLABUS_VERSION_2027,
    officialSyllabusUrl:
      "https://cbseacademic.nic.in/web_material/Curriculum27/Skill/402-Information_Technology_X.pdf",
    examPatternSummary: {
      totalMarks: 100,
      theoryMarks: 50,
      internalOrPracticalMarks: 50,
      durationMinutes: 120,
      sectionsSummary: "Part A: Employability Skills (10m) | Part B: Subject Specific Skills (40m)",
    },
    chapters: [
      {
        id: "c10-it-1",
        number: 1,
        unitName: "Subject Specific Skills",
        nameEn: "Digital Documentation, Electronic Spreadsheet & Database Management System",
        syllabusStatus: "active",
        marksWeightageHint: 40,
        topics: [
          {
            id: "c10-it-t1",
            nameEn: "Styles, Mail Merge, Goal Seek, Macros & SQL/RDBMS Primary Keys",
            keywords: ["style", "mail merge", "goal seek", "solver", "macro", "primary key", "foreign key", "rdbms", "sql"],
            status: "active",
          },
        ],
      },
    ],
  },
  {
    id: "c10-ai",
    classLevel: "Class 10",
    name: "Artificial Intelligence",
    code: "417",
    supportedMediums: ["English"],
    stream: "Skill",
    curriculumYear: SYLLABUS_VERSION_2027,
    officialSyllabusUrl:
      "https://cbseacademic.nic.in/web_material/Curriculum27/Skill/417-Artificial_Intelligence_X.pdf",
    examPatternSummary: {
      totalMarks: 100,
      theoryMarks: 50,
      internalOrPracticalMarks: 50,
      durationMinutes: 120,
      sectionsSummary: "Part A: Employability Skills (10m) | Part B: AI Project Cycle, NLP, CV & Evaluation (40m)",
    },
    chapters: [
      {
        id: "c10-ai-1",
        number: 1,
        unitName: "Subject Specific Skills",
        nameEn: "AI Project Cycle, Natural Language Processing, Computer Vision & Evaluation",
        syllabusStatus: "active",
        marksWeightageHint: 40,
        topics: [
          {
            id: "c10-ai-t1",
            nameEn: "Confusion Matrix, Precision/Recall/F1, TF-IDF, Tokenisation & Neural Networks",
            keywords: ["confusion matrix", "f1 score", "precision", "recall", "nlp", "tf-idf", "bag of words", "4ws canvas"],
            status: "active",
          },
        ],
      },
    ],
  },
];

// Link Mathematics Basic chapters dynamically to Standard (same NCERT syllabus)
const c10MathStd = class10Catalog.find((s) => s.id === "c10-math-standard");
const c10MathBasic = class10Catalog.find((s) => s.id === "c10-math-basic");
if (c10MathStd && c10MathBasic) {
  c10MathBasic.chapters = c10MathStd.chapters.map((c) => ({ ...c }));
}

const class12Catalog: ExamSubjectCatalogItem[] = [
  {
    id: "c12-physics",
    classLevel: "Class 12",
    name: "Physics",
    nameHi: "भौतिक विज्ञान",
    code: "042",
    supportedMediums: ["English", "Hindi"],
    stream: "Science",
    curriculumYear: SYLLABUS_VERSION_2027,
    officialSyllabusUrl:
      "https://cbseacademic.nic.in/web_material/CurriculumMain27/SrSec/Physics_SrSec_2026-27.pdf",
    examPatternSummary: {
      totalMarks: 100,
      theoryMarks: 70,
      internalOrPracticalMarks: 30,
      durationMinutes: 180,
      sectionsSummary:
        "Sec A: 12 MCQ + 4 A-R (1m) | Sec B: 5 VSA (2m) | Sec C: 7 SA (3m) | Sec D: 2 Case-Based (4m) | Sec E: 3 LA (5m)",
    },
    chapters: [
      {
        id: "c12-phy-ch1",
        number: 1,
        unitName: "Unit I: Electrostatics",
        nameEn: "Electric Charges and Fields",
        nameHi: "वैद्युत आवेश तथा क्षेत्र",
        syllabusStatus: "active",
        marksWeightageHint: 8,
        topics: [
          {
            id: "c12-p1-gauss",
            nameEn: "Electric Dipole, Flux & Gauss's Law Applications",
            nameHi: "वैद्युत द्विध्रुव, फ्लक्स और गॉस का नियम",
            keywords: ["gauss", "electric flux", "dipole", "axial", "equatorial", "infinite sheet", "गॉस"],
            status: "active",
          },
        ],
      },
      {
        id: "c12-phy-ch2",
        number: 2,
        unitName: "Unit I: Electrostatics",
        nameEn: "Electrostatic Potential and Capacitance",
        nameHi: "स्थिरवैद्युत विभव तथा धारिता",
        syllabusStatus: "active",
        marksWeightageHint: 8,
        topics: [
          {
            id: "c12-p2-cap",
            nameEn: "Equipotential Surfaces, Parallel Plate Capacitor & Dielectric Slab",
            nameHi: "समविभव पृष्ठ, संधारित्र और परावैद्युत",
            keywords: ["equipotential", "capacitance", "parallel plate", "dielectric", "energy stored", "संधारित्र"],
            status: "active",
          },
        ],
      },
      {
        id: "c12-phy-ch3",
        number: 3,
        unitName: "Unit II: Current Electricity",
        nameEn: "Current Electricity",
        nameHi: "विद्युत धारा",
        syllabusStatus: "modified",
        syllabusNote: "Potentiometer, carbon resistors & metre bridge excluded; focus on Drift Velocity, Kirchhoff's Rules & Wheatstone Bridge.",
        marksWeightageHint: 8,
        topics: [
          {
            id: "c12-p3-kvl",
            nameEn: "Drift Velocity, Mobility, EMF/Internal Resistance, Kirchhoff's Laws & Wheatstone Bridge",
            nameHi: "अपवाह वेग, किरचॉफ के नियम और व्हीटस्टोन सेतु",
            keywords: ["drift velocity", "kirchhoff", "wheatstone", "internal resistance", "emf", "किरचॉफ"],
            status: "active",
          },
        ],
      },
      {
        id: "c12-phy-ch4",
        number: 4,
        unitName: "Unit III: Magnetic Effects of Current & Magnetism",
        nameEn: "Moving Charges and Magnetism",
        nameHi: "गतिमान आवेश और चुंबकत्व",
        syllabusStatus: "active",
        marksWeightageHint: 8,
        topics: [
          {
            id: "c12-p4-amp",
            nameEn: "Biot-Savart Law, Ampere's Circuital Law, Moving Coil Galvanometer",
            nameHi: "बायो-सावर्त नियम, एम्पीयर नियम और धारामापी",
            keywords: ["biot-savart", "ampere", "solenoid", "lorentz", "galvanometer", "ammeter", "shunt"],
            status: "active",
          },
        ],
      },
      {
        id: "c12-phy-ch6",
        number: 6,
        unitName: "Unit IV: EMI & Alternating Currents",
        nameEn: "Electromagnetic Induction & Alternating Current",
        nameHi: "वैद्युतचुंबकीय प्रेरण एवं प्रत्यावर्ती धारा",
        syllabusStatus: "active",
        marksWeightageHint: 9,
        topics: [
          {
            id: "c12-p6-ac",
            nameEn: "Faraday/Lenz Laws, Self/Mutual Inductance, LCR Resonance & Transformer",
            nameHi: "लेंज़ का नियम, स्वप्रेरण, LCR अनुनाद और ट्रांसफॉर्मर",
            keywords: ["lenz", "faraday", "mutual inductance", "lcr", "resonance", "impedance", "transformer", "power factor"],
            status: "active",
          },
        ],
      },
      {
        id: "c12-phy-ch9",
        number: 9,
        unitName: "Unit VI: Optics",
        nameEn: "Ray Optics and Optical Instruments",
        nameHi: "किरण प्रकाशिकी एवं प्रकाशिक यंत्र",
        syllabusStatus: "active",
        marksWeightageHint: 10,
        topics: [
          {
            id: "c12-p9-lens",
            nameEn: "TIR, Lens Maker's Formula, Prism Deviation, Microscope & Telescope",
            nameHi: "पूर्ण आंतरिक परावर्तन, लेंस मेकर सूत्र और सूक्ष्मदर्शी/दूरदर्शी",
            keywords: ["total internal reflection", "lens maker", "prism", "refractive index", "compound microscope", "telescope"],
            status: "active",
          },
        ],
      },
      {
        id: "c12-phy-ch10",
        number: 10,
        unitName: "Unit VI: Optics",
        nameEn: "Wave Optics",
        nameHi: "तरंग प्रकाशिकी",
        syllabusStatus: "modified",
        syllabusNote: "Resolving power & Brewster/polarisation details reduced; focus on Huygens principle, YDSE interference & single-slit diffraction.",
        marksWeightageHint: 8,
        topics: [
          {
            id: "c12-p10-ydse",
            nameEn: "Huygens Principle (Snell/Reflection Proofs), YDSE Fringe Width & Diffraction",
            nameHi: "हाइगेंस सिद्धांत, व्यतिकरण (YDSE) और विवर्तन",
            keywords: ["huygens", "wavefront", "ydse", "interference", "fringe width", "diffraction", "coherent"],
            status: "active",
          },
        ],
      },
      {
        id: "c12-phy-ch11",
        number: 11,
        unitName: "Unit VII & VIII: Dual Nature, Atoms & Nuclei",
        nameEn: "Dual Nature of Radiation, Atoms and Nuclei",
        nameHi: "विकिरण की द्वैत प्रकृति, परमाणु और नाभिक",
        syllabusStatus: "active",
        marksWeightageHint: 12,
        topics: [
          {
            id: "c12-p11-photo",
            nameEn: "Einstein's Photoelectric Equation, Bohr Model, Mass Defect & Binding Energy",
            nameHi: "प्रकाश विद्युत प्रभाव, बोर मॉडल और बंधन ऊर्जा",
            keywords: ["photoelectric", "work function", "stopping potential", "de broglie", "bohr", "binding energy", "fission", "fusion"],
            status: "active",
          },
        ],
      },
      {
        id: "c12-phy-ch14",
        number: 14,
        unitName: "Unit IX: Electronic Devices",
        nameEn: "Semiconductor Electronics",
        nameHi: "अर्धचालक इलेक्ट्रॉनिकी",
        syllabusStatus: "modified",
        syllabusNote: "Transistors, logic gates & Zener diode removed; focus on intrinsic/extrinsic semiconductors, p-n junction diode & half/full wave rectifiers.",
        marksWeightageHint: 7,
        topics: [
          {
            id: "c12-p14-diode",
            nameEn: "Energy Bands, p-n Junction (Forward/Reverse Bias) & Full-Wave Rectifier",
            nameHi: "ऊर्जा बैंड, p-n संधि डायोड और दिष्टकारी",
            keywords: ["semiconductor", "p-type", "n-type", "depletion layer", "forward bias", "reverse bias", "rectifier", "diode"],
            status: "active",
          },
        ],
      },
    ],
  },
  {
    id: "c12-chemistry",
    classLevel: "Class 12",
    name: "Chemistry",
    nameHi: "रसायन विज्ञान",
    code: "043",
    supportedMediums: ["English", "Hindi"],
    stream: "Science",
    curriculumYear: SYLLABUS_VERSION_2027,
    officialSyllabusUrl:
      "https://cbseacademic.nic.in/web_material/CurriculumMain27/SrSec/Chemistry_SrSec_2026-27.pdf",
    examPatternSummary: {
      totalMarks: 100,
      theoryMarks: 70,
      internalOrPracticalMarks: 30,
      durationMinutes: 180,
      sectionsSummary:
        "Sec A: 12 MCQ + 4 A-R (1m) | Sec B: 5 VSA (2m) | Sec C: 7 SA (3m) | Sec D: 2 Case-Based (4m) | Sec E: 3 LA (5m)",
    },
    chapters: [
      {
        id: "c12-chem-solid-old",
        number: 99,
        unitName: "Rationalized Chapter",
        nameEn: "The Solid State & Surface Chemistry & Polymers",
        syllabusStatus: "removed_from_2026_27",
        syllabusNote: "Deleted in rationalized CBSE syllabus — excluded from 2027 predictions.",
        topics: [],
      },
      {
        id: "c12-chem-ch1",
        number: 1,
        unitName: "Physical Chemistry",
        nameEn: "Solutions",
        nameHi: "विलयन",
        syllabusStatus: "active",
        marksWeightageHint: 7,
        topics: [
          {
            id: "c12-c1-col",
            nameEn: "Henry's Law, Raoult's Law, Colligative Properties & van't Hoff Factor",
            nameHi: "राउल्ट का नियम, अणुसंख्य गुणधर्म और वान्ट हॉफ गुणांक",
            keywords: ["raoult", "henry", "azeotrope", "osmotic pressure", "van't hoff", "boiling point elevation", "freezing point"],
            status: "active",
          },
        ],
      },
      {
        id: "c12-chem-ch2",
        number: 2,
        unitName: "Physical Chemistry",
        nameEn: "Electrochemistry",
        nameHi: "वैद्युत रसायन",
        syllabusStatus: "active",
        marksWeightageHint: 9,
        topics: [
          {
            id: "c12-c2-nernst",
            nameEn: "Nernst Equation, Kohlrausch's Law, Faraday's Laws & Batteries/Fuel Cells",
            nameHi: "नेर्नस्ट समीकरण, कोलराउश नियम और ईंधन सेल",
            keywords: ["nernst", "kohlrausch", "molar conductivity", "faraday", "fuel cell", "gibbs energy", "emf"],
            status: "active",
          },
        ],
      },
      {
        id: "c12-chem-ch3",
        number: 3,
        unitName: "Physical Chemistry",
        nameEn: "Chemical Kinetics",
        nameHi: "रासायनिक बलगतिकी",
        syllabusStatus: "active",
        marksWeightageHint: 7,
        topics: [
          {
            id: "c12-c3-rate",
            nameEn: "Rate Law, Order/Molecularity, First-Order Half-Life & Arrhenius Equation",
            nameHi: "अभिक्रिया की कोटि, अर्ध-आयु और आरहीनियस समीकरण",
            keywords: ["first order", "half-life", "rate constant", "arrhenius", "activation energy", "pseudo first order"],
            status: "active",
          },
        ],
      },
      {
        id: "c12-chem-ch4",
        number: 4,
        unitName: "Inorganic Chemistry",
        nameEn: "d and f Block Elements & Coordination Compounds",
        nameHi: "d एवं f ब्लॉक के तत्व एवं उपसहसंयोजन यौगिक",
        syllabusStatus: "active",
        marksWeightageHint: 14,
        topics: [
          {
            id: "c12-c4-coord",
            nameEn: "Lanthanoid Contraction, KMnO4/K2Cr2O7, IUPAC Naming, VBT & CFT",
            nameHi: "लैन्थेनॉइड आकुंचन, समन्वय यौगिक और क्रिस्टल क्षेत्र सिद्धांत",
            keywords: ["lanthanoid contraction", "kmno4", "k2cr2o7", "coordination", "iupac", "crystal field", "hybridisation", "isomerism"],
            status: "active",
          },
        ],
      },
      {
        id: "c12-chem-ch6",
        number: 6,
        unitName: "Organic Chemistry",
        nameEn: "Haloalkanes, Alcohols, Aldehydes, Ketones, Carboxylic Acids & Amines",
        nameHi: "कार्बनिक रसायन (SN1/SN2, एल्डिहाइड, कीटोन एवं ऐमीन)",
        syllabusStatus: "active",
        marksWeightageHint: 26,
        topics: [
          {
            id: "c12-c6-org",
            nameEn: "SN1/SN2, Reimer-Tiemann, Aldol, Cannizzaro, Hinsberg & Diazonium Reactions",
            nameHi: "नेम अभिक्रियाएँ एवं रासायनिक परीक्षण",
            keywords: ["sn1", "sn2", "aldol", "cannizzaro", "reimer", "kolbe", "hoffmann", "carbylamine", "hinsberg", "lucas", "iodoform", "tollens"],
            status: "active",
          },
        ],
      },
      {
        id: "c12-chem-ch10",
        number: 10,
        unitName: "Biomolecules",
        nameEn: "Biomolecules",
        nameHi: "जैव-अणु",
        syllabusStatus: "active",
        marksWeightageHint: 7,
        topics: [
          {
            id: "c12-c10-bio",
            nameEn: "Glucose Structure, Peptide Linkage, Denaturation of Proteins & DNA/RNA",
            nameHi: "ग्लूकोज़, प्रोटीन विकृतीकरण, विटामिन और न्यूक्लिक अम्ल",
            keywords: ["glucose", "glycosidic", "peptide", "denaturation", "vitamin", "nucleic acid", "zwitterion"],
            status: "active",
          },
        ],
      },
    ],
  },
  {
    id: "c12-biology",
    classLevel: "Class 12",
    name: "Biology",
    nameHi: "जीव विज्ञान",
    code: "044",
    supportedMediums: ["English", "Hindi"],
    stream: "Science",
    curriculumYear: SYLLABUS_VERSION_2027,
    officialSyllabusUrl:
      "https://cbseacademic.nic.in/web_material/CurriculumMain27/SrSec/Biology_SrSec_2026-27.pdf",
    examPatternSummary: {
      totalMarks: 100,
      theoryMarks: 70,
      internalOrPracticalMarks: 30,
      durationMinutes: 180,
      sectionsSummary:
        "Sec A: 12 MCQ + 4 A-R (1m) | Sec B: 5 VSA (2m) | Sec C: 7 SA (3m) | Sec D: 2 Case-Based (4m) | Sec E: 3 LA (5m)",
    },
    chapters: [
      {
        id: "c12-bio-ch1",
        number: 1,
        unitName: "Unit VI: Reproduction",
        nameEn: "Sexual Reproduction in Flowering Plants & Human Reproduction",
        nameHi: "पुष्पी पादपों में लैंगिक जनन और मानव जनन",
        syllabusStatus: "active",
        marksWeightageHint: 16,
        topics: [
          {
            id: "c12-b1-repro",
            nameEn: "Double Fertilisation, Gametogenesis, Menstrual Cycle & Placenta",
            keywords: ["double fertilisation", "embryo sac", "tapetum", "spermatogenesis", "oogenesis", "menstrual cycle", "lh", "fsh"],
            status: "active",
          },
        ],
      },
      {
        id: "c12-bio-ch4",
        number: 4,
        unitName: "Unit VII: Genetics and Evolution",
        nameEn: "Molecular Basis of Inheritance & Principles of Inheritance",
        nameHi: "वंशागति का आणविक आधार एवं सिद्धांत",
        syllabusStatus: "active",
        marksWeightageHint: 20,
        topics: [
          {
            id: "c12-b4-mol",
            nameEn: "Lac Operon, DNA Replication, Transcription, Translation & Pedigree Analysis",
            keywords: ["lac operon", "transcription", "replication", "okazaki", "codon", "pedigree", "linkage", "hardy-weinberg"],
            status: "active",
          },
        ],
      },
      {
        id: "c12-bio-ch9",
        number: 9,
        unitName: "Unit IX: Biotechnology",
        nameEn: "Biotechnology: Principles, Processes and Applications",
        nameHi: "जैव प्रौद्योगिकी सिद्धांत एवं अनुप्रयोग",
        syllabusStatus: "active",
        marksWeightageHint: 12,
        topics: [
          {
            id: "c12-b9-bio",
            nameEn: "Restriction Enzymes, pBR322, PCR, Gel Electrophoresis, Bt Cotton & Gene Therapy",
            keywords: ["pcr", "restriction", "ecori", "pbr322", "electrophoresis", "bt cotton", "rna interference", "ada deficiency"],
            status: "active",
          },
        ],
      },
    ],
  },
  {
    id: "c12-math",
    classLevel: "Class 12",
    name: "Mathematics",
    nameHi: "गणित",
    code: "041",
    supportedMediums: ["English", "Hindi"],
    stream: "Science",
    curriculumYear: SYLLABUS_VERSION_2027,
    officialSyllabusUrl:
      "https://cbseacademic.nic.in/web_material/CurriculumMain27/SrSec/Maths_SrSec_2026-27.pdf",
    examPatternSummary: {
      totalMarks: 100,
      theoryMarks: 80,
      internalOrPracticalMarks: 20,
      durationMinutes: 180,
      sectionsSummary:
        "Sec A: 18 MCQ + 2 A-R (1m) | Sec B: 5 VSA (2m) | Sec C: 6 SA (3m) | Sec D: 4 LA (5m) | Sec E: 3 Case-Based (4m)",
    },
    chapters: [
      {
        id: "c12-m-rel",
        number: 1,
        unitName: "Unit I: Relations & Functions",
        nameEn: "Relations, Functions and Inverse Trigonometric Functions",
        nameHi: "संबंध एवं फलन तथा प्रतिलोम त्रिकोणमितीय फलन",
        syllabusStatus: "active",
        marksWeightageHint: 8,
        topics: [
          {
            id: "c12-m-t1",
            nameEn: "Equivalence Relations, Bijective Functions & Principal Value Branch",
            keywords: ["equivalence", "reflexive", "symmetric", "transitive", "one-one", "onto", "principal value"],
            status: "active",
          },
        ],
      },
      {
        id: "c12-m-mat",
        number: 3,
        unitName: "Unit II: Algebra",
        nameEn: "Matrices and Determinants",
        nameHi: "आव्यूह एवं सारणिक",
        syllabusStatus: "active",
        marksWeightageHint: 10,
        topics: [
          {
            id: "c12-m-t3",
            nameEn: "Symmetric/Skew-Symmetric Matrices, Adjoint, Inverse & System of Linear Equations",
            keywords: ["matrix", "determinant", "adjoint", "a^-1", "system of equations", "skew-symmetric", "cofactor"],
            status: "active",
          },
        ],
      },
      {
        id: "c12-m-calc",
        number: 5,
        unitName: "Unit III: Calculus",
        nameEn: "Continuity, Differentiability, Applications of Derivatives, Integrals & Differential Equations",
        nameHi: "कलन (सांतत्य, अवकलन, समाकलन एवं अवकल समीकरण)",
        syllabusStatus: "active",
        marksWeightageHint: 35,
        topics: [
          {
            id: "c12-m-t5",
            nameEn: "Maxima-Minima, Definite Integrals Properties, Area Under Curves & Linear Differential Equations",
            keywords: ["continuity", "differentiable", "dy/dx", "maxima", "minima", "integral", "definite", "differential equation", "integrating factor"],
            status: "active",
          },
        ],
      },
      {
        id: "c12-m-vec",
        number: 10,
        unitName: "Unit IV: Vectors & 3D Geometry",
        nameEn: "Vectors and Three-Dimensional Geometry",
        nameHi: "सदिश बीजगणित और त्रिविमीय ज्यामिति",
        syllabusStatus: "active",
        marksWeightageHint: 14,
        topics: [
          {
            id: "c12-m-t10",
            nameEn: "Dot/Cross Product, Shortest Distance Between Skew Lines & Image of Point",
            keywords: ["dot product", "cross product", "shortest distance", "skew lines", "direction cosines", "projection"],
            status: "active",
          },
        ],
      },
      {
        id: "c12-m-prob",
        number: 13,
        unitName: "Unit VI: Probability",
        nameEn: "Probability (Conditional & Bayes' Theorem)",
        nameHi: "प्रायिकता (सप्रतिबंध और बेज़ प्रमेय)",
        syllabusStatus: "active",
        marksWeightageHint: 8,
        topics: [
          {
            id: "c12-m-t13",
            nameEn: "Conditional Probability, Independent Events, Bayes' Theorem & Random Variable Mean",
            keywords: ["bayes", "conditional probability", "independent", "probability distribution"],
            status: "active",
          },
        ],
      },
    ],
  },
  {
    id: "c12-applied-math",
    classLevel: "Class 12",
    name: "Applied Mathematics",
    code: "241",
    supportedMediums: ["English"],
    stream: "Commerce",
    curriculumYear: SYLLABUS_VERSION_2027,
    officialSyllabusUrl:
      "https://cbseacademic.nic.in/web_material/CurriculumMain27/SrSec/Applied_Mathematics_SrSec_2026-27.pdf",
    examPatternSummary: {
      totalMarks: 100,
      theoryMarks: 80,
      internalOrPracticalMarks: 20,
      durationMinutes: 180,
      sectionsSummary: "Sec A: 20 | Sec B: 5 (2m) | Sec C: 6 (3m) | Sec D: 4 (5m) | Sec E: 3 Case-Based (4m)",
    },
    chapters: [
      {
        id: "c12-am-1",
        number: 1,
        unitName: "Numbers, Quantification & Financial Mathematics",
        nameEn: "Modulo Arithmetic, Boats/Streams, Matrices, Calculus, Time Series & EMI/Sinking Fund",
        syllabusStatus: "active",
        marksWeightageHint: 45,
        topics: [
          {
            id: "c12-am-t1",
            nameEn: "CAGR, EMI, Sinking Fund, Perpetuity, Moving Averages & Linear Programming",
            keywords: ["emi", "sinking fund", "cagr", "perpetuity", "modulo", "time series", "lpp"],
            status: "active",
          },
        ],
      },
    ],
  },
  {
    id: "c12-accountancy",
    classLevel: "Class 12",
    name: "Accountancy",
    nameHi: "लेखाशास्त्र",
    code: "055",
    supportedMediums: ["English", "Hindi"],
    stream: "Commerce",
    curriculumYear: SYLLABUS_VERSION_2027,
    officialSyllabusUrl:
      "https://cbseacademic.nic.in/web_material/CurriculumMain27/SrSec/Accountancy_SrSec_2026-27.pdf",
    examPatternSummary: {
      totalMarks: 100,
      theoryMarks: 80,
      internalOrPracticalMarks: 20,
      durationMinutes: 180,
      sectionsSummary: "Part A: Partnership & Companies (60m) | Part B: Financial Statement Analysis & Cash Flow (20m)",
    },
    chapters: [
      {
        id: "c12-acc-1",
        number: 1,
        unitName: "Part A: Partnership Firms",
        nameEn: "Partnership Fundamentals, Goodwill, Admission, Retirement & Dissolution",
        nameHi: "साझेदारी लेखांकन एवं विघटन",
        syllabusStatus: "active",
        marksWeightageHint: 36,
        topics: [
          {
            id: "c12-acc-t1",
            nameEn: "Profit & Loss Appropriation, Revaluation Account, Capital Adjustment & Realisation Account",
            keywords: ["goodwill", "revaluation", "realisation", "sacrificing ratio", "dissolution", "interest on drawings"],
            status: "active",
          },
        ],
      },
      {
        id: "c12-acc-2",
        number: 2,
        unitName: "Part A & B: Companies & Cash Flow",
        nameEn: "Accounting for Share Capital, Debentures, Ratios & Cash Flow Statement",
        nameHi: "अंश पूँजी, ऋणपत्र एवं रोकड़ प्रवाह विवरण",
        syllabusStatus: "active",
        marksWeightageHint: 44,
        topics: [
          {
            id: "c12-acc-t2",
            nameEn: "Forfeiture & Reissue of Shares, Issue of Debentures (Collateral) & Operating/Investing/Financing Cash Flows",
            keywords: ["forfeiture", "pro-rata", "debentures", "capital reserve", "cash flow", "operating activities", "current ratio"],
            status: "active",
          },
        ],
      },
    ],
  },
  {
    id: "c12-business-studies",
    classLevel: "Class 12",
    name: "Business Studies",
    nameHi: "व्यवसाय अध्ययन",
    code: "054",
    supportedMediums: ["English", "Hindi"],
    stream: "Commerce",
    curriculumYear: SYLLABUS_VERSION_2027,
    officialSyllabusUrl:
      "https://cbseacademic.nic.in/web_material/CurriculumMain27/SrSec/Business_Studies_SrSec_2026-27.pdf",
    examPatternSummary: {
      totalMarks: 100,
      theoryMarks: 80,
      internalOrPracticalMarks: 20,
      durationMinutes: 180,
      sectionsSummary: "Part A: Principles & Functions of Management (50m) | Part B: Business Finance & Marketing (30m)",
    },
    chapters: [
      {
        id: "c12-bst-1",
        number: 1,
        unitName: "Part A: Management",
        nameEn: "Principles of Management (Fayol & Taylor), Business Environment, Planning, Organising, Staffing, Directing & Controlling",
        nameHi: "प्रबंध के सिद्धांत एवं कार्य",
        syllabusStatus: "active",
        marksWeightageHint: 50,
        topics: [
          {
            id: "c12-bst-t1",
            nameEn: "Fayol's 14 Principles, Maslow's Hierarchy, Delegation vs Decentralisation & Controlling Process",
            keywords: ["fayol", "taylor", "delegation", "decentralisation", "maslow", "leadership", "staffing", "controlling"],
            status: "active",
          },
        ],
      },
      {
        id: "c12-bst-2",
        number: 2,
        unitName: "Part B: Finance & Marketing",
        nameEn: "Financial Management, Financial Markets, Marketing Mix & Consumer Protection",
        nameHi: "वित्तीय प्रबंध, विपणन और उपभोक्ता संरक्षण",
        syllabusStatus: "active",
        marksWeightageHint: 30,
        topics: [
          {
            id: "c12-bst-t2",
            nameEn: "Capital Structure, Trading on Equity, SEBI Functions, 4Ps Marketing & Consumer Rights",
            keywords: ["trading on equity", "sebi", "capital market", "marketing mix", "branding", "consumer protection"],
            status: "active",
          },
        ],
      },
    ],
  },
  {
    id: "c12-economics",
    classLevel: "Class 12",
    name: "Economics",
    nameHi: "अर्थशास्त्र",
    code: "030",
    supportedMediums: ["English", "Hindi"],
    stream: "Commerce",
    curriculumYear: SYLLABUS_VERSION_2027,
    officialSyllabusUrl:
      "https://cbseacademic.nic.in/web_material/CurriculumMain27/SrSec/Economics_SrSec_2026-27.pdf",
    examPatternSummary: {
      totalMarks: 100,
      theoryMarks: 80,
      internalOrPracticalMarks: 20,
      durationMinutes: 180,
      sectionsSummary: "Part A: Introductory Macroeconomics (40m) | Part B: Indian Economic Development (40m)",
    },
    chapters: [
      {
        id: "c12-eco-macro",
        number: 1,
        unitName: "Part A: Introductory Macroeconomics",
        nameEn: "National Income, Money & Banking, Income Determination, Government Budget & BoP",
        nameHi: "समष्टि अर्थशास्त्र (राष्ट्रीय आय, मुद्रा, बजट एवं भुगतान संतुलन)",
        syllabusStatus: "active",
        marksWeightageHint: 40,
        topics: [
          {
            id: "c12-eco-t1",
            nameEn: "Value Added/Income/Expenditure Methods, Money Multiplier, Repo/CRR, MPC/Multiplier, Fiscal Deficit",
            keywords: ["national income", "gdp", "money multiplier", "repo rate", "mpc", "investment multiplier", "fiscal deficit", "balance of payments"],
            status: "active",
          },
        ],
      },
      {
        id: "c12-eco-ied",
        number: 2,
        unitName: "Part B: Indian Economic Development",
        nameEn: "1947–1990 Reforms, LPG 1991, Human Capital, Rural Development, Environment & India-China-Pakistan",
        nameHi: "भारतीय अर्थव्यवस्था का विकास (1947–1991, ग्रामीण विकास एवं तुलनात्मक विकास)",
        syllabusStatus: "active",
        marksWeightageHint: 40,
        topics: [
          {
            id: "c12-eco-t2",
            nameEn: "Green Revolution, LPG Reforms, Disinvestment, Informalisation & Sustainable Development",
            keywords: ["lpg", "1991", "green revolution", "human capital", "sustainable", "great leap forward"],
            status: "active",
          },
        ],
      },
    ],
  },
  {
    id: "c12-history",
    classLevel: "Class 12",
    name: "History",
    nameHi: "इतिहास",
    code: "027",
    supportedMediums: ["English", "Hindi"],
    stream: "Humanities",
    curriculumYear: SYLLABUS_VERSION_2027,
    officialSyllabusUrl:
      "https://cbseacademic.nic.in/web_material/CurriculumMain27/SrSec/History_SrSec_2026-27.pdf",
    examPatternSummary: {
      totalMarks: 100,
      theoryMarks: 80,
      internalOrPracticalMarks: 20,
      durationMinutes: 180,
      sectionsSummary: "Sec A: 21 MCQs | Sec B: 6 SA (3m) | Sec C: 3 LA (8m) | Sec D: 3 Source-Based (4m) | Sec E: Map (5m)",
    },
    chapters: [
      {
        id: "c12-his-1",
        number: 1,
        unitName: "Themes in Indian History I, II, III",
        nameEn: "Harappan Civilisation, Mauryan Empire, Bhakti-Sufi, Vijayanagara, 1857 Revolt, Mahatma Gandhi & Constitution",
        nameHi: "हड़प्पा सभ्यता, भक्ति-सूफी परंपराएँ, विजयनगर, 1857 विद्रोह एवं संविधान निर्माण",
        syllabusStatus: "active",
        marksWeightageHint: 80,
        topics: [
          {
            id: "c12-his-t1",
            nameEn: "Harappan Town Planning, Ashoka's Dhamma, Amara-Nayakas, Ain-i-Akbari, Santhal & 1857",
            keywords: ["harappa", "mohenjodaro", "ashoka", "bhakti", "vijayanagara", "ain-i-akbari", "1857", "constituent assembly"],
            status: "active",
          },
        ],
      },
    ],
  },
  {
    id: "c12-geography",
    classLevel: "Class 12",
    name: "Geography",
    nameHi: "भूगोल",
    code: "029",
    supportedMediums: ["English", "Hindi"],
    stream: "Humanities",
    curriculumYear: SYLLABUS_VERSION_2027,
    officialSyllabusUrl:
      "https://cbseacademic.nic.in/web_material/CurriculumMain27/SrSec/Geography_SrSec_2026-27.pdf",
    examPatternSummary: {
      totalMarks: 100,
      theoryMarks: 70,
      internalOrPracticalMarks: 30,
      durationMinutes: 180,
      sectionsSummary: "Fundamentals of Human Geography + India: People and Economy + World/India Map Work",
    },
    chapters: [
      {
        id: "c12-geo-1",
        number: 1,
        unitName: "Human & Indian Geography",
        nameEn: "Population Density, Human Development, Primary/Tertiary Activities, Transport & Water/Mineral Resources",
        nameHi: "मानव भूगोल, जनसंख्या वितरण, आर्थिक क्रियाएँ और भारत के संसाधन",
        syllabusStatus: "active",
        marksWeightageHint: 70,
        topics: [
          {
            id: "c12-geo-t1",
            nameEn: "Demographic Transition, HDI Pillars, Quaternary Services, Suez/Panama Canals & Rainwater Harvesting",
            keywords: ["demographic transition", "hdi", "quaternary", "suez canal", "panama", "watershed", "bauxite", "copper"],
            status: "active",
          },
        ],
      },
    ],
  },
  {
    id: "c12-polsci",
    classLevel: "Class 12",
    name: "Political Science",
    nameHi: "राजनीति विज्ञान",
    code: "028",
    supportedMediums: ["English", "Hindi"],
    stream: "Humanities",
    curriculumYear: SYLLABUS_VERSION_2027,
    officialSyllabusUrl:
      "https://cbseacademic.nic.in/web_material/CurriculumMain27/SrSec/Political_Science_SrSec_2026-27.pdf",
    examPatternSummary: {
      totalMarks: 100,
      theoryMarks: 80,
      internalOrPracticalMarks: 20,
      durationMinutes: 180,
      sectionsSummary: "Part A: Contemporary World Politics (40m) | Part B: Politics in India Since Independence (40m)",
    },
    chapters: [
      {
        id: "c12-pol-1",
        number: 1,
        unitName: "Contemporary World & Indian Politics",
        nameEn: "End of Bipolarity, Alternative Centres of Power, UN Reform, Challenges of Nation Building, Emergency & Coalition Era",
        nameHi: "दो ध्रुवीयता का अंत, संयुक्त राष्ट्र, राष्ट्र निर्माण की चुनौतियाँ और आपातकाल",
        syllabusStatus: "active",
        marksWeightageHint: 80,
        topics: [
          {
            id: "c12-pol-t1",
            nameEn: "Shock Therapy, ASEAN/EU, UNSC Veto, States Reorganisation, 1975 Emergency & Mandal Commission",
            keywords: ["shock therapy", "asean", "unsc", "reorganisation", "emergency", "shah commission", "mandal", "coalition"],
            status: "active",
          },
        ],
      },
    ],
  },
  {
    id: "c12-sociology",
    classLevel: "Class 12",
    name: "Sociology",
    nameHi: "समाजशास्त्र",
    code: "039",
    supportedMediums: ["English", "Hindi"],
    stream: "Humanities",
    curriculumYear: SYLLABUS_VERSION_2027,
    officialSyllabusUrl:
      "https://cbseacademic.nic.in/web_material/CurriculumMain27/SrSec/Sociology_SrSec_2026-27.pdf",
    examPatternSummary: {
      totalMarks: 100,
      theoryMarks: 80,
      internalOrPracticalMarks: 20,
      durationMinutes: 180,
      sectionsSummary: "Indian Society + Social Change and Development in India",
    },
    chapters: [
      {
        id: "c12-soc-1",
        number: 1,
        unitName: "Indian Society & Social Change",
        nameEn: "Demographic Structure, Social Institutions, Exclusion, Cultural Change & Social Movements",
        nameHi: "भारतीय समाज की जनसांख्यिकीय संरचना, सामाजिक संस्थाएँ एवं परिवर्तन",
        syllabusStatus: "active",
        marksWeightageHint: 80,
        topics: [
          {
            id: "c12-soc-t1",
            nameEn: "Malthusian Theory, Caste/Tribe, Sanskritisation, Westernisation, Secularisation & Agrarian Change",
            keywords: ["sanskritisation", "westernisation", "malthus", "caste", "green revolution", "social movement"],
            status: "active",
          },
        ],
      },
    ],
  },
  {
    id: "c12-psychology",
    classLevel: "Class 12",
    name: "Psychology",
    nameHi: "मनोविज्ञान",
    code: "037",
    supportedMediums: ["English", "Hindi"],
    stream: "Humanities",
    curriculumYear: SYLLABUS_VERSION_2027,
    officialSyllabusUrl:
      "https://cbseacademic.nic.in/web_material/CurriculumMain27/SrSec/Psychology_SrSec_2026-27.pdf",
    examPatternSummary: {
      totalMarks: 100,
      theoryMarks: 70,
      internalOrPracticalMarks: 30,
      durationMinutes: 180,
      sectionsSummary: "Sec A: 14 MCQ (1m) | Sec B: 5 VSA (2m) | Sec C: 4 SA (3m) | Sec D: 4 LA (4m) | Sec E: 2 LA (6m) | Sec F: Case-Based",
    },
    chapters: [
      {
        id: "c12-psy-1",
        number: 1,
        unitName: "Psychology Core Units",
        nameEn: "Variations in Psychological Attributes, Self & Personality, Stress, Disorders & Therapeutic Approaches",
        nameHi: "मनोवैज्ञानिक गुणों में विभिन्नताएँ, आत्म एवं व्यक्तित्व, तनाव तथा मनोचिकित्सा",
        syllabusStatus: "active",
        marksWeightageHint: 70,
        topics: [
          {
            id: "c12-psy-t1",
            nameEn: "Gardner Multiple Intelligences, Big Five, Freud Defence Mechanisms, GAS Stress Model, CBT & Anxiety/Mood Disorders",
            keywords: ["gardner", "triarchic", "big five", "freud", "ego", "stress", "cbt", "schizophrenia", "ocd"],
            status: "active",
          },
        ],
      },
    ],
  },
  {
    id: "c12-english-core",
    classLevel: "Class 12",
    name: "English Core",
    code: "301",
    supportedMediums: ["English"],
    stream: "Core",
    curriculumYear: SYLLABUS_VERSION_2027,
    officialSyllabusUrl:
      "https://cbseacademic.nic.in/web_material/CurriculumMain27/SrSec/English_core_SrSec_2026-27.pdf",
    examPatternSummary: {
      totalMarks: 100,
      theoryMarks: 80,
      internalOrPracticalMarks: 20,
      durationMinutes: 180,
      sectionsSummary: "Sec A: Reading (22m) | Sec B: Creative Writing (18m) | Sec C: Flamingo & Vistas (40m)",
    },
    chapters: [
      {
        id: "c12-engc-rw",
        number: 1,
        unitName: "Reading & Creative Writing",
        nameEn: "Unseen Passages, Notice, Invitation/Reply, Job Application, Letter to Editor, Article & Report",
        syllabusStatus: "active",
        marksWeightageHint: 40,
        topics: [
          {
            id: "c12-engc-rw-t1",
            nameEn: "Notice Format, Formal Invitations, Job Bio-Data, Editorial Letter & Report Writing",
            keywords: ["notice", "invitation", "job application", "biodata", "article", "report writing"],
            status: "active",
          },
        ],
      },
      {
        id: "c12-engc-lit",
        number: 2,
        unitName: "Literature (Flamingo & Vistas)",
        nameEn: "The Last Lesson, Lost Spring, Deep Water, The Rattrap, Indigo, My Mother at Sixty-Six, The Enemy",
        syllabusStatus: "active",
        marksWeightageHint: 40,
        topics: [
          {
            id: "c12-engc-lit-t1",
            nameEn: "Flamingo Prose/Poetry & Vistas Character/Theme Extracts",
            keywords: ["franz", "m hamel", "saheb", "douglas", "peddler", "rattrap", "indigo", "sadao", "third level", "aunt jennifer"],
            status: "active",
          },
        ],
      },
    ],
  },
  {
    id: "c12-english-elective",
    classLevel: "Class 12",
    name: "English Elective",
    code: "001",
    supportedMediums: ["English"],
    stream: "Core",
    curriculumYear: SYLLABUS_VERSION_2027,
    officialSyllabusUrl:
      "https://cbseacademic.nic.in/web_material/CurriculumMain27/SrSec/English_Elective_SrSec_2026-27.pdf",
    examPatternSummary: {
      totalMarks: 100,
      theoryMarks: 80,
      internalOrPracticalMarks: 20,
      durationMinutes: 180,
      sectionsSummary: "Reading, Applied Grammar, Creative Writing & Kaleidoscope / Fiction",
    },
    chapters: [
      {
        id: "c12-enge-1",
        number: 1,
        unitName: "Kaleidoscope & Applied Grammar",
        nameEn: "Short Stories, Poetry, Non-Fiction, Drama & Seminar/Speech Writing",
        syllabusStatus: "active",
        marksWeightageHint: 80,
        topics: [
          {
            id: "c12-enge-t1",
            nameEn: "I Sell My Dreams, Eveline, Kubla Khan, Chandalika & Speech/Article",
            keywords: ["eveline", "kubla khan", "chandalika", "kaleidoscope", "transformation of sentences"],
            status: "active",
          },
        ],
      },
    ],
  },
  {
    id: "c12-hindi-core",
    classLevel: "Class 12",
    name: "Hindi Core",
    nameHi: "हिंदी आधार",
    code: "302",
    supportedMediums: ["Hindi"],
    stream: "Core",
    curriculumYear: SYLLABUS_VERSION_2027,
    officialSyllabusUrl:
      "https://cbseacademic.nic.in/web_material/CurriculumMain27/SrSec/Hindi_Core_SrSec_2026-27.pdf",
    examPatternSummary: {
      totalMarks: 100,
      theoryMarks: 80,
      internalOrPracticalMarks: 20,
      durationMinutes: 180,
      sectionsSummary: "खंड अ: अपठित बोध (18) | खंड ब: अभिव्यक्ति और माध्यम (22) | खंड स: आरोह व वितान (40)",
    },
    chapters: [
      {
        id: "c12-hinc-1",
        number: 1,
        unitName: "अभिव्यक्ति और माध्यम + आरोह/वितान",
        nameEn: "जनसंचार, रचनात्मक लेखन, आत्मपरिचय, भक्तिन, बाज़ार दर्शन एवं सिल्वर वैडिंग",
        nameHi: "जनसंचार, आरोह भाग-2 और वितान भाग-2",
        syllabusStatus: "active",
        marksWeightageHint: 80,
        topics: [
          {
            id: "c12-hinc-t1",
            nameEn: "उल्टा पिरामिड शैली, फीचर, आलेख, भक्तिन, पतंग, काले मेघा पानी दे",
            nameHi: "आरोह, वितान और अभिव्यक्ति-माध्यम",
            keywords: ["भक्तिन", "बाज़ार दर्शन", "सिल्वर वैडिंग", "उल्टा पिरामिड", "फीचर", "आत्मपरिचय", "जूझ"],
            status: "active",
          },
        ],
      },
    ],
  },
  {
    id: "c12-hindi-elective",
    classLevel: "Class 12",
    name: "Hindi Elective",
    nameHi: "हिंदी ऐच्छिक",
    code: "002",
    supportedMediums: ["Hindi"],
    stream: "Core",
    curriculumYear: SYLLABUS_VERSION_2027,
    officialSyllabusUrl:
      "https://cbseacademic.nic.in/web_material/CurriculumMain27/SrSec/Hindi_Elective_SrSec_2026-27.pdf",
    examPatternSummary: {
      totalMarks: 100,
      theoryMarks: 80,
      internalOrPracticalMarks: 20,
      durationMinutes: 180,
      sectionsSummary: "अपठित बोध + अभिव्यक्ति और माध्यम + अंतरा भाग-2 व अंतराल भाग-2",
    },
    chapters: [
      {
        id: "c12-hine-1",
        number: 1,
        unitName: "अंतरा भाग-2 एवं अंतराल भाग-2",
        nameEn: "देवसेना का गीत, सरोज स्मृति, प्रेमघन की छाया स्मृति, सूरदास की झोंपड़ी",
        nameHi: "अंतरा एवं अंतराल पाठ",
        syllabusStatus: "active",
        marksWeightageHint: 80,
        topics: [
          {
            id: "c12-hine-t1",
            nameEn: "काव्य-सौंदर्य, सप्रसंग व्याख्या एवं रचनात्मक लेखन",
            nameHi: "अंतरा व अंतराल प्रश्नोत्तर",
            keywords: ["देवसेना", "सरोज स्मृति", "सूरदास की झोंपड़ी", "बिस्कोहर की माटी"],
            status: "active",
          },
        ],
      },
    ],
  },
  {
    id: "c12-cs",
    classLevel: "Class 12",
    name: "Computer Science",
    code: "083",
    supportedMediums: ["English"],
    stream: "Science",
    curriculumYear: SYLLABUS_VERSION_2027,
    officialSyllabusUrl:
      "https://cbseacademic.nic.in/web_material/CurriculumMain27/SrSec/Computer_Science_SrSec_2026-27.pdf",
    examPatternSummary: {
      totalMarks: 100,
      theoryMarks: 70,
      internalOrPracticalMarks: 30,
      durationMinutes: 180,
      sectionsSummary: "Unit I: Python & Stacks (40m) | Unit II: Computer Networks (10m) | Unit III: Database & SQL (20m)",
    },
    chapters: [
      {
        id: "c12-cs-1",
        number: 1,
        unitName: "Unit I: Computational Thinking & Programming – 2",
        nameEn: "Python Functions, Exception Handling, Text/Binary/CSV File Handling & Stacks",
        syllabusStatus: "active",
        marksWeightageHint: 40,
        topics: [
          {
            id: "c12-cs-t1",
            nameEn: "pickle.load/dump, csv.reader/writer, Stack Push/Pop & Output Tracing",
            keywords: ["python", "pickle", "binary file", "csv", "stack", "push", "pop", "exception", "seek", "tell"],
            status: "active",
          },
        ],
      },
      {
        id: "c12-cs-2",
        number: 2,
        unitName: "Unit II & III: Networks & SQL",
        nameEn: "Computer Networks, Relational Database & Python-MySQL Connectivity",
        syllabusStatus: "active",
        marksWeightageHint: 30,
        topics: [
          {
            id: "c12-cs-t2",
            nameEn: "Topologies, Protocols (HTTP/FTP/SMTP), SQL GROUP BY/HAVING/JOIN & mysql.connector",
            keywords: ["sql", "group by", "having", "join", "primary key", "topology", "router", "switch", "protocol", "cursor"],
            status: "active",
          },
        ],
      },
    ],
  },
  {
    id: "c12-ip",
    classLevel: "Class 12",
    name: "Informatics Practices",
    code: "065",
    supportedMediums: ["English"],
    stream: "Commerce",
    curriculumYear: SYLLABUS_VERSION_2027,
    officialSyllabusUrl:
      "https://cbseacademic.nic.in/web_material/CurriculumMain27/SrSec/Informatics_Practices_SrSec_2026-27.pdf",
    examPatternSummary: {
      totalMarks: 100,
      theoryMarks: 70,
      internalOrPracticalMarks: 30,
      durationMinutes: 180,
      sectionsSummary: "Unit I: Pandas & Matplotlib (25m) | Unit II: SQL (25m) | Unit III: Networks (10m) | Unit IV: Societal Impacts (10m)",
    },
    chapters: [
      {
        id: "c12-ip-1",
        number: 1,
        unitName: "Data Handling, SQL & Societal Impacts",
        nameEn: "Pandas Series/DataFrame, Matplotlib Plots, MySQL Functions & Cyber Ethics",
        syllabusStatus: "active",
        marksWeightageHint: 70,
        topics: [
          {
            id: "c12-ip-t1",
            nameEn: "DataFrame loc/iloc, CSV Import, GroupBy, SQL String/Date Functions & IPR/E-Waste",
            keywords: ["dataframe", "pandas", "series", "matplotlib", "loc", "iloc", "sql", "e-waste", "phishing", "ipr"],
            status: "active",
          },
        ],
      },
    ],
  },
];

export const EXAM_SUBJECT_CATALOG: ExamSubjectCatalogItem[] = [
  ...class10Catalog,
  ...class12Catalog,
];

export function getSubjectsForExamClass(classLevel: ExamClassLevel): ExamSubjectCatalogItem[] {
  return EXAM_SUBJECT_CATALOG.filter((s) => s.classLevel === classLevel);
}

export function getExamSubjectById(subjectId: string): ExamSubjectCatalogItem | undefined {
  return EXAM_SUBJECT_CATALOG.find((s) => s.id === subjectId);
}

export function getActive2027Chapters(subjectId: string): ExamChapterDefinition[] {
  const subject = getExamSubjectById(subjectId);
  if (!subject) return [];
  return subject.chapters.filter((ch) => ch.syllabusStatus !== "removed_from_2026_27");
}

export function searchChaptersAndTopics(params: {
  classLevel: ExamClassLevel;
  subjectId?: string;
  query: string;
}): Array<{
  subject: ExamSubjectCatalogItem;
  chapter: ExamChapterDefinition;
  matchedTopic?: string;
}> {
  const q = params.query.trim().toLowerCase();
  const subjects = params.subjectId
    ? EXAM_SUBJECT_CATALOG.filter(
        (s) => s.classLevel === params.classLevel && s.id === params.subjectId
      )
    : getSubjectsForExamClass(params.classLevel);

  const out: Array<{
    subject: ExamSubjectCatalogItem;
    chapter: ExamChapterDefinition;
    matchedTopic?: string;
  }> = [];

  for (const subject of subjects) {
    for (const ch of subject.chapters) {
      if (!q) {
        out.push({ subject, chapter: ch });
        continue;
      }
      const inName =
        ch.nameEn.toLowerCase().includes(q) ||
        (ch.nameHi && ch.nameHi.toLowerCase().includes(q)) ||
        ch.unitName.toLowerCase().includes(q);
      const matchedTopicObj = ch.topics.find(
        (t) =>
          t.nameEn.toLowerCase().includes(q) ||
          (t.nameHi && t.nameHi.toLowerCase().includes(q)) ||
          t.keywords.some((kw) => kw.toLowerCase().includes(q) || q.includes(kw.toLowerCase()))
      );
      if (inName || matchedTopicObj) {
        out.push({
          subject,
          chapter: ch,
          matchedTopic: matchedTopicObj?.nameEn,
        });
      }
    }
  }
  return out;
}
