import type { Contract, Palika, Payment, Province } from "../data/types";
import type { BillQueueItem, PaidBill, PublishedEntry, RecentMeasurement, StaffDocument, StaffQuestion } from "../data/staff";

/**
 * Backend API client. Defaults to the local backend (npm run dev in
 * civictrack-backend, port 4317); override with VITE_API_URL.
 * All fetch helpers return null / throw-free results on network failure so
 * pages can fall back to the bundled demo datasets.
 */
const API_BASE: string = (import.meta.env.VITE_API_URL as string | undefined) ?? "http://127.0.0.1:4317/api";

export function getToken(): string | null {
  try {
    return sessionStorage.getItem("ct-token");
  } catch {
    return null;
  }
}

export function setToken(t: string): void {
  try {
    sessionStorage.setItem("ct-token", t);
  } catch {
    /* ignore */
  }
}

export function clearToken(): void {
  try {
    sessionStorage.removeItem("ct-token");
    sessionStorage.removeItem("ct-staff");
    sessionStorage.removeItem("ct-contractor");
  } catch {
    /* ignore */
  }
}

/** A request the server rejected, carrying the server's plain-language reason. */
export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function req<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = getToken();
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init.headers ?? {}),
    },
  });
  if (res.status === 401 && token) {
    // The session is missing or has expired. End it here so the workspace sends
    // the user back to sign-in instead of silently showing stale demo data.
    clearToken();
    window.dispatchEvent(new Event("ct-session-expired"));
  }
  if (!res.ok) {
    let reason = `The server could not complete this request (${res.status}).`;
    try {
      const body = (await res.json()) as { error?: string };
      if (body?.error) reason = body.error;
    } catch {
      /* keep the default reason */
    }
    throw new ApiError(res.status, reason);
  }
  return (await res.json()) as T;
}

export type LoginResult =
  | { ok: true; token: string; user: { name: string; role: string } }
  | { ok: false; reason: "invalid" | "offline" };

export async function apiLogin(email: string, password: string): Promise<LoginResult> {
  try {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    if (res.ok) {
      const data = (await res.json()) as { token: string; user: { name: string; role: string } };
      return { ok: true, token: data.token, user: data.user };
    }
    return { ok: false, reason: "invalid" };
  } catch {
    return { ok: false, reason: "offline" };
  }
}

function mapContract(d: any): Contract {
  return {
    id: d.id,
    code: d.code,
    title: d.title,
    palikaId: d.palikaId,
    ward: d.ward,
    formerVdc: d.formerVdc,
    contractor: d.contractor,
    contractorPan: d.contractorPan,
    sector: d.sector,
    approvedRs: d.approvedRs,
    disbursedPct: d.disbursedPct,
    dueDate: d.dueDate,
    agreementDate: d.agreementDate,
    verifiedDate: d.verifiedDate,
    engineer: d.engineer,
    status: d.status,
    behindDays: d.behindDays,
    photo: d.photo,
    description: d.description,
    payments: d.payments as Payment[] | undefined,
  };
}

export async function fetchContracts(): Promise<Contract[] | null> {
  try {
    const r = await req<{ data: any[] }>("/contracts?pageSize=200");
    return r.data.map(mapContract);
  } catch {
    return null;
  }
}

export async function fetchContract(id: string): Promise<Contract | null> {
  try {
    const d = await req<any>(`/contracts/${encodeURIComponent(id)}`);
    return mapContract(d);
  } catch {
    return null;
  }
}

export async function fetchBudget(): Promise<Province[] | null> {
  try {
    const r = await req<{ provinces: any[] }>("/budget");
    return r.provinces.map((p) => ({
      id: p.id,
      name: p.name,
      allocatedRs: p.allocatedRs,
      spentRs: p.spentRs,
      contracts: p.contracts,
      largestWork: p.largestWork,
    }));
  } catch {
    return null;
  }
}

export async function fetchPalikas(): Promise<Palika[] | null> {
  try {
    return await req<Palika[]>("/palikas");
  } catch {
    return null;
  }
}

export async function fetchFormerVdc(q: string): Promise<{ name: string; ward: string; palika: string; province: string; district: string }[] | null> {
  try {
    return await req(`/explorer/former-vdc?q=${encodeURIComponent(q)}`);
  } catch {
    return null;
  }
}

/* ------------------------------ staff API ------------------------------ */

export async function fetchPublished(): Promise<PublishedEntry[] | null> {
  try {
    return await req<PublishedEntry[]>("/staff/published?period=all");
  } catch {
    return null;
  }
}

export async function fetchQuestions(): Promise<StaffQuestion[] | null> {
  try {
    return await req<StaffQuestion[]>("/staff/questions");
  } catch {
    return null;
  }
}

export async function fetchBills(): Promise<{ queue: BillQueueItem[]; paid: PaidBill[] } | null> {
  try {
    const r = await req<{ queue: any[]; paid: PaidBill[] }>("/staff/bills");
    return {
      queue: r.queue.map((b) => ({
        bill: b.bill,
        code: b.code,
        contractTitle: b.contractTitle,
        claimedRs: b.claimedRs,
        measuredRs: b.measuredRs,
        retentionRs: b.retentionRs,
        voucher: b.voucher,
      })),
      paid: r.paid,
    };
  } catch {
    return null;
  }
}

export async function fetchDocuments(): Promise<StaffDocument[] | null> {
  try {
    return await req<StaffDocument[]>("/staff/documents");
  } catch {
    return null;
  }
}

export async function fetchMeasurements(): Promise<RecentMeasurement[] | null> {
  try {
    const rows = await req<any[]>("/staff/measurements");
    return rows.map((m) => ({
      date: m.date,
      code: m.code,
      bill: m.bill,
      amountRs: m.amountRs,
      enteredBy: m.enteredBy,
      status: m.status,
    }));
  } catch {
    return null;
  }
}

/**
 * Send a write to the API and report whether it was saved. On failure the
 * workspace is told (with the server's reason) so nobody is told "published"
 * when nothing was — except for an expired session, which redirects instead.
 */
async function send(path: string, method: string, body: unknown): Promise<boolean> {
  try {
    await req(path, { method, body: JSON.stringify(body) });
    return true;
  } catch (err) {
    if (!(err instanceof ApiError && err.status === 401)) {
      const detail = err instanceof ApiError ? err.message : "Couldn't reach the server — your change was not saved.";
      window.dispatchEvent(new CustomEvent<string>("ct-api-error", { detail }));
    }
    return false;
  }
}

export function postPublished(entry: PublishedEntry): Promise<boolean> {
  return send("/staff/published", "POST", entry);
}

export function postReply(id: string, reply: string): Promise<boolean> {
  return send(`/staff/questions/${encodeURIComponent(id)}/reply`, "POST", { reply });
}

export function billSlug(code: string, bill: string): string {
  return `${code.toLowerCase().replaceAll("/", "-")}-${bill.toLowerCase()}`;
}

export function postVerifyBill(code: string, bill: string, voucher: string): Promise<boolean> {
  return send(`/staff/bills/${billSlug(code, bill)}/verify`, "POST", { voucher, confirmed: true });
}

export function patchDocument(id: string, visibility: "PUBLIC" | "DRAFT"): Promise<boolean> {
  return send(`/staff/documents/${encodeURIComponent(id)}`, "PATCH", { visibility });
}

export function postMeasurement(payload: {
  code: string;
  bill: string;
  amountRs: number;
  status: string;
  items: { name: string; unit: string; qty: number; rateRs: number }[];
}): Promise<boolean> {
  return send("/staff/measurements", "POST", payload);
}

/* --------------------------- public read model --------------------------- */

// What the ward office has published: the updates log and answered questions.
// Citizen pages read these so a payment or reply is visible as soon as it is made.
export interface PublicAnswer {
  id: string;
  contractCode: string;
  question: string;
  reply: string;
  askedDate: string;
  answeredInfo?: string;
}

export async function fetchPublicUpdates(contractCode?: string): Promise<{ log: PublishedEntry[]; answered: PublicAnswer[] } | null> {
  try {
    return await req(`/updates${contractCode ? `?contract=${encodeURIComponent(contractCode)}` : ""}`);
  } catch {
    return null;
  }
}

export interface PublicDocument {
  id: string;
  title: string;
  code: string;
  contractLabel: string;
  kind: string;
  meta: string;
  addedDate: string;
  pages: string;
}

export async function fetchPublicDocuments(): Promise<PublicDocument[] | null> {
  try {
    return await req<PublicDocument[]>("/documents");
  } catch {
    return null;
  }
}

/* ---------------------------- contractor API ---------------------------- */

export interface ContractorDashboardData {
  today: string;
  kpis: {
    activeContracts: number;
    awaitingVerificationRs: number;
    paidOnWard7Rs: number;
    openQueries: number;
  };
  queue: {
    id: string;
    codeLine: string;
    title: string;
    detail: string;
    due: string;
    dueAmber: boolean;
    actionLabel: string;
    href: string;
  }[];
  flagship: { dueDate: string; disbursedPct: number } | null;
  recentSubmissions: { date: string; code: string; update: string; amountLabel?: string; status: string }[];
}

export interface ContractorBillData {
  bill: {
    bill: string;
    code: string;
    contractTitle: string;
    claimedRs: number;
    measuredRs: number | null;
    retentionRs: number;
    voucher: string;
    status: string;
  } | null;
  items: { name: string; unit: string; qty: number; rateRs: number }[];
  payments: Payment[];
}

export interface ContractorQueryRow {
  id: string;
  codeLine: string;
  code: string;
  title: string;
  detail: string;
  from: string;
  date: string;
  status: "OPEN" | "CLOSED";
  reply?: string;
  replyDate?: string;
}

export async function fetchContractorDashboard(): Promise<ContractorDashboardData | null> {
  try {
    return await req<ContractorDashboardData>("/contractor/dashboard");
  } catch {
    return null;
  }
}

export async function fetchContractorContracts(): Promise<Contract[] | null> {
  try {
    const rows = await req<any[]>("/contractor/contracts");
    return rows.map(mapContract);
  } catch {
    return null;
  }
}

export async function fetchContractorBill(): Promise<ContractorBillData | null> {
  try {
    return await req<ContractorBillData>("/contractor/bills");
  } catch {
    return null;
  }
}

export async function fetchContractorPayments(): Promise<{ contracts: (Contract & { payments: Payment[]; paidTotalRs: number })[] } | null> {
  try {
    const r = await req<{ contracts: any[] }>("/contractor/payments");
    return {
      contracts: r.contracts.map((c) => ({
        ...mapContract(c),
        payments: c.payments as Payment[],
        paidTotalRs: c.paidTotalRs,
      })),
    };
  } catch {
    return null;
  }
}

export async function fetchContractorQueries(): Promise<ContractorQueryRow[] | null> {
  try {
    return await req<ContractorQueryRow[]>("/contractor/queries");
  } catch {
    return null;
  }
}

export async function postContractorProgress(payload: {
  contractId: string;
  work: string;
  quantity?: string;
}): Promise<boolean> {
  try {
    await req("/contractor/progress", { method: "POST", body: JSON.stringify(payload) });
    return true;
  } catch {
    return false;
  }
}

export type ClaimResult =
  | { ok: true; claimedRs: number; retentionRs: number; netRs: number }
  | { ok: false; reason: "offline" | "rejected"; message: string };

export async function postContractorBillClaim(payload: {
  items: { name: string; unit: string; qty: number; rateRs: number }[];
  note?: string;
}): Promise<ClaimResult> {
  try {
    const r = await req<{ claimedRs: number; retentionRs: number; netRs: number }>("/contractor/bills/rb-4/claim", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    return { ok: true, ...r };
  } catch (err) {
    // Rejected by the ward office (e.g. a bill that is already paid) is not the
    // same as the server being unreachable — the contractor is told which.
    if (err instanceof ApiError) return { ok: false, reason: "rejected", message: err.message };
    return { ok: false, reason: "offline", message: "" };
  }
}

export async function postContractorQueryReply(id: string, reply: string): Promise<boolean> {
  try {
    await req(`/contractor/queries/${encodeURIComponent(id)}/reply`, {
      method: "POST",
      body: JSON.stringify({ reply }),
    });
    return true;
  } catch {
    return false;
  }
}
