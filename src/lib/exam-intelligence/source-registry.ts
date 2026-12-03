export interface OfficialCbseSourceEndpoint {
  id: string;
  label: string;
  url: string;
  category: "board_papers" | "marking_schemes" | "sqp" | "curriculum" | "question_bank";
  classScope: "Class 10" | "Class 12" | "Both";
}

export const OFFICIAL_CBSE_SOURCE_REGISTRY: OfficialCbseSourceEndpoint[] = [
  {
    id: "cbse-board-qp",
    label: "CBSE Main, Compartment & Second Board Question Papers (2022–2026)",
    url: "https://www.cbse.gov.in/cbsenew/question-paper.html",
    category: "board_papers",
    classScope: "Both",
  },
  {
    id: "cbse-board-ms",
    label: "CBSE Official Board Marking Schemes (2022–2026)",
    url: "https://www.cbse.gov.in/cbsenew/marking-scheme.html",
    category: "marking_schemes",
    classScope: "Both",
  },
  {
    id: "cbse-sqp-10-27",
    label: "CBSE Class 10 Official Sample Question Papers (2026–27)",
    url: "https://cbseacademic.nic.in/SQP_CLASSX_2026-27.html",
    category: "sqp",
    classScope: "Class 10",
  },
  {
    id: "cbse-sqp-12-27",
    label: "CBSE Class 12 Official Sample Question Papers (2026–27)",
    url: "https://cbseacademic.nic.in/SQP_CLASSXII_2026-27.html",
    category: "sqp",
    classScope: "Class 12",
  },
  {
    id: "cbse-curriculum-27",
    label: "CBSE Secondary & Senior Secondary Curriculum (2026–27)",
    url: "https://cbseacademic.nic.in/curriculum_2027.html",
    category: "curriculum",
    classScope: "Both",
  },
  {
    id: "cbse-qb-10",
    label: "CBSE Class 10 Competency Question Banks",
    url: "https://cbseacademic.nic.in/qbclass10.html",
    category: "question_bank",
    classScope: "Class 10",
  },
  {
    id: "cbse-qb-12",
    label: "CBSE Class 12 Competency Question Banks",
    url: "https://cbseacademic.nic.in/qbclass12.html",
    category: "question_bank",
    classScope: "Class 12",
  },
];
