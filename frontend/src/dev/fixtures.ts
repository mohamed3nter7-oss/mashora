// Development-only sample data for /__dev/preview. Fictional case; never shipped
// (the route and this module are excluded from production builds).
import type { CaseDocument, CaseEvent, CaseRow, Citation, RunRow, SummaryClaim } from "@/lib/types";

export const DEV_CASE_ID = "00000000-0000-4000-8000-00000000ca5e";
const RUN_SUMMARY = "00000000-0000-4000-8000-0000000005a1";
const RUN_TIMELINE = "00000000-0000-4000-8000-0000000007a1";
const DOC_POLICE = "00000000-0000-4000-8000-00000000d0c1";
const DOC_PROSEC = "00000000-0000-4000-8000-00000000d0c2";
const DOC_LAB = "00000000-0000-4000-8000-00000000d0c3";
const DOC_NEW = "00000000-0000-4000-8000-00000000d0c4";
const DOC_PROC = "00000000-0000-4000-8000-00000000d0c5";
const DOC_FAIL = "00000000-0000-4000-8000-00000000d0c6";

const now = Date.now();
const ago = (minutes: number) => new Date(now - minutes * 60_000).toISOString();

export const devCase: CaseRow = {
  id: DEV_CASE_ID,
  title: "قضية حيازة مواد مخدرة – المتهم س.",
  case_number: "١٢٣٤ لسنة ٢٠٢٦ جنح",
  court: "محكمة جنح مدينة نصر",
  description: null,
  status: "active",
  created_at: ago(60 * 24 * 10),
  updated_at: ago(60),
  archived_at: null,
};

function doc(id: string, name: string, extra: Partial<CaseDocument>): CaseDocument {
  return {
    id,
    case_id: DEV_CASE_ID,
    file_name: name,
    mime_type: "application/pdf",
    size_bytes: 1_250_000,
    sha256: null,
    status: "ready",
    status_message: null,
    error_kind: null,
    attempt: 1,
    page_count: 12,
    pages_done: 12,
    pages_flagged: 0,
    uploaded_at: ago(60 * 24 * 5),
    processed_at: ago(60 * 24 * 5),
    ...extra,
  };
}

export const devDocuments: CaseDocument[] = [
  doc(DOC_NEW, "مذكرة الدفاع الأولى.pdf", { uploaded_at: ago(30), page_count: 4, pages_done: 4 }),
  doc(DOC_PROC, "صورة تحقيقات النيابة – الجزء الثاني.pdf", {
    status: "processing",
    page_count: 20,
    pages_done: 7,
    uploaded_at: ago(10),
  }),
  doc(DOC_FAIL, "صورة ضوئية لأمر الإحالة.jpg", {
    status: "failed",
    mime_type: "image/jpeg",
    page_count: 1,
    pages_done: 0,
    uploaded_at: ago(20),
  }),
  doc(DOC_POLICE, "محضر الضبط والتفتيش.pdf", { page_count: 3, pages_done: 3 }),
  doc(DOC_PROSEC, "تحقيقات النيابة العامة.pdf", { status: "needs_review", page_count: 3, pages_done: 3, pages_flagged: 2 }),
  doc(DOC_LAB, "تقرير المعمل الكيماوي.pdf", { page_count: 2, pages_done: 2 }),
];

function run(id: string, task: RunRow["task_type"], extra: Partial<RunRow>): RunRow {
  return {
    id,
    case_id: DEV_CASE_ID,
    task_type: task,
    status: "succeeded",
    progress: 100,
    attempt: 1,
    error_code: null,
    error_message: null,
    error_kind: null,
    params: {},
    parent_run_id: null,
    created_at: ago(60 * 24 * 2),
    started_at: ago(60 * 24 * 2),
    finished_at: ago(60 * 24 * 2 - 3),
    duration_ms: 180_000,
    ...extra,
  };
}

export const devRuns: RunRow[] = [
  run(RUN_SUMMARY, "summary", {}),
  run(RUN_TIMELINE, "timeline", {}),
];

export const devRunCards: RunRow[] = [
  run("00000000-0000-4000-8000-0000000000a1", "summary", { status: "queued", progress: 0, started_at: null, created_at: ago(1) }),
  run("00000000-0000-4000-8000-0000000000a2", "summary", { status: "running", progress: 45, started_at: ago(2) }),
  run("00000000-0000-4000-8000-0000000000a3", "timeline", {
    status: "failed",
    attempt: 2,
    error_code: "dispatch_failed",
    error_message: "The AI service could not be reached. Use Retry to try again.",
  }),
];

let citeSeq = 0;
function cite(owner: { claim?: string; event?: string }, docId: string, file: string, page: number, excerpt: string): Citation {
  citeSeq += 1;
  return {
    id: `00000000-0000-4000-8000-${String(citeSeq).padStart(12, "0")}`,
    run_id: owner.claim ? RUN_SUMMARY : RUN_TIMELINE,
    kind: "document",
    event_id: owner.event ?? null,
    summary_claim_id: owner.claim ?? null,
    document_id: docId,
    page_number: page,
    file_name: file,
    legal_source_id: null,
    note_id: null,
    quoted_excerpt: excerpt,
  };
}

function claim(
  id: string,
  section: SummaryClaim["section"],
  ordinal: number,
  text: string,
  extra: Partial<SummaryClaim> = {},
): SummaryClaim {
  return {
    id: `00000000-0000-4000-8000-0000000c${id.padStart(4, "0")}`,
    summary_id: "00000000-0000-4000-8000-00000000c0de",
    section,
    ordinal,
    claim_text: text,
    data: {},
    edited_text: null,
    review_status: "ai_extracted",
    review_flags: [],
    ...extra,
  };
}

export const devSummary = {
  overview:
    "تتعلق القضية بضبط المتهم (س.) بتاريخ ١٢ مارس ٢٠٢٦ أثناء تفتيش سيارته بكمين مروري، وبحوزته كمية من مادة يُشتبه في أنها مخدرة. أُحيل المتهم إلى النيابة العامة التي أمرت بحبسه احتياطيًا، ثم جُدد الحبس مرتين قبل إحالة الدعوى إلى محكمة الجنح.",
  claims: [
    claim("1", "parties", 0, "المتهم الأول، ضُبط بالسيارة وأنكر علمه بالمضبوطات.", { data: { role: "accused", name: "س. م. ع." } }),
    claim("2", "parties", 1, "محرر محضر الضبط ورئيس قوة الكمين.", { data: { role: "arresting_officer", name: "النقيب ح. ر." } }),
    claim("3", "parties", 2, "شاهد الإثبات الثاني، أحد أفراد القوة.", {
      data: { role: "witness", name: "أمين الشرطة ك. ف." },
      review_flags: ["handwritten_source"],
    }),
    claim("4", "parties", 3, "باشرت التحقيق وأمرت بالحبس الاحتياطي.", { data: { role: "prosecutor", name: "نيابة مدينة نصر" } }),
    claim("5", "facts", 0, "استوقف الكمين سيارة المتهم للاشتباه، وعُثر بعد تفتيشها على لفافة تحتوي على مادة داكنة اللون.", {
      edited_text:
        "استوقف الكمين سيارة المتهم للاشتباه، وعُثر بعد تفتيشها على لفافة تحتوي على مادة داكنة اللون. (لم يُذكر في المحضر إذن النيابة بالتفتيش.)",
    }),
    claim("6", "facts", 1, "أنكر المتهم في تحقيقات النيابة صلته بالمضبوطات وقرر أن السيارة مملوكة لشقيقه.", {
      review_flags: ["low_ocr_quality"],
    }),
    claim("7", "facts", 2, "قرر الضابط أن المتهم حاول الفرار عند الاستيقاف.", { review_flags: ["no_citation"] }),
    claim("8", "charges", 0, "حيازة جوهر مخدر بقصد التعاطي – المادة ٣٧ من القانون ١٨٢ لسنة ١٩٦٠."),
    claim("9", "dates", 0, "تاريخ الضبط: ١٢ مارس ٢٠٢٦، الساعة الحادية عشرة مساءً تقريبًا."),
    claim("10", "places", 0, "كمين طريق النصر أمام مدخل المنطقة السادسة."),
    claim("11", "amounts", 0, "لفافة وزنها ٣٫٢ جرام قائم، ومبلغ ٤٥٠ جنيهًا وهاتف محمول."),
  ],
};

const C = devSummary.claims;
export const devSummaryCitations: Citation[] = [
  cite({ claim: C[0].id }, DOC_PROSEC, "تحقيقات النيابة العامة.pdf", 1, "سُئل المتهم فأنكر ما نُسب إليه"),
  cite({ claim: C[1].id }, DOC_POLICE, "محضر الضبط والتفتيش.pdf", 1, "أنا النقيب ح. ر. رئيس قوة الكمين"),
  cite({ claim: C[2].id }, DOC_POLICE, "محضر الضبط والتفتيش.pdf", 2, "وبسؤال أمين الشرطة ك. ف. شهد بأنه"),
  cite({ claim: C[3].id }, DOC_PROSEC, "تحقيقات النيابة العامة.pdf", 3, "أمرنا بحبس المتهم أربعة أيام احتياطيًا"),
  cite({ claim: C[4].id }, DOC_POLICE, "محضر الضبط والتفتيش.pdf", 1, "وبتفتيش السيارة عثرنا على لفافة"),
  cite({ claim: C[4].id }, DOC_LAB, "تقرير المعمل الكيماوي.pdf", 1, "اللفافة تحتوي على مادة داكنة"),
  cite({ claim: C[5].id }, DOC_PROSEC, "تحقيقات النيابة العامة.pdf", 2, "السيارة دي بتاعة أخويا"),
  cite({ claim: C[7].id }, DOC_PROSEC, "تحقيقات النيابة العامة.pdf", 3, "بتهمة حيازة جوهر مخدر بقصد التعاطي"),
  cite({ claim: C[8].id }, DOC_POLICE, "محضر الضبط والتفتيش.pdf", 1, "إنه في يوم ١٢ / ٣ / ٢٠٢٦ الساعة ١١ مساءً"),
  cite({ claim: C[9].id }, DOC_POLICE, "محضر الضبط والتفتيش.pdf", 1, "بكمين طريق النصر"),
  cite({ claim: C[10].id }, DOC_LAB, "تقرير المعمل الكيماوي.pdf", 2, "الوزن القائم ٣٫٢ جرام"),
];

export const devSummaryDocuments = [
  { document_id: DOC_PROSEC, file_name: "تحقيقات النيابة العامة.pdf" },
  { document_id: DOC_LAB, file_name: "تقرير المعمل الكيماوي.pdf" },
  { document_id: DOC_POLICE, file_name: "محضر الضبط والتفتيش.pdf" },
];

function event(id: string, extra: Partial<CaseEvent> & Pick<CaseEvent, "event_type" | "title">): CaseEvent {
  return {
    id: `00000000-0000-4000-8000-0000000e${id.padStart(4, "0")}`,
    run_id: RUN_TIMELINE,
    parent_event_id: null,
    description: null,
    date_start: null,
    date_end: null,
    date_precision: "exact",
    date_text: null,
    detention_days: null,
    conflict_group: null,
    review_status: "ai_extracted",
    review_flags: [],
    ...extra,
  };
}

const CONFLICT = "00000000-0000-4000-8000-00000000c0f1";
const ORDER = "00000000-0000-4000-8000-0000000e0005";

export const devEvents: CaseEvent[] = [
  event("1", {
    event_type: "arrest",
    title: "القبض على المتهم في كمين طريق النصر",
    description: "استوقفت القوة سيارة المتهم للاشتباه وأُلقي القبض عليه.",
    date_start: "2026-03-12",
    date_text: "١٢ / ٣ / ٢٠٢٦ الساعة ١١ مساءً",
    review_status: "confirmed",
    conflict_group: CONFLICT,
  }),
  event("2", {
    event_type: "arrest",
    title: "القبض على المتهم (رواية المتهم)",
    description: "قرر المتهم في التحقيقات أنه قُبض عليه من منزله قبل يوم من التاريخ المثبت بالمحضر.",
    date_start: "2026-03-11",
    date_text: "يوم الأربعاء اللي قبلها",
    review_status: "needs_review",
    review_flags: ["conflicting_date"],
    conflict_group: CONFLICT,
  }),
  event("3", {
    event_type: "search",
    title: "تفتيش السيارة وضبط اللفافة",
    date_start: "2026-03-12",
    description: "عُثر على لفافة بدرج السيارة ومبلغ ٤٥٠ جنيهًا.",
  }),
  event("4", {
    event_type: "prosecution_interrogation",
    title: "استجواب المتهم أمام النيابة",
    date_start: "2026-03-13",
    review_flags: ["low_ocr_quality"],
    review_status: "needs_review",
  }),
  event("5", {
    event_type: "detention_order",
    title: "أمر بالحبس الاحتياطي أربعة أيام",
    date_start: "2026-03-13",
    detention_days: 4,
  }),
  event("6", {
    event_type: "detention_renewal",
    title: "تجديد الحبس ١٥ يومًا",
    date_start: "2026-03-17",
    detention_days: 15,
    parent_event_id: ORDER,
  }),
  event("7", {
    event_type: "detention_renewal",
    title: "تجديد الحبس ١٥ يومًا أخرى",
    date_start: "2026-04-01",
    detention_days: 15,
    parent_event_id: ORDER,
    review_flags: ["handwritten_source"],
  }),
  event("8", {
    event_type: "forensic_report",
    title: "ورود تقرير المعمل الكيماوي",
    date_start: "2026-03-01",
    date_precision: "month",
    date_text: "مارس ٢٠٢٦",
  }),
  event("9", {
    event_type: "referral",
    title: "إحالة الدعوى إلى محكمة الجنح",
    date_start: "2026-04-20",
    date_precision: "approximate",
    date_text: "في أواخر أبريل تقريبًا",
  }),
  event("10", {
    event_type: "police_report",
    title: "تحرير محضر تحريات سابق عن المتهم",
    review_flags: ["ambiguous_date", "no_citation"],
    review_status: "needs_review",
    date_precision: "unknown",
    date_text: "في تاريخ سابق",
  }),
  event("11", {
    event_type: "other",
    title: "حدث مستخرج خطأً (مرفوض)",
    date_start: "2026-03-14",
    review_status: "rejected",
  }),
];

const E = (n: number) => devEvents[n - 1].id;
export const devTimelineCitations: Citation[] = [
  cite({ event: E(1) }, DOC_POLICE, "محضر الضبط والتفتيش.pdf", 1, "إنه في يوم ١٢ / ٣ / ٢٠٢٦ الساعة ١١ مساءً"),
  cite({ event: E(2) }, DOC_PROSEC, "تحقيقات النيابة العامة.pdf", 2, "قبضوا عليا من البيت يوم الأربعاء"),
  cite({ event: E(3) }, DOC_POLICE, "محضر الضبط والتفتيش.pdf", 1, "وبتفتيش السيارة عثرنا على لفافة"),
  cite({ event: E(4) }, DOC_PROSEC, "تحقيقات النيابة العامة.pdf", 1, "وبسؤال المتهم شفاهة"),
  cite({ event: E(5) }, DOC_PROSEC, "تحقيقات النيابة العامة.pdf", 3, "أمرنا بحبس المتهم أربعة أيام احتياطيًا"),
  cite({ event: E(6) }, DOC_PROSEC, "تحقيقات النيابة العامة.pdf", 3, "قررنا تجديد حبس المتهم خمسة عشر يومًا"),
  cite({ event: E(7) }, DOC_PROSEC, "تحقيقات النيابة العامة.pdf", 3, "تجديد حبس المتهم خمسة عشر يومًا أخرى"),
  cite({ event: E(8) }, DOC_LAB, "تقرير المعمل الكيماوي.pdf", 1, "ورد إلينا في شهر مارس"),
  cite({ event: E(9) }, DOC_PROSEC, "تحقيقات النيابة العامة.pdf", 3, "تُحال الأوراق إلى محكمة الجنح"),
  cite({ event: E(11) }, DOC_POLICE, "محضر الضبط والتفتيش.pdf", 2, "—"),
];

export const DEV_SAMPLE_DOC = DOC_POLICE;
export const DEV_SAMPLE_PDF_URL = "/node_modules/.dev-sample/sample.pdf";
