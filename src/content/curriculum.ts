import type { LanguageCode } from "@/config/brand";
import type { ClassOption, SubjectId } from "@/types/student";

export interface CurriculumExample {
  title: string;
  problem: string;
  steps: string[];
  answer: string;
}

export interface CurriculumPracticeItem {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface ChapterData {
  id: string;
  number: number;
  title: Record<LanguageCode, string>;
  introduction: Record<LanguageCode, string>;
  estimatedMinutes: number;
  objectives: string[];
  keyConcepts: { term: string; summary: string }[];
  detailedLesson: string[];
  examples: CurriculumExample[];
  practiceQuestions: CurriculumPracticeItem[];
  revisionNotes: string[];
}

export interface SubjectData {
  id: SubjectId;
  classLevel: ClassOption;
  title: Record<LanguageCode, string>;
  description: Record<LanguageCode, string>;
  academicYear: string;
  recommendedChapterId: string;
  chapters: ChapterData[];
}

export const CURRICULUM_VERSION = {
  academicYear: "2026-27",
  boardLabel: "CBSE Aligned Study Guide (Independent)",
};

export const curriculumCatalog: SubjectData[] = [
  // ================= CLASS 10 MATHEMATICS (PRIORITY) =================
  {
    id: "math",
    classLevel: "Class 10",
    academicYear: CURRICULUM_VERSION.academicYear,
    recommendedChapterId: "c10-math-ch1",
    title: {
      en: "Mathematics",
      hi: "गणित",
      hinglish: "Mathematics",
    },
    description: {
      en: "Number systems, polynomials, linear & quadratic equations, triangles, trigonometry, and coordinate geometry.",
      hi: "वास्तविक संख्याएँ, बहुपद, द्विघात समीकरण, त्रिभुज, त्रिकोणमिति और निर्देशांक ज्यामिति।",
      hinglish: "Real numbers, polynomials, quadratic equations, triangles, trigonometry aur geometry.",
    },
    chapters: [
      {
        id: "c10-math-ch1",
        number: 1,
        estimatedMinutes: 35,
        title: {
          en: "Real Numbers",
          hi: "वास्तविक संख्याएँ",
          hinglish: "Real Numbers",
        },
        introduction: {
          en: "Explore the Fundamental Theorem of Arithmetic, prime factorization, HCF/LCM relationships, and proving irrationality.",
          hi: "अंकगणित की आधारभूत प्रमेय, अभाज्य गुणनखंडन, HCF-LCM संबंध और अपरिमेय संख्याओं की सिद्धि समझें।",
          hinglish: "Fundamental Theorem of Arithmetic, prime factorization, HCF-LCM aur irrational numbers samjhein.",
        },
        objectives: [
          "Express any composite number uniquely as a product of primes.",
          "Compute HCF and LCM using prime factorization and verify HCF × LCM = a × b for two positive integers.",
          "Prove that numbers like √2, √3, or 5 - √3 are irrational by contradiction.",
        ],
        keyConcepts: [
          {
            term: "Fundamental Theorem of Arithmetic",
            summary: "Every composite number can be factorized as a product of primes in a unique way (apart from order).",
          },
          {
            term: "HCF & LCM Identity (2 numbers)",
            summary: "For positive integers a and b, HCF(a, b) × LCM(a, b) = a × b.",
          },
          {
            term: "Proof by Contradiction",
            summary: "Assume √p is rational (a/b in lowest terms), show both a and b share factor p, contradicting coprime assumption.",
          },
        ],
        detailedLesson: [
          "1. Prime Factorization: Break a composite number down into prime building blocks (e.g., 140 = 2² × 5 × 7). Notice the Fundamental Theorem guarantees this combination is unique.",
          "2. Finding HCF & LCM: For HCF, take the smallest power of each common prime factor. For LCM, take the greatest power of every prime factor involved in the numbers.",
          "3. Revisiting Irrational Numbers: If a prime p divides a², then p must also divide a. This key lemma lets us prove √2 or √3 cannot be written as p/q with coprime integers.",
        ],
        examples: [
          {
            title: "Find HCF and LCM of 26 and 91, and verify product rule",
            problem: "Given a = 26 and b = 91, compute HCF and LCM using prime factorization.",
            steps: [
              "Factorize 26 = 2¹ × 13¹ and 91 = 7¹ × 13¹.",
              "Common prime with smallest power: 13¹, so HCF(26, 91) = 13.",
              "Greatest powers of all primes: 2¹ × 7¹ × 13¹ = 182, so LCM(26, 91) = 182.",
              "Verify: HCF × LCM = 13 × 182 = 2366, and 26 × 91 = 2366.",
            ],
            answer: "HCF = 13, LCM = 182 (Verified: 13 × 182 = 26 × 91 = 2366)",
          },
        ],
        practiceQuestions: [
          {
            id: "c10-m1-q1",
            question: "If HCF(306, 657) = 9, what is LCM(306, 657)?",
            options: ["22338", "22388", "23238", "19800"],
            correctIndex: 0,
            explanation: "LCM = (306 × 657) / 9 = 34 × 657 = 22338.",
          },
          {
            id: "c10-m1-q2",
            question: "Which prime factors must appear for 6ⁿ (n ∈ ℕ) to end with the digit 0?",
            options: ["2 and 3", "2 and 5", "3 and 5", "5 and 7"],
            correctIndex: 1,
            explanation: "A number ends in 0 only if it is divisible by 10 = 2 × 5. Since 6ⁿ = (2 × 3)ⁿ has no factor of 5, it never ends in 0.",
          },
        ],
        revisionNotes: [
          "HCF × LCM = a × b holds strictly for two numbers—not three!",
          "Always state 'let p and q be coprime integers (q ≠ 0)' at the start of irrationality proofs.",
        ],
      },
      {
        id: "c10-math-ch2",
        number: 2,
        estimatedMinutes: 30,
        title: {
          en: "Polynomials",
          hi: "बहुपद",
          hinglish: "Polynomials",
        },
        introduction: {
          en: "Understand geometrical meaning of zeroes of a polynomial and the relationship between zeroes and coefficients.",
          hi: "बहुपद के शून्यकों का ज्यामितीय अर्थ और शून्यकों व गुणांकों के बीच संबंध सीखें।",
          hinglish: "Polynomials ke zeroes ka geometrical meaning aur coefficients se relation samjhein.",
        },
        objectives: [
          "Read the number of real zeroes from a graph y = p(x) by counting x-axis intersections.",
          "Relate sum (α + β = -b/a) and product (αβ = c/a) of zeroes for ax² + bx + c.",
        ],
        keyConcepts: [
          {
            term: "Sum of Zeroes",
            summary: "For ax² + bx + c (a ≠ 0), α + β = -b / a.",
          },
          {
            term: "Product of Zeroes",
            summary: "For ax² + bx + c (a ≠ 0), α × β = c / a.",
          },
        ],
        detailedLesson: [
          "1. Graphical Zeroes: Wherever the curve y = p(x) crosses or touches the x-axis, y becomes 0—those x-coordinates are the zeroes.",
          "2. Forming a Quadratic Polynomial: Given sum S and product P of zeroes, any quadratic polynomial has the form k[x² - Sx + P].",
        ],
        examples: [
          {
            title: "Form a quadratic polynomial from sum and product of zeroes",
            problem: "Find a quadratic polynomial whose zeroes have sum -3 and product 2.",
            steps: [
              "Using x² - (sum)x + product:",
              "Substitute sum = -3 and product = 2: x² - (-3)x + 2 = x² + 3x + 2.",
            ],
            answer: "x² + 3x + 2",
          },
        ],
        practiceQuestions: [
          {
            id: "c10-m2-q1",
            question: "What is the sum of zeroes of 3x² - 7x + 2?",
            options: ["-7/3", "7/3", "2/3", "-2/3"],
            correctIndex: 1,
            explanation: "Sum = -b/a = -(-7)/3 = 7/3.",
          },
        ],
        revisionNotes: [
          "Watch the minus sign in α + β = -b/a when b is already negative!",
        ],
      },
      {
        id: "c10-math-ch4",
        number: 4,
        estimatedMinutes: 40,
        title: {
          en: "Quadratic Equations",
          hi: "द्विघात समीकरण",
          hinglish: "Quadratic Equations",
        },
        introduction: {
          en: "Master standard form ax² + bx + c = 0, factorization, the quadratic formula, and nature of roots via the discriminant.",
          hi: "मानक रूप ax² + bx + c = 0, गुणनखंड विधि, द्विघाती सूत्र और विविक्तकर द्वारा मूलों की प्रकृति समझें।",
          hinglish: "Standard form, factorization, quadratic formula aur discriminant D se nature of roots seekhein.",
        },
        objectives: [
          "Solve quadratic equations by splitting the middle term and by the quadratic formula.",
          "Classify roots using D = b² - 4ac (two distinct real, two equal real, or no real roots).",
        ],
        keyConcepts: [
          {
            term: "Quadratic Formula",
            summary: "x = (-b ± √(b² - 4ac)) / (2a), valid whenever D ≥ 0.",
          },
          {
            term: "Discriminant D = b² - 4ac",
            summary: "D > 0: 2 distinct real roots; D = 0: 2 equal real roots; D < 0: no real roots.",
          },
        ],
        detailedLesson: [
          "1. Splitting the Middle Term: For ax² + bx + c = 0, find two numbers whose sum is b and product is a × c.",
          "2. Checking Nature of Roots First: Computing D = b² - 4ac tells you immediately whether real solutions exist before doing extra algebra.",
        ],
        examples: [
          {
            title: "Solve 2x² - 5x + 3 = 0",
            problem: "Find the roots using factorization.",
            steps: [
              "Product a × c = 2 × 3 = 6; sum = -5. Choose -2 and -3.",
              "Rewrite: 2x² - 2x - 3x + 3 = 0 → 2x(x - 1) - 3(x - 1) = 0.",
              "(2x - 3)(x - 1) = 0 → x = 3/2 or x = 1.",
            ],
            answer: "x = 3/2 and x = 1",
          },
        ],
        practiceQuestions: [
          {
            id: "c10-m4-q1",
            question: "If kx(x - 2) + 6 = 0 has two equal real roots, find k (k ≠ 0).",
            options: ["3", "6", "2", "4"],
            correctIndex: 1,
            explanation: "Expand to kx² - 2kx + 6 = 0. For equal roots, D = (-2k)² - 4(k)(6) = 4k² - 24k = 0 → 4k(k - 6) = 0. Since k ≠ 0, k = 6.",
          },
        ],
        revisionNotes: [
          "In word problems (speed, age, area), always check if a negative root must be rejected physically.",
        ],
      },
      {
        id: "c10-math-ch8",
        number: 8,
        estimatedMinutes: 40,
        title: {
          en: "Introduction to Trigonometry",
          hi: "त्रिकोणमिति का परिचय",
          hinglish: "Introduction to Trigonometry",
        },
        introduction: {
          en: "Learn the six trigonometric ratios in a right triangle, standard angles (0°–90°), and core identities.",
          hi: "समकोण त्रिभुज में त्रिकोणमितीय अनुपात, मानक कोण (0°–90°) और प्रमुख सर्वसमिकाएँ सीखें।",
          hinglish: "Right triangle ke trigonometric ratios, standard angle values aur identities samjhein.",
        },
        objectives: [
          "Identify opposite, adjacent, and hypotenuse relative to a given acute angle.",
          "Apply sin²θ + cos²θ = 1, 1 + tan²θ = sec²θ, and 1 + cot²θ = cosec²θ.",
        ],
        keyConcepts: [
          {
            term: "SOH-CAH-TOA",
            summary: "sin θ = Opposite/Hypotenuse, cos θ = Adjacent/Hypotenuse, tan θ = Opposite/Adjacent.",
          },
          {
            term: "Pythagorean Identity",
            summary: "sin²A + cos²A = 1 for all angles A.",
          },
        ],
        detailedLesson: [
          "1. Reference Angle Matters: The side opposite angle A becomes the adjacent side when you switch to angle C—always mark your reference angle first.",
          "2. Standard Angle Table: Memorize sin θ for 0°, 30°, 45°, 60°, 90° (0, 1/2, 1/√2, √3/2, 1); cos θ is the reverse order!",
        ],
        examples: [
          {
            title: "Evaluate 2 tan²45° + cos²30° - sin²60°",
            problem: "Substitute standard trigonometric values.",
            steps: [
              "tan 45° = 1, cos 30° = √3/2, sin 60° = √3/2.",
              "2(1)² + (√3/2)² - (√3/2)² = 2 + 3/4 - 3/4 = 2.",
            ],
            answer: "2",
          },
        ],
        practiceQuestions: [
          {
            id: "c10-m8-q1",
            question: "What is the value of 9 sec²A - 9 tan²A?",
            options: ["1", "9", "8", "0"],
            correctIndex: 1,
            explanation: "9(sec²A - tan²A) = 9(1) = 9.",
          },
        ],
        revisionNotes: [
          "Convert sec, cosec, tan, cot into sin and cos whenever an identity proof gets stuck.",
        ],
      },
    ],
  },

  // ================= CLASS 10 SCIENCE (PRIORITY) =================
  {
    id: "science",
    classLevel: "Class 10",
    academicYear: CURRICULUM_VERSION.academicYear,
    recommendedChapterId: "c10-sci-ch1",
    title: {
      en: "Science",
      hi: "विज्ञान",
      hinglish: "Science",
    },
    description: {
      en: "Chemical reactions, acids & bases, metals, life processes, electricity, magnetic effects, and light.",
      hi: "रासायनिक अभिक्रियाएँ, अम्ल-क्षार, धातु, जैव प्रक्रम, विद्युत, चुंबकीय प्रभाव और प्रकाश।",
      hinglish: "Chemical reactions, acids & bases, life processes, electricity aur light.",
    },
    chapters: [
      {
        id: "c10-sci-ch1",
        number: 1,
        estimatedMinutes: 35,
        title: {
          en: "Chemical Reactions and Equations",
          hi: "रासायनिक अभिक्रियाएँ एवं समीकरण",
          hinglish: "Chemical Reactions and Equations",
        },
        introduction: {
          en: "Learn how to write and balance chemical equations, and classify combination, decomposition, displacement, and redox reactions.",
          hi: "रासायनिक समीकरणों को संतुलित करना और संयोजन, वियोजन, विस्थापन तथा रेडॉक्स अभिक्रियाएँ समझें।",
          hinglish: "Chemical equations balance karna aur reaction types (redox, displacement, etc.) samjhein.",
        },
        objectives: [
          "Balance chemical equations by conserving atoms of each element on both sides.",
          "Never alter chemical subscripts (formulas) when balancing—adjust only coefficients.",
          "Identify oxidation (gain of O / loss of H) and reduction in redox reactions.",
        ],
        keyConcepts: [
          {
            term: "Law of Conservation of Mass",
            summary: "Total mass of reactants equals total mass of products—number of atoms of each element stays equal.",
          },
          {
            term: "Valency & Formula Writing",
            summary: "Criss-cross valencies (e.g., Mg²⁺ and Cl⁻ → MgCl₂) before balancing the equation.",
          },
          {
            term: "Redox Reaction",
            summary: "Oxidation and reduction happen simultaneously (e.g., CuO + H₂ → Cu + H₂O).",
          },
        ],
        detailedLesson: [
          "1. Why Coefficients Only: In Mg + O₂ → MgO, Magnesium Oxide has formula MgO (Mg is +2, O is -2). Changing MgO to MgO₂ would create a non-existent formula. Instead, write 2Mg + O₂ → 2MgO.",
          "2. Four Main Reaction Types: Combination (A + B → AB), Decomposition (AB → A + B via heat/light/electricity), Displacement (more reactive metal displaces less reactive one), and Double Displacement (ion exchange).",
        ],
        examples: [
          {
            title: "Balance Fe + H₂O → Fe₃O₄ + H₂",
            problem: "Balance iron, oxygen, and hydrogen atoms step by step.",
            steps: [
              "Oxygen atoms: 4 on RHS (Fe₃O₄), 1 on LHS (H₂O) → put 4 before H₂O.",
              "Hydrogen atoms: now 8 on LHS (4H₂O) → put 4 before H₂ on RHS.",
              "Iron atoms: 3 on RHS (Fe₃O₄) → put 3 before Fe on LHS.",
              "Final balanced equation: 3Fe + 4H₂O → Fe₃O₄ + 4H₂.",
            ],
            answer: "3Fe + 4H₂O → Fe₃O₄ + 4H₂",
          },
        ],
        practiceQuestions: [
          {
            id: "c10-s1-q1",
            question: "In CuO + H₂ → Cu + H₂O, which substance is getting oxidized?",
            options: ["CuO", "H₂", "Cu", "H₂O"],
            correctIndex: 1,
            explanation: "H₂ gains oxygen to become H₂O, so H₂ is oxidized (while CuO is reduced to Cu).",
          },
        ],
        revisionNotes: [
          "Write state symbols (s), (l), (g), (aq) where required in board answers.",
          "Silver chloride (AgCl) turns grey in sunlight via photolytic decomposition.",
        ],
      },
      {
        id: "c10-sci-ch6",
        number: 5,
        estimatedMinutes: 35,
        title: {
          en: "Life Processes",
          hi: "जैव प्रक्रम",
          hinglish: "Life Processes",
        },
        introduction: {
          en: "Explore nutrition, respiration, human circulatory transport, and excretion in plants and humans.",
          hi: "पोषण, श्वसन, मानव परिसंचरण तंत्र और उत्सर्जन की प्रक्रियाओं को समझें।",
          hinglish: "Nutrition, respiration, blood circulation aur excretion ko step-by-step samjhein.",
        },
        objectives: [
          "Compare autotrophic photosynthesis with heterotrophic human digestion.",
          "Distinguish aerobic vs anaerobic respiration pathways of pyruvate.",
          "Trace double circulation through the four-chambered human heart.",
        ],
        keyConcepts: [
          {
            term: "Aerobic vs Anaerobic",
            summary: "Aerobic (mitochondria, with O₂) yields CO₂, H₂O, and high ATP; anaerobic in muscle yields lactic acid.",
          },
          {
            term: "Double Circulation",
            summary: "Blood passes through the heart twice per complete body cycle, keeping oxygenated & deoxygenated blood separate.",
          },
        ],
        detailedLesson: [
          "1. Photosynthesis Steps: Absorption of light by chlorophyll → conversion to chemical energy & splitting of water → reduction of CO₂ to carbohydrates.",
          "2. Nephron Filtration: Urine formation involves glomerular filtration, selective reabsorption of glucose/amino acids/water, and tubular secretion.",
        ],
        examples: [
          {
            title: "Why do ventricles have thicker muscular walls than atria?",
            problem: "Explain the structural adaptation in the human heart.",
            steps: [
              "Atria only push blood into the adjacent ventricles just below them.",
              "Ventricles must pump blood under high pressure to the lungs (right ventricle) and the entire body (left ventricle).",
            ],
            answer: "Thicker walls withstand and generate higher pumping pressure.",
          },
        ],
        practiceQuestions: [
          {
            id: "c10-s5-q1",
            question: "Which enzyme in human saliva starts breaking down starch into simple sugars?",
            options: ["Pepsin", "Trypsin", "Salivary amylase", "Lipase"],
            correctIndex: 2,
            explanation: "Salivary amylase begins carbohydrate (starch) digestion in the mouth.",
          },
        ],
        revisionNotes: [
          "Xylem transports water & minerals upward; phloem translocates food in both directions using ATP.",
        ],
      },
      {
        id: "c10-sci-ch11",
        number: 11,
        estimatedMinutes: 40,
        title: {
          en: "Electricity",
          hi: "विद्युत",
          hinglish: "Electricity",
        },
        introduction: {
          en: "Understand electric current, potential difference, Ohm's Law, series vs parallel resistors, and Joule's heating.",
          hi: "विद्युत धारा, विभवांतर, ओम का नियम, श्रेणी व समानांतर संयोजन और जूल तापन नियम सीखें।",
          hinglish: "Electric current, Ohm's Law, series-parallel circuits aur electrical power samjhein.",
        },
        objectives: [
          "Apply I = Q / t and V = W / Q with correct SI units (Ampere, Volt).",
          "Calculate equivalent resistance in series (Rs = R₁ + R₂) and parallel (1/Rp = 1/R₁ + 1/R₂).",
          "Compute electrical power (P = VI = I²R = V²/R) and energy in kWh.",
        ],
        keyConcepts: [
          {
            term: "Ohm's Law",
            summary: "At constant temperature, V = I × R (potential difference is proportional to current).",
          },
          {
            term: "Joule's Law of Heating",
            summary: "Heat produced H = I²Rt.",
          },
        ],
        detailedLesson: [
          "1. Series vs Parallel: In series, current I is the same through every resistor while voltage divides. In parallel, voltage V is the same across every branch while current divides.",
          "2. Household Wiring: Appliances are wired in parallel so each receives full 220V and works independently.",
        ],
        examples: [
          {
            title: "Two resistors 4 Ω and 6 Ω in parallel across 12 V",
            problem: "Find total resistance and total current drawn.",
            steps: [
              "1/Rp = 1/4 + 1/6 = (3 + 2)/12 = 5/12 → Rp = 12/5 = 2.4 Ω.",
              "Total current I = V / Rp = 12 / 2.4 = 5 A.",
            ],
            answer: "Rp = 2.4 Ω, Total Current = 5 A",
          },
        ],
        practiceQuestions: [
          {
            id: "c10-s11-q1",
            question: "What is 1 kilowatt-hour (1 kWh) equal to in Joules?",
            options: ["3.6 × 10⁵ J", "3.6 × 10⁶ J", "3.6 × 10³ J", "1000 J"],
            correctIndex: 1,
            explanation: "1 kWh = 1000 W × 3600 s = 3,600,000 J = 3.6 × 10⁶ J.",
          },
        ],
        revisionNotes: [
          "Ammeter is always connected in series (low resistance); voltmeter in parallel (high resistance).",
        ],
      },
    ],
  },

  // ================= CLASS 10 SOCIAL SCIENCE, ENGLISH, HINDI =================
  {
    id: "social-science",
    classLevel: "Class 10",
    academicYear: CURRICULUM_VERSION.academicYear,
    recommendedChapterId: "c10-sst-ch1",
    title: {
      en: "Social Science",
      hi: "सामाजिक विज्ञान",
      hinglish: "Social Science",
    },
    description: {
      en: "History, Geography, Political Science, and Economics structured for clear answer-writing.",
      hi: "इतिहास, भूगोल, राजनीति विज्ञान और अर्थशास्त्र के मुख्य बिंदु और उत्तर-लेखन।",
      hinglish: "History, Geography, Civics aur Economics ke key points aur answer writing.",
    },
    chapters: [
      {
        id: "c10-sst-ch1",
        number: 1,
        estimatedMinutes: 30,
        title: {
          en: "Power-sharing (Democratic Politics)",
          hi: "सत्ता की साझेदारी (लोकतांत्रिक राजनीति)",
          hinglish: "Power-sharing",
        },
        introduction: {
          en: "Compare Belgium's accommodation model with Sri Lanka's majoritarianism to understand why power-sharing strengthens democracy.",
          hi: "बेल्जियम और श्रीलंका के उदाहरणों से समझें कि सत्ता की साझेदारी लोकतंत्र को क्यों मजबूत बनाती है।",
          hinglish: "Belgium aur Sri Lanka ke case studies se power-sharing ki importance samjhein.",
        },
        objectives: [
          "Explain prudential and moral reasons for power-sharing.",
          "Identify horizontal vs vertical forms of power-sharing.",
        ],
        keyConcepts: [
          {
            term: "Horizontal Distribution",
            summary: "Power shared among legislature, executive, and judiciary (checks & balances).",
          },
          {
            term: "Vertical (Federal) Division",
            summary: "Power shared across central, state, and local governments.",
          },
        ],
        detailedLesson: [
          "1. Belgium's Lesson: Equal representation of Dutch and French speakers plus community government prevented conflict.",
          "2. Sri Lanka's Lesson: Majoritarian policies alienated Tamil citizens and caused civil strife.",
        ],
        examples: [
          {
            title: "Give one prudential and one moral reason for power-sharing",
            problem: "Write a concise 2-point board-style answer.",
            steps: [
              "Prudential reason: Reduces social conflict and ensures political stability.",
              "Moral reason: Power-sharing is the very spirit of democracy because citizens have a right to be consulted.",
            ],
            answer: "Covers both stability (prudential) and democratic legitimacy (moral).",
          },
        ],
        practiceQuestions: [
          {
            id: "c10-sst1-q1",
            question: "Sharing power among Legislature, Executive, and Judiciary is called:",
            options: [
              "Vertical division",
              "Horizontal distribution",
              "Coalition sharing",
              "Unitary rule",
            ],
            correctIndex: 1,
            explanation: "Organs at the same level checking one another form horizontal power-sharing.",
          },
        ],
        revisionNotes: [
          "Use Belgium vs Sri Lanka contrast whenever explaining why majoritarianism fails.",
        ],
      },
    ],
  },
  {
    id: "english",
    classLevel: "Class 10",
    academicYear: CURRICULUM_VERSION.academicYear,
    recommendedChapterId: "c10-eng-ch1",
    title: {
      en: "English",
      hi: "अंग्रेज़ी",
      hinglish: "English",
    },
    description: {
      en: "Reading comprehension, grammar accuracy, formal letters, and literature themes.",
      hi: "रीडिंग कॉम्प्रिहेंशन, व्याकरण, औपचारिक पत्र और साहित्य के मुख्य विषय।",
      hinglish: "Reading, grammar accuracy, formal letters aur literature themes.",
    },
    chapters: [
      {
        id: "c10-eng-ch1",
        number: 1,
        estimatedMinutes: 25,
        title: {
          en: "Formal Letter Writing & Tenses Foundation",
          hi: "औपचारिक पत्र और काल (Tenses)",
          hinglish: "Formal Letter Writing & Tenses",
        },
        introduction: {
          en: "Master clean CBSE formal letter structure (Letter to the Editor / Complaint) and tense consistency.",
          hi: "औपचारिक पत्र का सही प्रारूप और Tenses की शुद्धता का अभ्यास करें।",
          hinglish: "Formal letter format aur tense consistency ko clear karein.",
        },
        objectives: [
          "Structure sender address, date, receiver, subject, salutation, 3-paragraph body, and sign-off.",
          "Eliminate tense shifts between simple past and present perfect.",
        ],
        keyConcepts: [
          {
            term: "3-Paragraph Body",
            summary: "Para 1: State issue clearly; Para 2: Causes & impact; Para 3: Practical suggestions.",
          },
        ],
        detailedLesson: [
          "Keep formal letters crisp (100–120 words), polite, and free of contractions like 'don't' or 'can't'.",
        ],
        examples: [
          {
            title: "Subject Line Best Practice",
            problem: "Write a clear subject line for irregular water supply.",
            steps: [
              "Keep it under 8 words and specific: 'Subject: Irregular water supply in Sector 4'.",
            ],
            answer: "Specific, neutral, and scannable.",
          },
        ],
        practiceQuestions: [
          {
            id: "c10-eng1-q1",
            question: "Which closing is most appropriate for a formal Letter to the Editor?",
            options: ["Yours lovingly", "Yours sincerely / truly", "See you soon", "Your friend"],
            correctIndex: 1,
            explanation: "'Yours sincerely' or 'Yours truly' is standard formal register.",
          },
        ],
        revisionNotes: [
          "Never write 'Respectful Sir/Madam'—use 'Sir/Madam' or 'Dear Sir/Madam'.",
        ],
      },
    ],
  },
  {
    id: "hindi",
    classLevel: "Class 10",
    academicYear: CURRICULUM_VERSION.academicYear,
    recommendedChapterId: "c10-hin-ch1",
    title: {
      en: "Hindi",
      hi: "हिंदी",
      hinglish: "Hindi",
    },
    description: {
      en: "व्याकरण (रचना के आधार पर वाक्य भेद, वाच्य, पद-परिचय) और लेखन कौशल।",
      hi: "व्याकरण (वाक्य भेद, वाच्य, पद-परिचय), अपठित गद्यांश और अनुच्छेद लेखन।",
      hinglish: "Hindi Vyakaran (vakya bhed, vachya, pad-parichay) aur lekhan kaushal.",
    },
    chapters: [
      {
        id: "c10-hin-ch1",
        number: 1,
        estimatedMinutes: 25,
        title: {
          en: "रचना के आधार पर वाक्य भेद (Sentence Types)",
          hi: "रचना के आधार पर वाक्य भेद",
          hinglish: "Rachna ke Aadhar par Vakya Bhed",
        },
        introduction: {
          en: "सरल, संयुक्त और मिश्र वाक्यों की पहचान और रूपांतरण आसानी से सीखें।",
          hi: "सरल, संयुक्त और मिश्र वाक्यों की पहचान और रूपांतरण नियम समझें।",
          hinglish: "Saral, Sanyukt aur Mishra vakya ki pehchan aur conversion seekhein.",
        },
        objectives: [
          "सरल, संयुक्त और मिश्र वाक्यों में अंतर पहचानना।",
          "योजक शब्दों (और, किंतु, क्योंकि, जब-तब) का सही प्रयोग करना।",
        ],
        keyConcepts: [
          {
            term: "सरल वाक्य",
            summary: "जिसमें एक ही उद्देश्य और एक ही मुख्य क्रिया (विधेय) होती है।",
          },
          {
            term: "संयुक्त वाक्य",
            summary: "दो स्वतंत्र उपवाक्य 'और, तथा, परंतु, इसलिए' जैसे योजकों से जुड़ते हैं।",
          },
          {
            term: "मिश्र वाक्य",
            summary: "एक प्रधान उपवाक्य और एक या अधिक आश्रित उपवाक्य ('कि, जो, जब-तब, क्योंकि')।",
          },
        ],
        detailedLesson: [
          "वाक्य बदलते समय मूल अर्थ और काल (Tense) नहीं बदलना चाहिए—केवल संरचना बदली जाती है।",
        ],
        examples: [
          {
            title: "सरल वाक्य को संयुक्त वाक्य में बदलें",
            problem: "'सूर्योदय होने पर पक्षी चहचहाने लगे।' को संयुक्त वाक्य बनाएँ।",
            steps: [
              "दो स्वतंत्र क्रियाएँ बनाएँ: 'सूर्योदय हुआ' और 'पक्षी चहचहाने लगे'।",
              "'और' योजक से जोड़ें: 'सूर्योदय हुआ और पक्षी चहचहाने लगे।'",
            ],
            answer: "सूर्योदय हुआ और पक्षी चहचहाने लगे।",
          },
        ],
        practiceQuestions: [
          {
            id: "c10-hin1-q1",
            question: "'मैंने एक व्यक्ति देखा जो बहुत ईमानदार था।' यह किस प्रकार का वाक्य है?",
            options: ["सरल वाक्य", "संयुक्त वाक्य", "मिश्र वाक्य", "आज्ञार्थक वाक्य"],
            correctIndex: 2,
            explanation: "यहाँ 'जो बहुत ईमानदार था' आश्रित उपवाक्य है, इसलिए यह मिश्र वाक्य है।",
          },
        ],
        revisionNotes: [
          "'और, तथा, किंतु, परंतु, या, इसलिए' सामान्यतः संयुक्त वाक्य की पहचान हैं।",
        ],
      },
    ],
  },

  // ================= CLASS 9 SUBJECTS =================
  {
    id: "math",
    classLevel: "Class 9",
    academicYear: CURRICULUM_VERSION.academicYear,
    recommendedChapterId: "c9-math-ch1",
    title: {
      en: "Mathematics",
      hi: "गणित",
      hinglish: "Mathematics",
    },
    description: {
      en: "Number systems, polynomials, coordinate geometry, lines & angles, and triangles.",
      hi: "संख्या पद्धति, बहुपद, निर्देशांक ज्यामिति, रेखाएँ और कोण तथा त्रिभुज।",
      hinglish: "Number systems, polynomials, coordinate geometry aur lines & angles.",
    },
    chapters: [
      {
        id: "c9-math-ch1",
        number: 1,
        estimatedMinutes: 30,
        title: {
          en: "Number Systems",
          hi: "संख्या पद्धति",
          hinglish: "Number Systems",
        },
        introduction: {
          en: "Understand rational and irrational numbers, decimal expansions, and rationalizing denominators.",
          hi: "परिमेय व अपरिमेय संख्याएँ, दशमलव प्रसार और हर का परिमेयीकरण सीखें।",
          hinglish: "Rational & irrational numbers, decimal expansion aur rationalizing denominators samjhein.",
        },
        objectives: [
          "Locate rational numbers between two given numbers.",
          "Convert repeating decimals like 0.333... into p/q form.",
          "Rationalize denominators such as 1 / (√7 - √6).",
        ],
        keyConcepts: [
          {
            term: "Rationalization",
            summary: "Multiply numerator and denominator by the conjugate (e.g., √a + √b for √a - √b).",
          },
        ],
        detailedLesson: [
          "Use the identity (a - b)(a + b) = a² - b² to clear square roots from denominators cleanly.",
        ],
        examples: [
          {
            title: "Rationalize 1 / (√5 + √2)",
            problem: "Remove radicals from the denominator.",
            steps: [
              "Multiply top and bottom by (√5 - √2).",
              "Denominator becomes (√5)² - (√2)² = 5 - 2 = 3.",
            ],
            answer: "(√5 - √2) / 3",
          },
        ],
        practiceQuestions: [
          {
            id: "c9-m1-q1",
            question: "Which of the following is an irrational number?",
            options: ["√16", "0.25", "√7", "22/7"],
            correctIndex: 2,
            explanation: "7 is not a perfect square, so √7 has a non-terminating, non-repeating decimal expansion.",
          },
        ],
        revisionNotes: [
          "22/7 is rational; π is irrational!",
        ],
      },
    ],
  },
  {
    id: "science",
    classLevel: "Class 9",
    academicYear: CURRICULUM_VERSION.academicYear,
    recommendedChapterId: "c9-sci-ch1",
    title: {
      en: "Science",
      hi: "विज्ञान",
      hinglish: "Science",
    },
    description: {
      en: "Matter in our surroundings, atoms & molecules, cell structure, motion, and laws of force.",
      hi: "हमारे आस-पास के पदार्थ, परमाणु एवं अणु, जीवन की मौलिक इकाई, गति और बल के नियम।",
      hinglish: "Matter, atoms & molecules, cell, motion aur Newton's laws.",
    },
    chapters: [
      {
        id: "c9-sci-ch1",
        number: 1,
        estimatedMinutes: 30,
        title: {
          en: "Atoms and Molecules (Valency & Formulas)",
          hi: "परमाणु एवं अणु (संयोजकता व सूत्र)",
          hinglish: "Atoms and Molecules",
        },
        introduction: {
          en: "Build rock-solid foundations in laws of chemical combination, atomic mass, ions, and writing chemical formulas.",
          hi: "रासायनिक संयोजन के नियम, परमाणु द्रव्यमान, आयन और रासायनिक सूत्र लिखने की कला सीखें।",
          hinglish: "Laws of combination, ions aur chemical formulas banana seekhein.",
        },
        objectives: [
          "State the Law of Conservation of Mass and Law of Constant Proportions.",
          "Write chemical formulas using criss-cross valency.",
        ],
        keyConcepts: [
          {
            term: "Valency",
            summary: "Combining capacity of an atom or polyatomic ion.",
          },
        ],
        detailedLesson: [
          "Mastering valency in Class 9 directly makes Class 10 Chapter 1 equation balancing effortless!",
        ],
        examples: [
          {
            title: "Write formula of Calcium Hydroxide",
            problem: "Given Ca²⁺ and OH⁻.",
            steps: [
              "Cross valencies: Ca gets 1, (OH) gets 2.",
              "Use brackets for polyatomic ion OH⁻: Ca(OH)₂.",
            ],
            answer: "Ca(OH)₂",
          },
        ],
        practiceQuestions: [
          {
            id: "c9-s1-q1",
            question: "What is the formula of Sodium Carbonate (Na⁺ and CO₃²⁻)?",
            options: ["NaCO₃", "Na₂CO₃", "Na(CO₃)₂", "Na₂(CO₃)₃"],
            correctIndex: 1,
            explanation: "Crossing +1 and -2 gives Na₂CO₃.",
          },
        ],
        revisionNotes: [
          "Always place parentheses around polyatomic ions when the subscript is greater than 1, e.g., Ca(OH)₂.",
        ],
      },
    ],
  },
  {
    id: "social-science",
    classLevel: "Class 9",
    academicYear: CURRICULUM_VERSION.academicYear,
    recommendedChapterId: "c9-sst-ch1",
    title: {
      en: "Social Science",
      hi: "सामाजिक विज्ञान",
      hinglish: "Social Science",
    },
    description: {
      en: "Constitutional design, physical features of India, and foundations of democracy.",
      hi: "संविधान निर्माण, भारत का भौतिक स्वरूप और लोकतंत्र की बुनियाद।",
      hinglish: "Constitutional design, India geography aur democracy basics.",
    },
    chapters: [
      {
        id: "c9-sst-ch1",
        number: 1,
        estimatedMinutes: 25,
        title: {
          en: "What is Democracy? Why Democracy?",
          hi: "लोकतंत्र क्या? लोकतंत्र क्यों?",
          hinglish: "What is Democracy? Why Democracy?",
        },
        introduction: {
          en: "Examine the defining features of democracy and why accountable, consultative decision-making matters.",
          hi: "लोकतंत्र की मुख्य विशेषताओं और उसके गुण-दोषों को समझें।",
          hinglish: "Democracy ke features aur uske strengths ko samjhein.",
        },
        objectives: [
          "Identify free and fair elections, one person–one vote–one value, and rule of law.",
        ],
        keyConcepts: [
          {
            term: "Rule of Law",
            summary: "Even elected governments must respect constitutional rights and independent courts.",
          },
        ],
        detailedLesson: [
          "Elections alone are not enough—citizens must also have genuine political choices and protected rights.",
        ],
        examples: [
          {
            title: "Why does democracy improve decision quality?",
            problem: "Explain in 2 crisp points.",
            steps: [
              "Consultation and discussion involve multiple perspectives, reducing rash mistakes.",
              "Democracy provides peaceful methods to correct errors over time.",
            ],
            answer: "Consultation + peaceful self-correction.",
          },
        ],
        practiceQuestions: [
          {
            id: "c9-sst1-q1",
            question: "Which principle ensures every adult citizen has equal voting weight?",
            options: [
              "One person, one vote, one value",
              "Hereditary rule",
              "Military veto",
              "Single-party rule",
            ],
            correctIndex: 0,
            explanation: "Universal adult franchise requires equal vote value for every citizen.",
          },
        ],
        revisionNotes: [
          "Pair definitions with real-world counterexamples when writing 3–5 mark answers.",
        ],
      },
    ],
  },
  {
    id: "english",
    classLevel: "Class 9",
    academicYear: CURRICULUM_VERSION.academicYear,
    recommendedChapterId: "c9-eng-ch1",
    title: {
      en: "English",
      hi: "अंग्रेज़ी",
      hinglish: "English",
    },
    description: {
      en: "Reading skills, determiners & modals, and descriptive paragraph writing.",
      hi: "रीडिंग स्किल्स, ग्रामर और अनुच्छेद लेखन।",
      hinglish: "Reading, grammar aur descriptive writing.",
    },
    chapters: [
      {
        id: "c9-eng-ch1",
        number: 1,
        estimatedMinutes: 20,
        title: {
          en: "Modals & Subject-Verb Agreement",
          hi: "Modals और Subject-Verb Agreement",
          hinglish: "Modals & Subject-Verb Agreement",
        },
        introduction: {
          en: "Strengthen accuracy in Class 9 grammar editing and gap-filling tasks.",
          hi: "कक्षा 9 ग्रामर एडिटिंग और गैप-फिलिंग में सटीकता बढ़ाएँ।",
          hinglish: "Editing aur gap-filling questions mein grammar accuracy strong karein.",
        },
        objectives: ["Choose singular/plural verbs accurately with collective and compound subjects."],
        keyConcepts: [
          {
            term: "Either / Neither Rule",
            summary: "When joined by 'either...or' / 'neither...nor', the verb agrees with the nearer subject.",
          },
        ],
        detailedLesson: [
          "Check the true head noun before picking 'is/are' or 'has/have'—ignore prepositional phrases in between.",
        ],
        examples: [
          {
            title: "Correct the verb",
            problem: "'Each of the students have submitted the project.'",
            steps: ["'Each' is singular, so replace 'have' with 'has'."],
            answer: "Each of the students has submitted the project.",
          },
        ],
        practiceQuestions: [
          {
            id: "c9-eng1-q1",
            question: "Neither Rohan nor his friends ___ coming today.",
            options: ["is", "are", "was", "has"],
            correctIndex: 1,
            explanation: "The nearer subject 'his friends' is plural, so use 'are'.",
          },
        ],
        revisionNotes: ["Words like 'each', 'everyone', and 'someone' always take singular verbs."],
      },
    ],
  },
  {
    id: "hindi",
    classLevel: "Class 9",
    academicYear: CURRICULUM_VERSION.academicYear,
    recommendedChapterId: "c9-hin-ch1",
    title: {
      en: "Hindi",
      hi: "हिंदी",
      hinglish: "Hindi",
    },
    description: {
      en: "उपसर्ग-प्रत्यय, समास, अर्थ के आधार पर वाक्य भेद और संवाद लेखन।",
      hi: "उपसर्ग-प्रत्यय, समास, वाक्य भेद और लेखन कौशल।",
      hinglish: "Upsarg-pratyay, samas aur vakya bhed.",
    },
    chapters: [
      {
        id: "c9-hin-ch1",
        number: 1,
        estimatedMinutes: 20,
        title: {
          en: "उपसर्ग और प्रत्यय (Prefixes & Suffixes)",
          hi: "उपसर्ग और प्रत्यय",
          hinglish: "Upsarg aur Pratyay",
        },
        introduction: {
          en: "मूल शब्द, उपसर्ग और प्रत्यय अलग करने के आसान नियम सीखें।",
          hi: "शब्द निर्माण में उपसर्ग और प्रत्यय की भूमिका समझें।",
          hinglish: "Mool shabd se upsarg aur pratyay alag karna seekhein.",
        },
        objectives: ["किसी शब्द से उपसर्ग, मूल शब्द और प्रत्यय को सटीक अलग करना।"],
        keyConcepts: [
          {
            term: "उपसर्ग (Prefix)",
            summary: "मूल शब्द के आगे जुड़कर अर्थ में विशेषता या परिवर्तन लाते हैं (जैसे: अति + अधिक = अत्यधिक)।",
          },
          {
            term: "प्रत्यय (Suffix)",
            summary: "मूल शब्द के अंत में जुड़ते हैं (जैसे: समाज + इक = सामाजिक)।",
          },
        ],
        detailedLesson: ["हमेशा पहले सार्थक मूल शब्द पहचानें; इससे उपसर्ग और प्रत्यय में गलती नहीं होगी।"],
        examples: [
          {
            title: "'असफलता' में उपसर्ग, मूल शब्द और प्रत्यय बताएँ",
            problem: "शब्द का विग्रह करें।",
            steps: ["उपसर्ग: अ + मूल शब्द: सफल + प्रत्यय: ता।"],
            answer: "उपसर्ग = अ, मूल शब्द = सफल, प्रत्यय = ता",
          },
        ],
        practiceQuestions: [
          {
            id: "c9-hin1-q1",
            question: "'अभिमान' शब्द में कौन-सा उपसर्ग है?",
            options: ["अ", "अभि", "मान", "आ"],
            correctIndex: 1,
            explanation: "'अभि' उपसर्ग 'मान' मूल शब्द के आगे जुड़ा है।",
          },
        ],
        revisionNotes: ["'इक' प्रत्यय जुड़ने पर अक्सर पहले स्वर में वृद्धि होती है (समाज → सामाजिक)।"],
      },
    ],
  },
];

export function getSubjectsForClass(classLevel: ClassOption): SubjectData[] {
  return curriculumCatalog.filter((s) => s.classLevel === classLevel);
}

export function getSubjectById(
  classLevel: ClassOption,
  subjectId: SubjectId
): SubjectData | undefined {
  return curriculumCatalog.find(
    (s) => s.classLevel === classLevel && s.id === subjectId
  );
}

export function getChapterById(chapterId: string): {
  subject: SubjectData;
  chapter: ChapterData;
} | null {
  for (const subject of curriculumCatalog) {
    const chapter = subject.chapters.find((c) => c.id === chapterId);
    if (chapter) {
      return { subject, chapter };
    }
  }
  return null;
}
