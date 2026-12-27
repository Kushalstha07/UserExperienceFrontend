/**
 * Curated Ward 7 / Suryabinayak workspace data, matching the Stitch
 * Staff Dashboard set. This is the demo dataset for the staff pages;
 * the backend phase will replace it with API data per signed-in scope.
 */

export interface QueueItem {
  id: string;
  codeLine: string;
  title: string;
  detail: string;
  dueLabel: string;
  dueKind: "today" | "overdue" | "date";
  actionLabel: string;
  href: string;
}

export const DASHBOARD_QUEUE: QueueItem[] = [
  {
    id: "q-rb4",
    codeLine: "SBM/2079/W7-014 · BILL RB-4",
    title: "Measurement for bill RB-4",
    detail: "Rs 18,40,000 claimed · submitted by contractor",
    dueLabel: "Today",
    dueKind: "today",
    actionLabel: "Review measurement →",
    href: "/staff/bills",
  },
  {
    id: "q-w3-note",
    codeLine: "SBM/2080/W3-221 · PROGRESS NOTE",
    title: "Ward 3 water main is 41 days behind",
    detail: "Engineer note required before the next bill",
    dueLabel: "Due 2082-02-12",
    dueKind: "overdue",
    actionLabel: "Add update →",
    href: "/dashboard",
  },
  {
    id: "q-114",
    codeLine: "Q-2082-114 · CITIZEN QUESTION",
    title: "\u201CWhen will the Chitapole footpath be repaired?\u201D",
    detail: "Asked by a Ward 7 resident · reply due today",
    dueLabel: "2082-02-09",
    dueKind: "date",
    actionLabel: "Draft reply →",
    href: "/staff/questions",
  },
  {
    id: "q-w11-comp",
    codeLine: "SBM/2080/W11-007 · COMPLETION",
    title: "Completion report ready to publish",
    detail: "School block rebuild · 96% disbursed",
    dueLabel: "2082-02-13",
    dueKind: "date",
    actionLabel: "Publish →",
    href: "/staff/documents",
  },
];

export interface MeasurementItem {
  name: string;
  unit: string;
  qty: number;
  rateRs: number;
}

export interface MeasurementBill {
  bill: string;
  code: string;
  contractTitle: string;
  claimedRs: number;
  dueLabel: string;
  dueKind: "today" | "overdue" | "date";
  items: MeasurementItem[];
  measured: boolean;
}

export const MEASUREMENT_BILLS: MeasurementBill[] = [
  {
    bill: "RB-4",
    code: "SBM/2079/W7-014",
    contractTitle: "Ward 7 road rehabilitation",
    claimedRs: 1840000,
    dueLabel: "due today",
    dueKind: "today",
    measured: true,
    items: [
      { name: "Asphalt wearing course", unit: "m²", qty: 1850, rateRs: 640 },
      { name: "Drainage pipes", unit: "m", qty: 320, rateRs: 1225 },
      { name: "Footpath concrete", unit: "m²", qty: 240, rateRs: 1100 },
    ],
  },
  {
    bill: "RB-2",
    code: "SBM/2080/W7-102",
    contractTitle: "Chitapole footpath construction",
    claimedRs: 962000,
    dueLabel: "due 2082-02-18",
    dueKind: "date",
    measured: true,
    items: [
      { name: "Footpath concrete", unit: "m²", qty: 430, rateRs: 1100 },
      { name: "Kerb stones", unit: "m", qty: 210, rateRs: 1800 },
      { name: "Trench excavation (lump sum)", unit: "LS", qty: 1, rateRs: 111000 },
    ],
  },
  {
    bill: "RB-1",
    code: "SBM/2081/W5-119",
    contractTitle: "Ward 5 drainage improvement",
    claimedRs: 1105000,
    dueLabel: "due 2082-02-21",
    dueKind: "date",
    measured: false,
    items: [
      { name: "Drain pipes", unit: "m", qty: 260, rateRs: 2700 },
      { name: "Inspection chambers (lump sum)", unit: "LS", qty: 1, rateRs: 403000 },
    ],
  },
];

export interface RecentMeasurement {
  date: string;
  code: string;
  bill: string;
  amountRs: number;
  enteredBy: string;
  status: "VERIFIED" | "DRAFT" | "ENTERED";
}

export const RECENT_MEASUREMENTS: RecentMeasurement[] = [
  { date: "2082-02-11", code: "SBM/2079/W7-014", bill: "RB-3", amountRs: 2793000, enteredBy: "S. Maharjan", status: "VERIFIED" },
  { date: "2082-02-06", code: "SBM/2080/W11-007", bill: "RB-2", amountRs: 4620000, enteredBy: "S. Maharjan", status: "VERIFIED" },
  { date: "2082-02-02", code: "SBM/2080/W3-221", bill: "RB-2", amountRs: 1248000, enteredBy: "A. KC", status: "DRAFT" },
];

export interface BillQueueItem {
  bill: string;
  code: string;
  contractTitle: string;
  claimedRs: number;
  measuredRs: number | null;
  retentionRs: number;
  voucher: string;
}

export const BILLS_QUEUE: BillQueueItem[] = [
  { bill: "RB-4", code: "SBM/2079/W7-014", contractTitle: "Ward 7 road rehabilitation", claimedRs: 1840000, measuredRs: 1840000, retentionRs: 92000, voucher: "VCH-2082-031" },
  { bill: "RB-2", code: "SBM/2080/W7-102", contractTitle: "Chitapole footpath construction", claimedRs: 962000, measuredRs: 940000, retentionRs: 47000, voucher: "VCH-2082-032" },
  { bill: "RB-1", code: "SBM/2081/W5-119", contractTitle: "Ward 5 drainage improvement", claimedRs: 1105000, measuredRs: null, retentionRs: 55250, voucher: "VCH-2082-033" },
];

export interface PaidBill {
  date: string;
  bill: string;
  code: string;
  amountRs: number;
  voucher: string;
  paidBy: string;
}

export const PAID_BILLS: PaidBill[] = [
  { date: "2082-02-08", bill: "RB-3", code: "SBM/2079/W7-014", amountRs: 2793000, voucher: "VCH-2082-009", paidBy: "Accounts Section" },
  { date: "2081-12-20", bill: "RB-2", code: "SBM/2079/W7-014", amountRs: 3845000, voucher: "VCH-2081-201", paidBy: "Accounts Section" },
  { date: "2081-10-15", bill: "RB-1", code: "SBM/2079/W7-014", amountRs: 4210000, voucher: "VCH-2081-114", paidBy: "Accounts Section" },
  { date: "2082-02-06", bill: "RB-2", code: "SBM/2080/W11-007", amountRs: 4620000, voucher: "VCH-2082-004", paidBy: "Accounts Section" },
];

export interface StaffDocument {
  id: string;
  title: string;
  code: string;
  contractLabel: string;
  kind: string;
  meta: string;
  addedBy: string;
  addedDate: string;
  visibility: "PUBLIC" | "DRAFT";
  fileName: string;
  pages: string;
  size: string;
}

export const DOCUMENTS: StaffDocument[] = [
  { id: "doc-1", title: "Agreement and rate analysis", code: "SBM/2079/W7-014", contractLabel: "Ward 7 road rehabilitation", kind: "Agreement", meta: "14 pp · PDF", addedBy: "Office of the CAO", addedDate: "2079-04-18", visibility: "PUBLIC", fileName: "agreement-sbm-2079-w7-014.pdf", pages: "14", size: "2.4 MB" },
  { id: "doc-2", title: "Measurement book MB-114", code: "SBM/2079/W7-014", contractLabel: "Ward 7 road rehabilitation", kind: "Measurement book", meta: "22 pp · PDF", addedBy: "S. Maharjan", addedDate: "2082-02-11", visibility: "PUBLIC", fileName: "mb-114-sbm-2079-w7-014.pdf", pages: "22", size: "3.1 MB" },
  { id: "doc-3", title: "Site photos — 2082-02-11 batch (4)", code: "SBM/2079/W7-014", contractLabel: "Ward 7 road rehabilitation", kind: "Site photos", meta: "4 photos", addedBy: "S. Maharjan", addedDate: "2082-02-11", visibility: "PUBLIC", fileName: "site-photos-2082-02-11.zip", pages: "4 photos", size: "6.8 MB" },
  { id: "doc-4", title: "Completion report", code: "SBM/2080/W11-007", contractLabel: "Ward 11 school block rebuild", kind: "Completion report", meta: "9 pp · PDF", addedBy: "S. Maharjan", addedDate: "2082-02-13", visibility: "DRAFT", fileName: "completion-sbm-2080-w11-007.pdf", pages: "9", size: "1.6 MB" },
  { id: "doc-5", title: "Ward hearing minutes — January 2082", code: "Ward 7 office", contractLabel: "Suryabinayak Ward 7", kind: "Hearing minutes", meta: "6 pp · PDF", addedBy: "R. Shrestha", addedDate: "2082-01-28", visibility: "PUBLIC", fileName: "hearing-minutes-2082-01.pdf", pages: "6", size: "0.9 MB" },
  { id: "doc-6", title: "Rate analysis — drainage items", code: "SBM/2081/W5-119", contractLabel: "Ward 5 drainage improvement", kind: "Rate analysis", meta: "8 pp · PDF", addedBy: "A. KC", addedDate: "2082-02-02", visibility: "DRAFT", fileName: "rate-analysis-sbm-2081-w5-119.pdf", pages: "8", size: "1.2 MB" },
];

export interface StaffQuestion {
  id: string;
  ward: number;
  status: "OPEN" | "ANSWERED";
  question: string;
  detail: string;
  askedDate: string;
  dueLabel: string;
  dueKind: "today" | "overdue" | "date" | "done";
  contractCode: string;
  contractTitle: string;
  askedBy: string;
  draftReply: string;
  reply?: string;
  answeredInfo?: string;
}

export const QUESTIONS: StaffQuestion[] = [
  {
    id: "Q-2082-114",
    ward: 7,
    status: "OPEN",
    question: "When will the Chitapole footpath be repaired? Our children walk on the road edge.",
    detail: "Ward 7 road contract",
    askedDate: "2082-02-09",
    dueLabel: "reply due today",
    dueKind: "today",
    contractCode: "SBM/2079/W7-014",
    contractTitle: "Ward 7 road rehabilitation",
    askedBy: "A Ward 7 resident",
    draftReply:
      "Footpath work on this stretch is measured under bill RB-4 and restarts after the Ward 3 water main crossing. We expect it complete with the road contract, by 2082-03-15. — Ward office",
  },
  {
    id: "Q-2082-109",
    ward: 3,
    status: "OPEN",
    question: "When will drinking water reach Tallo Gundu?",
    detail: "Ward 3 water main",
    askedDate: "2082-02-06",
    dueLabel: "reply due 2082-02-13",
    dueKind: "overdue",
    contractCode: "SBM/2080/W3-221",
    contractTitle: "Ward 3 water main replacement",
    askedBy: "A Ward 3 resident",
    draftReply: "",
  },
  {
    id: "Q-2082-121",
    ward: 11,
    status: "OPEN",
    question: "Will the school block open before the new term?",
    detail: "Ward 11 school block",
    askedDate: "2082-02-12",
    dueLabel: "reply due 2082-02-17",
    dueKind: "date",
    contractCode: "SBM/2080/W11-007",
    contractTitle: "Ward 11 school block rebuild",
    askedBy: "A Ward 11 parent",
    draftReply: "",
  },
  {
    id: "Q-2082-098",
    ward: 7,
    status: "ANSWERED",
    question: "Why is there a black patch on the new road?",
    detail: "Ward 7 road contract",
    askedDate: "2082-01-30",
    dueLabel: "answered 2082-02-03",
    dueKind: "done",
    contractCode: "SBM/2079/W7-014",
    contractTitle: "Ward 7 road rehabilitation",
    askedBy: "A Ward 7 resident",
    draftReply: "",
    reply: "That patch is a utility trench reinstatement by the water crew. It is measured under the Ward 3 water main contract and will be resurfaced with the road works. — Ward office",
    answeredInfo: "Answered 2082-02-03 · R. Shrestha",
  },
  {
    id: "Q-2082-087",
    ward: 5,
    status: "ANSWERED",
    question: "Drainage cleaning schedule for Katunje?",
    detail: "Ward 5 drainage",
    askedDate: "2082-01-22",
    dueLabel: "answered 2082-01-27",
    dueKind: "done",
    contractCode: "SBM/2081/W5-119",
    contractTitle: "Ward 5 drainage improvement",
    askedBy: "A Ward 5 resident",
    draftReply: "",
    reply: "Drain cleaning for Katunje is scheduled in the first week of Chaitra, before the monsoon. The schedule will be posted on the Ward 5 notice board and here. — Ward office",
    answeredInfo: "Answered 2082-01-27 · S. Maharjan",
  },
];

export interface PublishedEntry {
  date: string;
  code: string;
  update: string;
  type: string;
  by: string;
}

export const PUBLISHED_LOG: PublishedEntry[] = [
  { date: "2082-02-13", code: "SBM/2080/W11-007", update: "Completion report published", type: "DOCUMENT", by: "S. Maharjan" },
  { date: "2082-02-11", code: "SBM/2079/W7-014", update: "Measurement entered — 211 m asphalt laid", type: "MEASUREMENT", by: "S. Maharjan" },
  { date: "2082-02-11", code: "SBM/2079/W7-014", update: "Site photos verified (4)", type: "PHOTO", by: "R. Shrestha" },
  { date: "2082-02-08", code: "SBM/2079/W7-014", update: "Bill RB-3 paid · VCH-2082-009", type: "BILL PAID", by: "Accounts Section" },
  { date: "2082-02-08", code: "SBM/2080/W3-221", update: "Progress note added — pipe laying resumed", type: "NOTE", by: "A. KC" },
  { date: "2082-02-06", code: "SBM/2079/W7-014", update: "Correction to RB-3 measurement — asphalt quantity revised to 1,850 m²", type: "CORRECTION", by: "S. Maharjan" },
  { date: "2082-02-03", code: "SBM/2079/W7-014", update: "Reply published (Q-2082-098)", type: "REPLY", by: "R. Shrestha" },
  { date: "2082-02-02", code: "SBM/2081/W5-119", update: "Measurement entered — 140 m drain", type: "MEASUREMENT", by: "S. Maharjan" },
  { date: "2082-01-27", code: "SBM/2081/W5-119", update: "Reply published (Q-2082-087)", type: "REPLY", by: "S. Maharjan" },
];

export const TODAY = "2082-02-14";
