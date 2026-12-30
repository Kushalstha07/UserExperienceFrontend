import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  BILLS_QUEUE,
  DOCUMENTS,
  PAID_BILLS,
  PUBLISHED_LOG,
  QUESTIONS,
  RECENT_MEASUREMENTS,
  TODAY,
  type BillQueueItem,
  type PaidBill,
  type PublishedEntry,
  type RecentMeasurement,
  type StaffDocument,
  type StaffQuestion,
} from "./data/staff";
import {
  fetchBills,
  fetchDocuments,
  fetchMeasurements,
  fetchPublished,
  fetchQuestions,
  getToken,
  patchDocument,
  postMeasurement,
  postPublished,
  postReply,
  postVerifyBill,
} from "./lib/api";

export interface Scope {
  provinceId: string;
  district: string;
  palikaId: string;
  ward: number;
}

export interface MeasurementItemInput {
  name: string;
  unit: string;
  qty: number;
  rateRs: number;
}

interface StaffState {
  scope: Scope;
  setScope: (s: Scope) => void;
  isDefaultScope: boolean;
  published: PublishedEntry[];
  addPublished: (e: Omit<PublishedEntry, "date"> & { date?: string }, opts?: { skipApi?: boolean }) => Promise<boolean>;
  questions: StaffQuestion[];
  answerQuestion: (id: string, reply: string) => Promise<boolean>;
  billsQueue: BillQueueItem[];
  paidBills: PaidBill[];
  verifyBill: (bill: string, voucher: string) => Promise<boolean>;
  documents: StaffDocument[];
  setDocumentVisibility: (id: string, v: "PUBLIC" | "DRAFT") => Promise<boolean>;
  measurements: RecentMeasurement[];
  addMeasurement: (m: RecentMeasurement, items?: MeasurementItemInput[]) => Promise<boolean>;
}

const Ctx = createContext<StaffState | null>(null);

export function useStaff(): StaffState {
  const v = useContext(Ctx);
  if (!v) throw new Error("useStaff must be used inside StaffProvider");
  return v;
}

export function StaffProvider({ children }: { children: ReactNode }) {
  const [scope, setScope] = useState<Scope>({
    provinceId: "bagmati",
    district: "Bhaktapur",
    palikaId: "suryabinayak",
    ward: 7,
  });
  const [published, setPublished] = useState<PublishedEntry[]>(PUBLISHED_LOG);
  const [questions, setQuestions] = useState<StaffQuestion[]>(QUESTIONS);
  const [billsQueue, setBillsQueue] = useState<BillQueueItem[]>(BILLS_QUEUE);
  const [paidBills, setPaidBills] = useState<PaidBill[]>(PAID_BILLS);
  const [documents, setDocuments] = useState<StaffDocument[]>(DOCUMENTS);
  const [measurements, setMeasurements] = useState<RecentMeasurement[]>(RECENT_MEASUREMENTS);

  // When signed in via the backend, sync workspace state from the API (DB is
  // the source of truth; the bundled datasets are the offline fallback).
  useEffect(() => {
    if (!getToken()) return;
    let cancelled = false;
    (async () => {
      const [pub, qs, bills, docs, meas] = await Promise.all([
        fetchPublished(),
        fetchQuestions(),
        fetchBills(),
        fetchDocuments(),
        fetchMeasurements(),
      ]);
      if (cancelled) return;
      if (pub) setPublished(pub);
      if (qs) setQuestions(qs);
      if (bills) {
        setBillsQueue(bills.queue);
        setPaidBills([...bills.paid].sort((a, b) => b.date.localeCompare(a.date)));
      }
      if (docs) setDocuments(docs);
      if (meas) setMeasurements([...meas].sort((a, b) => b.date.localeCompare(a.date)));
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Every action below saves to the API first and only then updates the
  // workspace, so the screen never claims a change the server did not accept.
  // (When the backend is unreachable the page falls back to its bundled data
  // and the failed write is reported with the server's reason.)

  const addPublished = useCallback(
    async (e: Omit<PublishedEntry, "date"> & { date?: string }, opts?: { skipApi?: boolean }): Promise<boolean> => {
      const entry: PublishedEntry = { date: e.date ?? TODAY, code: e.code, update: e.update, type: e.type, by: e.by };
      if (!opts?.skipApi && !(await postPublished(entry))) return false;
      setPublished((prev) => [entry, ...prev]);
      return true;
    },
    []
  );

  const answerQuestion = useCallback(
    async (id: string, reply: string): Promise<boolean> => {
      const q = questions.find((x) => x.id === id);
      if (!(await postReply(id, reply))) return false;
      setQuestions((prev) =>
        prev.map((x) =>
          x.id === id
            ? { ...x, status: "ANSWERED" as const, reply, answeredInfo: `Answered ${TODAY} · S. Maharjan` }
            : x
        )
      );
      if (q) {
        // Backend reply endpoint already writes the REPLY log entry; mirror locally without re-posting.
        await addPublished({ code: q.contractCode, update: `Reply published (${id})`, type: "REPLY", by: "S. Maharjan" }, { skipApi: true });
      }
      return true;
    },
    [questions, addPublished]
  );

  const verifyBill = useCallback(
    async (bill: string, voucher: string): Promise<boolean> => {
      const item = billsQueue.find((b) => b.bill === bill);
      if (!item || item.measuredRs === null) return false;
      if (!(await postVerifyBill(item.code, item.bill, voucher))) return false;
      setBillsQueue((prev) => prev.filter((b) => b.bill !== bill));
      setPaidBills((prev) => [
        { date: TODAY, bill: item.bill, code: item.code, amountRs: item.measuredRs! - item.retentionRs, voucher, paidBy: "Accounts Section" },
        ...prev,
      ]);
      // Backend verify endpoint already writes the BILL PAID log entry; mirror locally without re-posting.
      await addPublished({ code: item.code, update: `Bill ${item.bill} paid · ${voucher}`, type: "BILL PAID", by: "S. Maharjan" }, { skipApi: true });
      return true;
    },
    [billsQueue, addPublished]
  );

  const setDocumentVisibility = useCallback(
    async (id: string, v: "PUBLIC" | "DRAFT"): Promise<boolean> => {
      const doc = documents.find((d) => d.id === id);
      if (!(await patchDocument(id, v))) return false;
      setDocuments((prev) => prev.map((d) => (d.id === id ? { ...d, visibility: v } : d)));
      if (doc && v === "PUBLIC" && doc.visibility !== "PUBLIC") {
        await addPublished({ code: doc.code, update: `${doc.title} published`, type: "DOCUMENT", by: "S. Maharjan" }, { skipApi: true });
      }
      return true;
    },
    [documents, addPublished]
  );

  const addMeasurement = useCallback(async (m: RecentMeasurement, items?: MeasurementItemInput[]): Promise<boolean> => {
    if (!(await postMeasurement({ code: m.code, bill: m.bill, amountRs: m.amountRs, status: m.status, items: items ?? [] }))) return false;
    setMeasurements((prev) => [m, ...prev]);
    if (m.status !== "DRAFT") {
      // The backend carries a saved measurement onto its bill; mirror that so
      // the bill can be verified straight away.
      setBillsQueue((prev) =>
        prev.map((b) => (b.bill === m.bill && b.code === m.code ? { ...b, measuredRs: m.amountRs, retentionRs: Math.round(m.amountRs * 0.05) } : b))
      );
    }
    return true;
  }, []);

  const value = useMemo<StaffState>(
    () => ({
      scope,
      setScope,
      isDefaultScope: scope.palikaId === "suryabinayak" && scope.ward === 7,
      published,
      addPublished,
      questions,
      answerQuestion,
      billsQueue,
      paidBills,
      verifyBill,
      documents,
      setDocumentVisibility,
      measurements,
      addMeasurement,
    }),
    [scope, published, questions, billsQueue, paidBills, documents, measurements, addPublished, answerQuestion, verifyBill, setDocumentVisibility, addMeasurement]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
