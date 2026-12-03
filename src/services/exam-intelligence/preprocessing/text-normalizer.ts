/**
 * Bilingual text normalization, PYQ OCR/encoding hygiene checks,
 * and English-Hindi CBSE concept bridge utilities.
 */

const STOP_WORDS = new Set([
  "the", "and", "for", "that", "with", "this", "from", "which", "what", "when", "where",
  "into", "your", "have", "has", "been", "were", "will", "would", "could", "should",
  "following", "write", "explain", "define", "find", "given", "calculate", "state",
  "show", "prove", "using", "between", "about", "below", "above", "answer", "question",
  "marks", "mark", "each", "both", "such", "than", "then", "also", "only", "case",
  "एक", "और", "के", "की", "का", "को", "में", "से", "है", "हैं", "पर", "इस", "कि", "जो",
  "यह", "वह", "तथा", "एवं", "अथवा", "निम्न", "लिखिए", "बताइए", "समझाइए", "सिद्ध", "कीजिए",
]);

/**
 * Bilingual EN <-> HI CBSE domain concept glossary so Hindi paragraphs
 * can discover related English historical PYQs and vice versa.
 */
export const BILINGUAL_CONCEPT_BRIDGE: Array<[string, string[]]> = [
  ["real_numbers", ["वास्तविक संख्या", "अपरिमेय", "अभाज्य", "गुणनखंड", "अंकगणित की आधारभूत प्रमेय", "irrational", "prime factorisation", "hcf", "lcm", "fundamental theorem"]],
  ["polynomials", ["बहुपद", "शून्यक", "गुणांक", "द्विघात बहुपद", "polynomial", "zeroes", "coefficients", "alpha", "beta"]],
  ["linear_equations", ["रैखिक समीकरण", "प्रतिस्थापन", "विलोपन", "संगत", "असंगत", "समांतर", "linear equation", "substitution", "elimination", "consistent", "parallel", "coincident"]],
  ["quadratic_equations", ["द्विघात समीकरण", "विविक्तकर", "मूलों की प्रकृति", "द्विघाती सूत्र", "quadratic", "discriminant", "equal roots", "real roots"]],
  ["arithmetic_progression", ["समांतर श्रेढ़ी", "समांतर श्रेढ़ियाँ", "सार्व अंतर", "arithmetic progression", "common difference", "nth term"]],
  ["triangles_bpt", ["त्रिभुज", "समरूप", "आधारभूत आनुपातिकता प्रमेय", "थेल्स", "triangle", "similar", "proportionality", "thales", "bpt", "sas", "sss"]],
  ["trigonometry", ["त्रिकोणमिति", "सर्वसमिका", "ऊँचाई और दूरी", "उन्नयन कोण", "अवनमन कोण", "trigonometry", "identity", "sin", "cos", "tan", "elevation", "depression"]],
  ["circles_tangents", ["वृत्त", "स्पर्श रेखा", "स्पर्श बिंदु", "त्रिज्या", "circle", "tangent", "point of contact", "radius", "perpendicular"]],
  ["surface_area_volume", ["पृष्ठीय क्षेत्रफल", "आयतन", "बेलन", "शंकु", "गोला", "अर्धगोला", "surface area", "volume", "cylinder", "cone", "sphere", "hemisphere"]],
  ["statistics_probability", ["सांख्यिकी", "माध्य", "माध्यक", "बहुलक", "प्रायिकता", "statistics", "mean", "median", "mode", "probability"]],
  ["chemical_reactions", ["रासायनिक अभिक्रिया", "संयोजन", "वियोजन", "विस्थापन", "ऑक्सीकरण", "अपचयन", "रेडॉक्स", "chemical reaction", "combination", "decomposition", "displacement", "oxidation", "reduction", "redox"]],
  ["acids_bases_salts", ["अम्ल", "क्षारक", "लवण", "उदासीनीकरण", "विरंजक चूर्ण", "बेकिंग सोडा", "प्लास्टर ऑफ पेरिस", "acid", "base", "salt", "ph", "neutralisation", "bleaching", "baking soda", "plaster of paris"]],
  ["life_processes", ["जैव प्रक्रम", "प्रकाश संश्लेषण", "श्वसन", "परिसंचरण", "उत्सर्जन", "नेफ्रॉन", "हृदय", "photosynthesis", "respiration", "nephron", "circulation", "excretion", "atp", "stoma"]],
  ["optics_light", ["प्रकाश", "परावर्तन", "अपवर्तन", "अवतल दर्पण", "उत्तल लेंस", "लेंस सूत्र", "क्षमता", "स्नेल", "reflection", "refraction", "mirror", "lens", "focal", "magnification", "snell", "power of lens"]],
  ["electricity_circuits", ["विद्युत", "ओम का नियम", "प्रतिरोध", "प्रतिरोधकता", "श्रेणीक्रम", "पार्श्वक्रम", "जूल", "ohm", "resistance", "resistivity", "series", "parallel", "joule", "power", "current", "potential"]],
  ["heredity_genetics", ["आनुवंशिकता", "मेंडल", "प्रभावी", "अप्रभावी", "लिंग निर्धारण", "डीएनए", "वंशागति", "heredity", "mendel", "dominant", "recessive", "inheritance", "dna", "transcription", "translation", "linkage"]],
  ["electrostatics_fields", ["वैद्युत आवेश", "कूलाम", "गौस", "वैद्युत क्षेत्र", "विभव", "संधारित्र", "धारिता", "coulomb", "gauss", "electric field", "dipole", "potential", "capacitor", "capacitance"]],
  ["electrochemistry_solutions", ["विलयन", "राउल्ट", "परासरण", "मोलरता", "नर्नस्ट", "चालकता", "कोलराउश", "raoult", "osmotic", "colligative", "nernst", "conductivity", "kohlrausch", "electrode", "faraday"]],
  ["chemical_kinetics", ["रासायनिक बलगतिकी", "अभिक्रिया की कोटि", "अर्धायु", "आरहेनियस", "सक्रियण ऊर्जा", "rate constant", "order of reaction", "half life", "arrhenius", "activation energy"]],
  ["nationalism_india", ["राष्ट्रवाद", "असहयोग आंदोलन", "सविनय अवज्ञा", "दांडी", "गांधीजी", "जलियाँवाला", "nationalism", "non-cooperation", "civil disobedience", "dandi", "satyagraha", "jallianwala"]],
];

/**
 * Detects Private-Use-Area garbled legacy font glyphs (e.g. KrutiDev / Chanakya
 * extracted from older CBSE Hindi PDFs) and front-page instruction headers.
 */
export function isNoisyOrGarbledPyqText(text: string): { noisy: boolean; reason?: string } {
  if (!text || text.trim().length < 20) {
    return { noisy: true, reason: "Text too short" };
  }

  let puaCount = 0;
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    if (code >= 0xe000 && code <= 0xf8ff) {
      puaCount += 1;
    }
  }
  if (puaCount >= 3 || puaCount / Math.max(1, text.length) > 0.03) {
    return { noisy: true, reason: "Legacy non-Unicode PUA font encoding detected" };
  }

  const lower = text.toLowerCase();
  const coverPatterns = [
    "candidates will read the question paper only",
    "must write the q.p. code on the title page",
    "minute time has been allotted to read this question paper",
    "this question paper contains",
    "general instructions :",
  ];
  if (coverPatterns.some((pat) => lower.includes(pat)) && text.length < 700) {
    return { noisy: true, reason: "Question paper cover instructions / header block" };
  }

  return { noisy: false };
}

export function normalizeBilingualText(text: string): string {
  return text
    .normalize("NFKC")
    .replace(/²/g, "^2 ")
    .replace(/³/g, "^3 ")
    .replace(/√/g, " sqrt ")
    .replace(/π/g, " pi ")
    .replace(/α/g, " alpha ")
    .replace(/β/g, " beta ")
    .replace(/θ/g, " theta ")
    .replace(/Δ/g, " delta ")
    .replace(/→/g, " yields ")
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}\s^]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function tokenizeBilingual(text: string): string[] {
  const norm = normalizeBilingualText(text);
  const raw = norm.split(/\s+/).filter((w) => w.length >= 2 && !STOP_WORDS.has(w));
  const expanded = new Set<string>(raw);

  // Attach cross-lingual canonical bridge tags
  for (const [bridgeKey, terms] of BILINGUAL_CONCEPT_BRIDGE) {
    if (terms.some((term) => norm.includes(term))) {
      expanded.add(`__bridge_${bridgeKey}`);
    }
  }

  return Array.from(expanded);
}

export function extractCharNgrams(text: string, n = 3): string[] {
  const clean = normalizeBilingualText(text).replace(/\s+/g, "_");
  if (clean.length < n) return clean ? [clean] : [];
  const grams: string[] = [];
  for (let i = 0; i <= clean.length - n; i++) {
    grams.push(clean.slice(i, i + n));
  }
  return grams;
}

export function detectLanguageScript(text: string): "English" | "Hindi" {
  let devanagari = 0;
  let latin = 0;
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    if (c >= 0x0900 && c <= 0x097f) devanagari += 1;
    else if ((c >= 65 && c <= 90) || (c >= 97 && c <= 122)) latin += 1;
  }
  return devanagari > latin * 0.4 ? "Hindi" : "English";
}
