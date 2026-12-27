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
  } catch {
    /* ignore */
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
  if (!res.ok) throw new Error(`API ${res.status} ${path}`);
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

export function postPublished(entry: PublishedEntry): void {
  void req("/staff/published", { method: "POST", body: JSON.stringify(entry) }).catch(() => {});
}

export function postReply(id: string, reply: string): void {
  void req(`/staff/questions/${encodeURIComponent(id)}/reply`, {
    method: "POST",
    body: JSON.stringify({ reply }),
  }).catch(() => {});
}

export function billSlug(code: string, bill: string): string {
  return `${code.toLowerCase().replaceAll("/", "-")}-${bill.toLowerCase()}`;
}

export function postVerifyBill(code: string, bill: string, voucher: string): void {
  void req(`/staff/bills/${billSlug(code, bill)}/verify`, {
    method: "POST",
    body: JSON.stringify({ voucher, confirmed: true }),
  }).catch(() => {});
}

export function patchDocument(id: string, visibility: "PUBLIC" | "DRAFT"): void {
  void req(`/staff/documents/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify({ visibility }),
  }).catch(() => {});
}

export function postMeasurement(payload: {
  code: string;
  bill: string;
  amountRs: number;
  status: string;
  items: { name: string; unit: string; qty: number; rateRs: number }[];
}): void {
  void req("/staff/measurements", { method: "POST", body: JSON.stringify(payload) }).catch(() => {});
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

export async function postContractorBillClaim(payload: {
  items: { name: string; unit: string; qty: number; rateRs: number }[];
  note?: string;
}): Promise<{ claimedRs: number; retentionRs: number; netRs: number } | null> {
  try {
    return await req("/contractor/bills/rb-4/claim", { method: "POST", body: JSON.stringify(payload) });
  } catch {
    return null;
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
