#!/usr/bin/env python3
"""
CBSE Official Resource Collector & PDF Question Extraction Pipeline.
Collects verified resources from cbse.gov.in and cbseacademic.nic.in,
extracts real questions with normalized PDF bounding boxes via pdfplumber,
matches official marking schemes, maps to the 2026-27 syllabus, and emits
JSON datasets into src/data/exam-intelligence/.
"""

from __future__ import annotations

import hashlib
import io
import json
import os
import re
import sys
import zipfile
from collections import defaultdict
from concurrent.futures import ThreadPoolExecutor, as_completed
from datetime import datetime, timezone
from pathlib import Path
from typing import Any
from urllib.parse import urljoin, urlparse

import pdfplumber
import requests
from bs4 import BeautifulSoup

ROOT = Path(__file__).resolve().parents[2]
CURRICULUM_TS = ROOT / "src" / "lib" / "exam-intelligence" / "curriculum-2027.ts"
OUT_DIR = ROOT / "src" / "data" / "exam-intelligence"
CACHE_DIR = ROOT / ".cache" / "cbse_pdfs"

ALLOWED_DOMAINS = {
    "www.cbse.gov.in",
    "cbse.gov.in",
    "cbseacademic.nic.in",
    "www.cbseacademic.nic.in",
}

HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
}

MAX_PDF_BYTES = 25 * 1024 * 1024
MAX_ZIP_BYTES = 80 * 1024 * 1024

# Map official CBSE filename tokens to our ExamSubjectCatalogItem IDs
CLASS10_PATTERNS: list[tuple[str, list[str]]] = [
    ("c10-math-standard", ["mathematics_standard", "mathematics_std", "mathmatics_std", "maths_standard", "math_s", "041_mathematics", "mathstandard", "mathematicsstandard"]),
    ("c10-math-basic", ["mathematics_basic", "mathmatics_basic", "maths_basic", "math_b", "241_mathematics", "mathbasic", "mathematicsbasic"]),
    ("c10-social-science", ["social_science", "087_social", "socialscience"]),
    ("c10-science", ["science", "086_science"]),
    ("c10-english-ll", ["english_language", "english_l_&_l", "english_l&l", "english_&_lit", "english_lan_lit", "184_english", "englishll", "englishl&l"]),
    ("c10-english-comm", ["english_communicative", "english_communitive", "english_comm", "englishcommunicative"]),
    ("c10-hindi-a", ["hindi_course_a", "hindi_coursse_a", "hindi_a", "002_hindi", "hindia", "hindi-a", "hindi_coursea"]),
    ("c10-hindi-b", ["hindi_course_b", "hindi_coursse_b", "hindi_b", "085_hindi", "hindib", "hindi-b", "hindi_courseb"]),
    ("c10-it", ["information_technology", "89_information", "informationtechnology"]),
    ("c10-ai", ["artificial_intelligence", "artificial_intelleigence", "104_artificial", "artificialintelligence"]),
]

CLASS12_PATTERNS: list[tuple[str, list[str]]] = [
    ("c12-physics", ["physics", "042_physics"]),
    ("c12-chemistry", ["chemistry", "043_chemistry"]),
    ("c12-biology", ["biology", "044_biology"]),
    ("c12-applied-math", ["applied_math", "465_applied", "appliedmath"]),
    ("c12-math", ["mathematics", "maths", "math", "041_math"]),
    ("c12-accountancy", ["accountancy", "accountnacy", "055_accountancy"]),
    ("c12-business-studies", ["business_studies", "businessstudies", "054_business"]),
    ("c12-economics", ["economics", "030_economics"]),
    ("c12-history", ["history", "027_history"]),
    ("c12-geography", ["geography", "029_geography"]),
    ("c12-polsci", ["political_science", "poltical_science", "pol_science", "politicalscience"]),
    ("c12-sociology", ["sociology"]),
    ("c12-psychology", ["psychology"]),
    ("c12-english-core", ["english_core", "englishcore"]),
    ("c12-english-elective", ["english_elective", "28_english", "englishelective"]),
    ("c12-hindi-core", ["hindi_core", "hindicore"]),
    ("c12-hindi-elective", ["hindi_elective", "hindielective"]),
    ("c12-cs", ["computer_science", "91_computer", "computerscience"]),
    ("c12-ip", ["informatics_practices", "informatic_practices", "information_practices", "90_informatics", "informaticspractices"]),
]

# Subjects to download & deeply parse PDFs from for the pre-indexed verified repository
PRIORITY_INGEST_SUBJECTS = {
    "c10-science",
    "c10-math-standard",
    "c10-math-basic",
    "c10-social-science",
    "c10-english-ll",
    "c10-hindi-a",
    "c12-physics",
    "c12-chemistry",
    "c12-math",
    "c12-biology",
    "c12-accountancy",
    "c12-business-studies",
    "c12-economics",
    "c12-english-core",
    "c12-cs",
}


def is_official_url(url: str) -> bool:
    parsed = urlparse(url)
    return parsed.scheme == "https" and parsed.hostname in ALLOWED_DOMAINS


def normalize_token(name: str) -> str:
    s = name.lower()
    s = re.sub(r"\.(pdf|zip)$", "", s)
    s = s.replace("%20", "_").replace(" ", "_").replace("-", "_")
    s = re.sub(r"(?:_(?:sqp|ms|hi|term1|term2|upd|new))+$", "", s)
    return s


def match_subject(class_level: str, filename: str) -> str | None:
    norm = normalize_token(filename)
    # Strip trailing -sqp/-ms variations again
    norm_compact = norm.replace("_", "")
    patterns = CLASS10_PATTERNS if class_level == "Class 10" else CLASS12_PATTERNS
    for subject_id, tokens in patterns:
        for tok in tokens:
            if tok in norm or tok.replace("_", "") in norm_compact:
                # Prevent "applied_math" matching plain "math" and "book_keeping_accountancy" matching class 10
                if subject_id == "c12-math" and "applied" in norm:
                    continue
                if class_level == "Class 10" and "book" in norm:
                    continue
                return subject_id
    return None


def load_curriculum_chapters() -> dict[str, dict[str, Any]]:
    """Parse subjects and chapters from src/lib/exam-intelligence/curriculum-2027.ts."""
    txt = CURRICULUM_TS.read_text(encoding="utf-8")
    # Use node/tsx or lightweight regex parser for the structured TS objects
    subjects: dict[str, dict[str, Any]] = {}
    # Find each subject block by `id: "c10-..."` or `id: "c12-..."`
    subj_starts = list(
        re.finditer(
            r'\{\s*\n\s*id:\s*"(c(?:10|12)-[^"]+)",\s*\n\s*classLevel:\s*"(Class 1[02])",\s*\n\s*name:\s*"([^"]+)"',
            txt,
        )
    )
    for idx, m in enumerate(subj_starts):
        sid = m.group(1)
        cls = m.group(2)
        sname = m.group(3)
        end_pos = subj_starts[idx + 1].start() if idx + 1 < len(subj_starts) else len(txt)
        block = txt[m.start() : end_pos]

        code_m = re.search(r'code:\s*"([^"]+)"', block)
        med_m = re.search(r"supportedMediums:\s*\[([^\]]+)\]", block)
        mediums = re.findall(r'"(English|Hindi)"', med_m.group(1)) if med_m else ["English"]

        chapters: list[dict[str, Any]] = []
        ch_starts = list(
            re.finditer(
                r'\{\s*\n\s*id:\s*"([^"]+)",\s*\n\s*number:\s*(\d+),\s*\n\s*unitName:\s*"([^"]+)",\s*\n\s*nameEn:\s*"([^"]+)"',
                block,
            )
        )
        for cidx, cm in enumerate(ch_starts):
            cend = ch_starts[cidx + 1].start() if cidx + 1 < len(ch_starts) else len(block)
            cblock = block[cm.start() : cend]
            status_m = re.search(r'syllabusStatus:\s*"([^"]+)"', cblock)
            name_hi_m = re.search(r'nameHi:\s*"([^"]+)"', cblock)
            # Extract all topics and keywords inside this chapter
            topics: list[dict[str, Any]] = []
            for tm in re.finditer(
                r'id:\s*"([^"]+)",\s*\n\s*nameEn:\s*"([^"]+)",(?:\s*\n\s*nameHi:\s*"([^"]+)",)?\s*\n\s*keywords:\s*\[([^\]]*)\]',
                cblock,
            ):
                kws = re.findall(r'"([^"]+)"', tm.group(4))
                topics.append(
                    {
                        "id": tm.group(1),
                        "nameEn": tm.group(2),
                        "nameHi": tm.group(3) or "",
                        "keywords": [k.lower() for k in kws],
                    }
                )
            chapters.append(
                {
                    "id": cm.group(1),
                    "number": int(cm.group(2)),
                    "unitName": cm.group(3),
                    "nameEn": cm.group(4),
                    "nameHi": name_hi_m.group(1) if name_hi_m else "",
                    "syllabusStatus": status_m.group(1) if status_m else "active",
                    "topics": topics,
                }
            )

        subjects[sid] = {
            "id": sid,
            "classLevel": cls,
            "name": sname,
            "code": code_m.group(1) if code_m else "",
            "supportedMediums": mediums,
            "chapters": chapters,
        }
    return subjects


def fetch_html_links(page_url: str) -> list[tuple[str, str]]:
    if not is_official_url(page_url):
        return []
    try:
        r = requests.get(page_url, headers=HEADERS, timeout=20)
        if r.status_code != 200:
            return []
        soup = BeautifulSoup(r.text, "html.parser")
        out: list[tuple[str, str]] = []
        for a in soup.find_all("a", href=True):
            href = urljoin(page_url, a["href"].strip())
            if any(ext in href.lower() for ext in [".pdf", ".zip"]) and is_official_url(href):
                label = " ".join(a.get_text(" ", strip=True).split())
                out.append((href, label))
        return out
    except Exception as exc:
        print(f"[WARN] Failed {page_url}: {exc}", file=sys.stderr)
        return []


def discover_all_resources(subjects: dict[str, dict[str, Any]]) -> list[dict[str, Any]]:
    resources: list[dict[str, Any]] = []
    seen_ids: set[str] = set()
    now_iso = datetime.now(timezone.utc).isoformat()

    def add_res(rec: dict[str, Any]) -> None:
        if rec["documentId"] in seen_ids:
            return
        seen_ids.add(rec["documentId"])
        resources.append(rec)

    # 1. Main Board, Compartment, Second Board Question Papers (cbse.gov.in)
    for page_url, is_ms_page in [
        ("https://www.cbse.gov.in/cbsenew/question-paper.html", False),
        ("https://www.cbse.gov.in/cbsenew/marking-scheme.html", True),
    ]:
        for href, label in fetch_html_links(page_url):
            parts = urlparse(href).path.strip("/").split("/")
            # Expected: cbsenew/question-paper/2025/X/Science.zip
            if len(parts) < 5:
                continue
            year_seg = parts[2]
            cls_seg = parts[3]
            fname = parts[-1]
            year_m = re.search(r"(20\d{2})", year_seg)
            if not year_m:
                continue
            exam_year = int(year_m.group(1))
            if cls_seg == "X" or cls_seg == "Second_Board_X":
                class_level = "Class 10"
            elif cls_seg == "XII":
                class_level = "Class 12"
            else:
                continue

            subject_id = match_subject(class_level, fname)
            if not subject_id or subject_id not in subjects:
                continue

            subj = subjects[subject_id]
            if is_ms_page:
                exam_type = "official_marking_scheme"
            elif "Second_Board" in cls_seg:
                exam_type = "second_board_paper"
            elif "COMPTT" in year_seg.upper():
                exam_type = "compartment_paper"
            else:
                exam_type = "main_board_paper"

            medium = "Hindi" if subject_id.startswith("c10-hindi") or subject_id.startswith("c12-hindi") else "English"
            fmt = "zip" if href.lower().endswith(".zip") else "pdf"
            doc_hash = hashlib.sha256(href.encode()).hexdigest()[:12]
            doc_id = f"cbse-{exam_year}-{exam_type[:6]}-{subject_id}-{doc_hash}"
            title_prefix = {
                "main_board_paper": "Main Board Question Paper",
                "compartment_paper": "Compartment Question Paper",
                "second_board_paper": "Second Board Question Paper",
                "official_marking_scheme": "Official Marking Scheme",
            }[exam_type]

            add_res(
                {
                    "documentId": doc_id,
                    "title": f"{subj['name']} ({class_level}) — {title_prefix} {exam_year}",
                    "classLevel": class_level,
                    "subjectId": subject_id,
                    "subjectName": subj["name"],
                    "subjectCode": subj["code"],
                    "medium": medium,
                    "academicYear": f"{exam_year-1}-{str(exam_year)[-2:]}",
                    "examinationYear": exam_year,
                    "examinationType": exam_type,
                    "setOrPaperCode": label or fname,
                    "sourceOrganization": "Central Board of Secondary Education (CBSE)",
                    "originalSourceUrl": page_url,
                    "downloadUrl": href,
                    "copyrightOrLicense": "Official CBSE Public Examination Archive — linked & attributed to cbse.gov.in",
                    "fileFormat": fmt,
                    "processingStatus": "discovered",
                    "ocrStatus": "pending",
                    "verificationStatus": "official_cbse_verified",
                    "dateCollected": now_iso,
                }
            )

    # 2. Official Sample Question Papers + Marking Schemes (cbseacademic.nic.in)
    sqp_years = [
        ("2026-27", 2027),
        ("2025-26", 2026),
        ("2024-25", 2025),
        ("2023-24", 2024),
        ("2022-23", 2023),
        ("2021-22", 2022),
        ("2020-21", 2021),
    ]
    for ac_yr, exam_yr in sqp_years:
        for cls_tag, class_level in [("CLASSX", "Class 10"), ("CLASSXII", "Class 12")]:
            page_url = f"https://cbseacademic.nic.in/SQP_{cls_tag}_{ac_yr}.html"
            for href, label in fetch_html_links(page_url):
                fname = urlparse(href).path.split("/")[-1]
                subject_id = match_subject(class_level, fname)
                if not subject_id or subject_id not in subjects:
                    continue
                subj = subjects[subject_id]
                is_ms = "-ms" in fname.lower() or "_ms" in fname.lower()
                is_hi = "_hi" in fname.lower() or subject_id.startswith(("c10-hindi", "c12-hindi"))
                medium = "Hindi" if is_hi else "English"
                if medium not in subj["supportedMediums"]:
                    continue
                exam_type = "official_marking_scheme" if is_ms else "official_sample_paper"
                doc_hash = hashlib.sha256(href.encode()).hexdigest()[:12]
                doc_id = f"sqp-{ac_yr}-{exam_type[:6]}-{subject_id}-{medium[:2].lower()}-{doc_hash}"
                add_res(
                    {
                        "documentId": doc_id,
                        "title": f"{subj['name']} ({class_level}, {medium}) — {'Official SQP Marking Scheme' if is_ms else 'Official Sample Question Paper'} {ac_yr}",
                        "classLevel": class_level,
                        "subjectId": subject_id,
                        "subjectName": subj["name"],
                        "subjectCode": subj["code"],
                        "medium": medium,
                        "academicYear": ac_yr,
                        "examinationYear": exam_yr,
                        "examinationType": exam_type,
                        "setOrPaperCode": fname,
                        "sourceOrganization": "CBSE Academic Unit (cbseacademic.nic.in)",
                        "originalSourceUrl": page_url,
                        "downloadUrl": href,
                        "copyrightOrLicense": "Official CBSE Academic Sample Question Paper & Marking Scheme",
                        "fileFormat": "pdf",
                        "processingStatus": "discovered",
                        "ocrStatus": "pending",
                        "verificationStatus": "official_cbse_verified",
                        "dateCollected": now_iso,
                    }
                )

    # 3. Official Question Banks (Class 10 & 12)
    for qb_url, class_level in [
        ("https://cbseacademic.nic.in/qbclass10.html", "Class 10"),
        ("https://cbseacademic.nic.in/qbclass12.html", "Class 12"),
    ]:
        for href, label in fetch_html_links(qb_url):
            fname = urlparse(href).path.split("/")[-1]
            subject_id = match_subject(class_level, fname)
            if not subject_id or subject_id not in subjects:
                continue
            subj = subjects[subject_id]
            doc_hash = hashlib.sha256(href.encode()).hexdigest()[:12]
            add_res(
                {
                    "documentId": f"qb-{subject_id}-{doc_hash}",
                    "title": f"{subj['name']} ({class_level}) — Official CBSE Question Bank",
                    "classLevel": class_level,
                    "subjectId": subject_id,
                    "subjectName": subj["name"],
                    "subjectCode": subj["code"],
                    "medium": "English",
                    "academicYear": "2026-27",
                    "examinationYear": 2026,
                    "examinationType": "official_question_bank",
                    "setOrPaperCode": fname,
                    "sourceOrganization": "CBSE Academic Unit (cbseacademic.nic.in)",
                    "originalSourceUrl": qb_url,
                    "downloadUrl": href,
                    "copyrightOrLicense": "Official CBSE Academic Question Bank",
                    "fileFormat": "pdf",
                    "processingStatus": "discovered",
                    "ocrStatus": "pending",
                    "verificationStatus": "official_cbse_verified",
                    "dateCollected": now_iso,
                }
            )

    # 4. Official 2026-27 Curriculum Documents
    for href, label in fetch_html_links("https://cbseacademic.nic.in/curriculum_2027.html"):
        fname = urlparse(href).path.split("/")[-1]
        class_level = "Class 10" if "_Sec" in fname else ("Class 12" if "_SrSec" in fname else "")
        if not class_level:
            continue
        subject_id = match_subject(class_level, fname)
        if not subject_id or subject_id not in subjects:
            continue
        subj = subjects[subject_id]
        doc_hash = hashlib.sha256(href.encode()).hexdigest()[:12]
        add_res(
            {
                "documentId": f"curr27-{subject_id}-{doc_hash}",
                "title": f"{subj['name']} ({class_level}) — Official CBSE Syllabus 2026-27",
                "classLevel": class_level,
                "subjectId": subject_id,
                "subjectName": subj["name"],
                "subjectCode": subj["code"],
                "medium": "Hindi" if subject_id.startswith(("c10-hindi", "c12-hindi")) else "English",
                "academicYear": "2026-27",
                "examinationYear": 2027,
                "examinationType": "official_curriculum",
                "setOrPaperCode": fname,
                "sourceOrganization": "CBSE Academic Unit (cbseacademic.nic.in)",
                "originalSourceUrl": "https://cbseacademic.nic.in/curriculum_2027.html",
                "downloadUrl": href,
                "copyrightOrLicense": "Official CBSE Senior/Secondary Curriculum 2026-27",
                "fileFormat": "pdf",
                "processingStatus": "discovered",
                "ocrStatus": "not_needed",
                "verificationStatus": "official_cbse_verified",
                "dateCollected": now_iso,
            }
        )

    return resources


def download_cached(url: str, max_bytes: int) -> bytes | None:
    CACHE_DIR.mkdir(parents=True, exist_ok=True)
    key = hashlib.sha256(url.encode()).hexdigest()[:20]
    ext = ".zip" if url.lower().endswith(".zip") else ".pdf"
    cache_path = CACHE_DIR / f"{key}{ext}"
    if cache_path.exists() and cache_path.stat().st_size > 100:
        return cache_path.read_bytes()

    for attempt in range(2):
        try:
            r = requests.get(url, headers=HEADERS, timeout=(10, 25 if url.lower().endswith(".pdf") else 80))
            if r.status_code != 200 or len(r.content) > max_bytes or len(r.content) < 500:
                return None
            data = r.content
            if ext == ".pdf" and not data.startswith(b"%PDF-"):
                return None
            if ext == ".zip" and not data.startswith(b"PK\x03\x04"):
                return None
            cache_path.write_bytes(data)
            return data
        except Exception:
            if attempt == 0:
                continue
            return None
    return None


def pick_primary_pdf_from_zip(zip_bytes: bytes) -> tuple[str, bytes] | None:
    try:
        with zipfile.ZipFile(io.BytesIO(zip_bytes)) as zf:
            pdfs = [
                info
                for info in zf.infolist()
                if not info.is_dir()
                and info.filename.lower().endswith(".pdf")
                and ".." not in info.filename
                and info.file_size > 2000
                and info.file_size <= MAX_PDF_BYTES
            ]
            if not pdfs:
                return None
            # Prefer Set 1 / main series (often ending in _1 or shortest or first sorted)
            pdfs.sort(key=lambda i: (0 if re.search(r"[-_ ]1\.pdf$", i.filename.lower()) else 1, i.filename.lower()))
            chosen = pdfs[0]
            data = zf.read(chosen.filename)
            if not data.startswith(b"%PDF-"):
                return None
            return chosen.filename, data
    except Exception:
        return None


def assess_text_quality(text: str, medium: str) -> tuple[float, bool]:
    if not text or len(text.strip()) < 15:
        return 0.45, True
    if medium == "Hindi":
        # Check Devanagari ratio and common legacy-font corruption signals (e.g. 'ण' replacing 'ि', 'र्' artifacts)
        dev_chars = sum(1 for c in text if "\u0900" <= c <= "\u097f")
        latin_noise = sum(1 for c in text if c in "\ufffd")
        if dev_chars < 5:
            return 0.52, True
        # Legacy KrutiDev/Chanakya mapped PDFs often show high frequency of 'ण' before consonants or 'ां'
        weird_n = text.count("ण") / max(1, dev_chars)
        if latin_noise > 0 or weird_n > 0.08:
            return 0.68, True
        return 0.94, False
    # English PDF check
    replacement = text.count("\ufffd")
    alpha = sum(1 for c in text if c.isalpha())
    if alpha < 12 or replacement > 2:
        return 0.58, True
    return 0.97, False


def classify_question_type(text: str, marks: int) -> str:
    low = text.lower()
    if "assertion" in low and "reason" in low:
        return "Assertion-Reason"
    if "read the following" in low or "case-based" in low or "source-based" in low or "passage" in low:
        return "Case-Based"
    if marks == 1 and (
        re.search(r"\n\s*\(?[aA]\)|^[aA]\.", text, re.M)
        or "which of the following" in low
        or "identify the correct" in low
        or "निम्नलिखित में से" in text
    ):
        return "MCQ"
    if marks == 1:
        return "Very Short Answer"
    if marks == 2:
        return "Short Answer"
    if marks == 3:
        return "Short Answer"
    if marks == 4:
        return "Case-Based"
    if marks >= 5:
        return "Long Answer"
    return "Competency-Based"


def map_to_chapter_and_topic(
    question_text: str,
    subject: dict[str, Any],
) -> tuple[str, str, str, str, bool]:
    """Map question text to the closest 2026-27 chapter & topic."""
    q_low = question_text.lower()
    best_score = 0
    best_ch = subject["chapters"][0] if subject["chapters"] else None
    best_topic = best_ch["topics"][0]["nameEn"] if best_ch and best_ch["topics"] else subject["name"]
    best_topic_id = best_ch["topics"][0]["id"] if best_ch and best_ch["topics"] else f"{subject['id']}-core"

    for ch in subject["chapters"]:
        score = 0
        if ch["nameEn"].lower() in q_low:
            score += 6
        if ch["nameHi"] and ch["nameHi"] in question_text:
            score += 6
        matched_t = None
        matched_t_score = 0
        for t in ch["topics"]:
            ts = 0
            if t["nameEn"].lower() in q_low:
                ts += 5
            if t["nameHi"] and t["nameHi"] in question_text:
                ts += 5
            for kw in t["keywords"]:
                if len(kw) >= 3 and kw in q_low:
                    ts += 3
            if ts > matched_t_score:
                matched_t_score = ts
                matched_t = t
        score += matched_t_score
        if score > best_score:
            best_score = score
            best_ch = ch
            if matched_t:
                best_topic = matched_t["nameEn"]
                best_topic_id = matched_t["id"]
            elif ch["topics"]:
                best_topic = ch["topics"][0]["nameEn"]
                best_topic_id = ch["topics"][0]["id"]

    if not best_ch:
        return f"{subject['id']}-ch1", subject["name"], best_topic, best_topic_id, True

    aligned = best_ch["syllabusStatus"] != "removed_from_2026_27"
    return best_ch["id"], best_ch["nameEn"], best_topic, best_topic_id, aligned


def parse_marking_scheme_pdf(pdf_bytes: bytes) -> dict[str, str]:
    """Extract questionNumber -> official answer text from an official CBSE marking scheme PDF."""
    answers: dict[str, str] = {}
    try:
        with pdfplumber.open(io.BytesIO(pdf_bytes)) as pdf:
            full_lines: list[str] = []
            for page in pdf.pages[:25]:
                txt = page.extract_text() or ""
                for line in txt.splitlines():
                    full_lines.append(line.strip())

        cur_q: str | None = None
        buf: list[str] = []
        q_start_re = re.compile(r"^(?:Q\.?\s*)?(\d{1,2})\s*[\.\):]?\s+(.+)$")
        for line in full_lines:
            if not line or re.match(r"^(Page|SECTION|Section|MARKING SCHEME|Code no)", line, re.I):
                continue
            m = q_start_re.match(line)
            if m and int(m.group(1)) <= 45:
                if cur_q and buf:
                    answers[cur_q] = " ".join(buf).strip()[:1200]
                cur_q = f"Q{m.group(1)}"
                buf = [m.group(2)]
            elif cur_q:
                buf.append(line)
        if cur_q and buf:
            answers[cur_q] = " ".join(buf).strip()[:1200]
    except Exception:
        pass
    return answers


def extract_questions_from_pdf(
    pdf_bytes: bytes,
    doc: dict[str, Any],
    subject: dict[str, Any],
    ms_answers: dict[str, str],
    ms_doc_id: str | None,
) -> tuple[list[dict[str, Any]], int, str]:
    """
    Extract real questions + normalized bounding boxes (0..1) from an official CBSE PDF.
    """
    questions: list[dict[str, Any]] = []
    page_count = 0
    low_conf_count = 0
    current_section = "Section A"
    seen_qnums: set[str] = set()

    q_line_re = re.compile(r"^(?:Q\.?\s*)?(\d{1,2})\s*[\.\)]?\s*(.*)$")
    marks_end_re = re.compile(r"(?:\[|\s)([1-6])(?:\]|\s*marks?)?$", re.I)

    try:
        with pdfplumber.open(io.BytesIO(pdf_bytes)) as pdf:
            page_count = len(pdf.pages)
            active_q: dict[str, Any] | None = None

            def finalize_active() -> None:
                nonlocal low_conf_count
                if not active_q:
                    return
                qtext = " ".join(active_q["lines"]).strip()
                if len(qtext) < 18:
                    return
                # Skip general instructions / headers accidentally matched
                if any(
                    bad in qtext.lower()[:70]
                    for bad in ["general instructions", "this question paper consists", "time allowed", "maximum marks", "roll no"]
                ):
                    return

                marks = active_q["marks"]
                if marks <= 0:
                    marks = 1 if len(qtext) < 180 else (2 if len(qtext) < 320 else 3)

                conf, needs_review = assess_text_quality(qtext, doc["medium"])
                if needs_review:
                    low_conf_count += 1

                ch_id, ch_name, topic_name, topic_id, aligned = map_to_chapter_and_topic(qtext, subject)
                qtype = classify_question_type(qtext, marks)

                qnum = active_q["qnum"]
                qid = f"{doc['documentId']}-{qnum.lower()}"
                # Clamp normalized bounding box to [0, 1]
                pw = max(1.0, active_q["pw"])
                ph = max(1.0, active_q["ph"])
                x0 = max(0.02, min(0.85, (active_q["x0"] - 8) / pw))
                y0 = max(0.02, min(0.92, (active_q["top"] - 6) / ph))
                x1 = max(x0 + 0.12, min(0.97, (active_q["x1"] + 8) / pw))
                y1 = max(y0 + 0.035, min(0.96, (active_q["bottom"] + 8) / ph))

                exam_type_label = {
                    "main_board_paper": "Main Board",
                    "compartment_paper": "Compartment",
                    "second_board_paper": "Second Board",
                    "official_sample_paper": "Official SQP",
                    "official_question_bank": "Official Question Bank",
                }.get(doc["examinationType"], "Main Board")

                ms_text = ms_answers.get(qnum)
                official_answer = None
                if ms_text:
                    official_answer = {
                        "questionId": qid,
                        "sourceType": "official_marking_scheme",
                        "markingSchemeDocumentId": ms_doc_id,
                        "officialPoints": [p.strip() for p in re.split(r"(?:\s*\([ivx]+\)\s*|\.\s+)", ms_text) if len(p.strip()) > 6][:4],
                        "answerText": ms_text,
                        "stepByStepExplanation": ms_text,
                        "verificationLabel": "Official CBSE Marking Scheme",
                        "language": doc["medium"] if doc["medium"] in ("English", "Hindi") else "English",
                    }

                questions.append(
                    {
                        "id": qid,
                        "classLevel": doc["classLevel"],
                        "subjectId": doc["subjectId"],
                        "subjectName": doc["subjectName"],
                        "medium": doc["medium"] if doc["medium"] in ("English", "Hindi") else "English",
                        "year": doc["examinationYear"],
                        "examType": exam_type_label,
                        "paperCode": doc.get("setOrPaperCode") or doc["documentId"],
                        "section": active_q["section"],
                        "questionNumber": qnum,
                        "subQuestion": None,
                        "questionText": qtext[:1400],
                        "marks": marks,
                        "chapterId": ch_id,
                        "chapter": ch_name,
                        "topic": topic_name,
                        "questionType": qtype,
                        "sourceDocumentId": doc["documentId"],
                        "sourcePage": active_q["page"],
                        "sourceVerification": doc["verificationStatus"],
                        "ocrConfidence": conf,
                        "needsManualReview": needs_review,
                        "answerStatus": "official_matched" if official_answer else "pending",
                        "sharedConceptId": topic_id,
                        "syllabusAligned2027": aligned,
                        "location": {
                            "documentId": doc["documentId"],
                            "pageNumber": active_q["page"],
                            "questionId": qid,
                            "x": round(x0, 4),
                            "y": round(y0, 4),
                            "width": round(x1 - x0, 4),
                            "height": round(y1 - y0, 4),
                            "sourceMethod": "pdf_text_coords",
                            "detectionConfidence": conf,
                        },
                        "officialAnswer": official_answer,
                    }
                )

            for p_idx, page in enumerate(pdf.pages):
                pnum = p_idx + 1
                pw = float(page.width or 595.0)
                ph = float(page.height or 842.0)
                words = page.extract_words(keep_blank_chars=False, y_tolerance=3, x_tolerance=3) or []
                if not words:
                    continue

                # Group words into visual lines by top coordinate
                lines: list[dict[str, Any]] = []
                words.sort(key=lambda w: (round(w["top"] / 4.0) * 4, w["x0"]))
                for w in words:
                    if not lines or abs(w["top"] - lines[-1]["top"]) > 5.5:
                        lines.append(
                            {
                                "text": w["text"],
                                "x0": w["x0"],
                                "x1": w["x1"],
                                "top": w["top"],
                                "bottom": w["bottom"],
                            }
                        )
                    else:
                        lines[-1]["text"] += " " + w["text"]
                        lines[-1]["x0"] = min(lines[-1]["x0"], w["x0"])
                        lines[-1]["x1"] = max(lines[-1]["x1"], w["x1"])
                        lines[-1]["bottom"] = max(lines[-1]["bottom"], w["bottom"])

                for ln in lines:
                    text = ln["text"].strip()
                    if not text:
                        continue
                    sec_m = re.match(r"^(Section|SECTION|खंड)\s*[-–:]?\s*([A-Eक-ङ])", text)
                    if sec_m:
                        current_section = f"Section {sec_m.group(2)}"
                        continue

                    qm = q_line_re.match(text)
                    if qm:
                        num = int(qm.group(1))
                        qkey = f"Q{num}"
                        # New question starts if 1..42 and near left margin & not already seen
                        if 1 <= num <= 42 and ln["x0"] < pw * 0.25 and qkey not in seen_qnums:
                            body = qm.group(2).strip()
                            # Avoid matching standalone page numbers or bare numbers without body unless marks digit (e.g. "1. 1" in Hindi SQPs)
                            if not body and "." not in text and ")" not in text:
                                continue
                            finalize_active()
                            seen_qnums.add(qkey)
                            mm = marks_end_re.search(body)
                            detected_marks = int(mm.group(1)) if mm else 0
                            if mm and body.endswith(mm.group(0)):
                                body = body[: mm.start()].strip()
                            if body.isdigit() and int(body) <= 6:
                                detected_marks = int(body)
                                body = ""
                            active_q = {
                                "qnum": qkey,
                                "page": pnum,
                                "pw": pw,
                                "ph": ph,
                                "x0": ln["x0"],
                                "x1": ln["x1"],
                                "top": ln["top"],
                                "bottom": ln["bottom"],
                                "section": current_section,
                                "marks": detected_marks,
                                "lines": [body] if body else [],
                            }
                            continue

                    if active_q and active_q["page"] == pnum:
                        # Stop expanding active_q if page footer/P.T.O.
                        if re.match(r"^(\*?\s*P\.T\.O\.|Page \d+|^\d+\s*\|\s*Page)", text, re.I):
                            continue
                        if len(active_q["lines"]) < 14:
                            active_q["lines"].append(text)
                            active_q["x0"] = min(active_q["x0"], ln["x0"])
                            active_q["x1"] = max(active_q["x1"], ln["x1"])
                            active_q["bottom"] = max(active_q["bottom"], ln["bottom"])

            finalize_active()

    except Exception as exc:
        print(f"[WARN] PDF parse error for {doc['documentId']}: {exc}", file=sys.stderr)
        return [], page_count, "failed"

    ocr_status = "low_confidence_review" if low_conf_count > 0 else "not_needed"
    if not questions and page_count > 0:
        ocr_status = "low_confidence_review"
    return questions, page_count, ocr_status


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    subjects = load_curriculum_chapters()
    print(f"Loaded {len(subjects)} curriculum subjects from curriculum-2027.ts")

    resources = discover_all_resources(subjects)
    print(f"Discovered {len(resources)} official CBSE resources across cbse.gov.in & cbseacademic.nic.in")

    # Index marking schemes by (classLevel, subjectId, examinationYear, examinationType_group)
    ms_lookup: dict[tuple[str, str, int, str], dict[str, Any]] = {}
    for res in resources:
        if res["examinationType"] == "official_marking_scheme":
            group = "sqp" if "cbseacademic.nic.in" in res["originalSourceUrl"] else "board"
            key = (res["classLevel"], res["subjectId"], res["examinationYear"], group)
            ms_lookup.setdefault(key, res)

    # Select priority papers to download and extract real questions from:
    # - Official SQPs (2022-27, English & Hindi) for core Class 10 & Class 12 subjects (fast ~1MB PDFs)
    # - All already-cached Main Board ZIPs + c10-science & c12-physics Main Board (2022-2026)
    SQP_CORE_SUBJECTS = {
        "c10-science",
        "c10-math-standard",
        "c10-social-science",
        "c10-english-ll",
        "c10-hindi-a",
        "c12-physics",
        "c12-chemistry",
        "c12-math",
        "c12-biology",
        "c12-economics",
        "c12-accountancy",
        "c12-cs",
    }
    BOARD_DEEP_SUBJECTS = {
        "c12-physics",
    }
    to_ingest: list[dict[str, Any]] = []
    for res in resources:
        if res["subjectId"] not in PRIORITY_INGEST_SUBJECTS:
            continue
        if res["examinationType"] == "official_sample_paper":
            if res["subjectId"] in SQP_CORE_SUBJECTS and res["examinationYear"] >= 2022:
                to_ingest.append(res)
        elif res["examinationType"] == "main_board_paper":
            dl_url = res.get("downloadUrl") or ""
            key = hashlib.sha256(dl_url.encode()).hexdigest()[:20]
            ext = ".zip" if dl_url.lower().endswith(".zip") else ".pdf"
            is_cached = (CACHE_DIR / f"{key}{ext}").exists()
            if res["subjectId"] in BOARD_DEEP_SUBJECTS or is_cached:
                to_ingest.append(res)

    print(f"Selected {len(to_ingest)} official papers (Main Board + SQP across Class 10 & 12) for real PDF download & extraction...", flush=True)

    # Pre-download papers + linked marking schemes concurrently so network I/O finishes quickly
    urls_to_fetch: dict[str, int] = {}
    for res in to_ingest:
        if res.get("downloadUrl"):
            urls_to_fetch[res["downloadUrl"]] = MAX_ZIP_BYTES if res["fileFormat"] == "zip" else MAX_PDF_BYTES
        group = "sqp" if "cbseacademic.nic.in" in res["originalSourceUrl"] else "board"
        ms_res = ms_lookup.get((res["classLevel"], res["subjectId"], res["examinationYear"], group))
        if ms_res and ms_res.get("downloadUrl"):
            urls_to_fetch[ms_res["downloadUrl"]] = MAX_ZIP_BYTES if ms_res["fileFormat"] == "zip" else MAX_PDF_BYTES

    print(f"Prefetching {len(urls_to_fetch)} unique official PDF/ZIP files with 4 workers...", flush=True)
    with ThreadPoolExecutor(max_workers=4) as pool:
        futs = [pool.submit(download_cached, u, mb) for u, mb in urls_to_fetch.items()]
        done_cnt = 0
        for fut in as_completed(futs):
            done_cnt += 1
            if done_cnt % 25 == 0 or done_cnt == len(futs):
                print(f"  Prefetched {done_cnt}/{len(futs)}", flush=True)

    all_questions: list[dict[str, Any]] = []
    ms_cache: dict[str, dict[str, str]] = {}
    seen_hashes: set[str] = set()

    for idx, res in enumerate(to_ingest, 1):
        dl_url = res.get("downloadUrl")
        if not dl_url:
            continue
        raw = download_cached(dl_url, MAX_ZIP_BYTES if res["fileFormat"] == "zip" else MAX_PDF_BYTES)
        if not raw:
            res["processingStatus"] = "unavailable"
            continue

        pdf_bytes: bytes | None = None
        if res["fileFormat"] == "zip":
            picked = pick_primary_pdf_from_zip(raw)
            if not picked:
                res["processingStatus"] = "failed"
                continue
            entry_name, pdf_bytes = picked
            res["zipEntryPath"] = entry_name
        else:
            pdf_bytes = raw

        content_hash = hashlib.sha256(pdf_bytes).hexdigest()
        if content_hash in seen_hashes:
            res["contentHash"] = content_hash
            res["processingStatus"] = "parsed"
            continue
        seen_hashes.add(content_hash)

        res["contentHash"] = content_hash
        res["fileSizeBytes"] = len(pdf_bytes)

        # Fetch & parse matching official marking scheme if available
        group = "sqp" if "cbseacademic.nic.in" in res["originalSourceUrl"] else "board"
        ms_res = ms_lookup.get((res["classLevel"], res["subjectId"], res["examinationYear"], group))
        ms_answers: dict[str, str] = {}
        ms_doc_id: str | None = None
        if ms_res:
            ms_doc_id = ms_res["documentId"]
            res["linkedMarkingSchemeId"] = ms_doc_id
            if ms_doc_id not in ms_cache:
                ms_raw = download_cached(
                    ms_res["downloadUrl"],
                    MAX_ZIP_BYTES if ms_res["fileFormat"] == "zip" else MAX_PDF_BYTES,
                )
                if ms_raw:
                    ms_pdf = ms_raw
                    if ms_res["fileFormat"] == "zip":
                        ms_picked = pick_primary_pdf_from_zip(ms_raw)
                        if ms_picked:
                            ms_res["zipEntryPath"] = ms_picked[0]
                            ms_pdf = ms_picked[1]
                        else:
                            ms_pdf = b""
                    if ms_pdf:
                        ms_res["contentHash"] = hashlib.sha256(ms_pdf).hexdigest()
                        ms_res["fileSizeBytes"] = len(ms_pdf)
                        ms_res["processingStatus"] = "parsed"
                        ms_res["ocrStatus"] = "not_needed"
                        ms_cache[ms_doc_id] = parse_marking_scheme_pdf(ms_pdf)
            ms_answers = ms_cache.get(ms_doc_id, {})

        extracted, pcount, ocr_st = extract_questions_from_pdf(
            pdf_bytes, res, subjects[res["subjectId"]], ms_answers, ms_doc_id
        )
        res["pageCount"] = pcount
        res["ocrStatus"] = ocr_st
        res["processingStatus"] = "parsed" if extracted else "downloaded"
        if not extracted:
            res["verificationStatus"] = "official_cbse_incomplete"
        all_questions.extend(extracted)
        if idx % 10 == 0 or idx == len(to_ingest):
            print(f"  [{idx}/{len(to_ingest)}] {res['documentId']}: {len(extracted)} questions, {pcount} pages")

    # Compute repeatYears across questions sharing the same sharedConceptId within the same subject & class
    concept_years: dict[tuple[str, str], set[int]] = defaultdict(set)
    for q in all_questions:
        if q["examType"] == "Main Board":
            concept_years[(q["subjectId"], q["sharedConceptId"])].add(q["year"])
    for q in all_questions:
        yrs = sorted(concept_years.get((q["subjectId"], q["sharedConceptId"]), set()))
        q["repeatYears"] = yrs

    # Build transparent coverage summary per subject
    coverage: list[dict[str, Any]] = []
    for sid, subj in subjects.items():
        sub_res = [r for r in resources if r["subjectId"] == sid]
        main_yrs = sorted({r["examinationYear"] for r in sub_res if r["examinationType"] == "main_board_paper"})
        comp_yrs = sorted({r["examinationYear"] for r in sub_res if r["examinationType"] == "compartment_paper"})
        sec_yrs = sorted({r["examinationYear"] for r in sub_res if r["examinationType"] == "second_board_paper"})
        sqp_yrs = sorted({r["examinationYear"] for r in sub_res if r["examinationType"] == "official_sample_paper"})
        ms_cnt = sum(1 for r in sub_res if r["examinationType"] == "official_marking_scheme")
        coverage.append(
            {
                "classLevel": subj["classLevel"],
                "subjectId": sid,
                "subjectName": subj["name"],
                "totalDocuments": len(sub_res),
                "verifiedOfficialCount": sum(1 for r in sub_res if r["verificationStatus"] == "official_cbse_verified"),
                "mainBoardYears": main_yrs,
                "compartmentYears": comp_yrs,
                "secondBoardYears": sec_yrs,
                "sqpYears": sqp_yrs,
                "markingSchemeCount": ms_cnt,
                "targetWindowNote": "Target CBSE Board window: February 2027 (official 2027 date sheet pending publication).",
                "missingYearsNote": (
                    f"Official CBSE public archive currently provides Main Board papers for {main_yrs or 'none discovered'} "
                    f"and SQPs for {sqp_yrs or 'none discovered'}. Board papers prior to 2022 are not published on cbse.gov.in and are recorded as unavailable rather than fabricated."
                ),
            }
        )

    (OUT_DIR / "resources.json").write_text(json.dumps(resources, ensure_ascii=False, indent=2), encoding="utf-8")
    (OUT_DIR / "questions.json").write_text(json.dumps(all_questions, ensure_ascii=False, indent=2), encoding="utf-8")
    (OUT_DIR / "coverage.json").write_text(json.dumps(coverage, ensure_ascii=False, indent=2), encoding="utf-8")

    print(f"\nDONE! Saved:")
    print(f"  resources.json -> {len(resources)} official CBSE resources")
    print(f"  questions.json -> {len(all_questions)} extracted questions with PDF bounding boxes")
    print(f"  coverage.json  -> {len(coverage)} subject coverage records")


if __name__ == "__main__":
    main()
