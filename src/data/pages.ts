import { CONTRACTS } from "./contracts";
import { PALIKAS, palikaById } from "./palikas";
import { PROVINCES, provinceById } from "./provinces";
import type { Contract } from "./types";

/** Ward-level budget figures for Suryabinayak (demo subset of the national register). */
export interface WardBudget {
  ward: number;
  area: string;
  allocatedRs: number;
  spentPct: number;
  contracts: number;
}

export const SURYABINAYAK_BREAKDOWN: WardBudget[] = [
  { ward: 1, area: "Sipadol", allocatedRs: 84200000, spentPct: 71, contracts: 9 },
  { ward: 2, area: "Balkot", allocatedRs: 92800000, spentPct: 84, contracts: 8 },
  { ward: 3, area: "Gundu", allocatedRs: 76400000, spentPct: 52, contracts: 7 },
  { ward: 4, area: "Dadhikot", allocatedRs: 110800000, spentPct: 77, contracts: 10 },
  { ward: 5, area: "Katunje", allocatedRs: 88600000, spentPct: 63, contracts: 7 },
  { ward: 6, area: "Nangle", allocatedRs: 71400000, spentPct: 69, contracts: 8 },
  { ward: 7, area: "Suryabinayak–Chitapole", allocatedRs: 142000000, spentPct: 73, contracts: 13 },
  { ward: 8, area: "Jagatebagaicha", allocatedRs: 66800000, spentPct: 61, contracts: 6 },
  { ward: 9, area: "Lokanthali corridor", allocatedRs: 80200000, spentPct: 74, contracts: 8 },
  { ward: 10, area: "Kaushaltar", allocatedRs: 59600000, spentPct: 58, contracts: 6 },
  { ward: 11, area: "Viewpoint settlements", allocatedRs: 73500000, spentPct: 80, contracts: 7 },
];

export const SURYABINAYAK_TOTAL = {
  allocatedRs: SURYABINAYAK_BREAKDOWN.reduce((s, w) => s + w.allocatedRs, 0),
  contracts: SURYABINAYAK_BREAKDOWN.reduce((s, w) => s + w.contracts, 0),
};

export interface PublicDocument {
  title: string;
  code: string;
  contractLabel: string;
  kind: string;
  meta: string;
  published: string;
  pages: string;
}

export const PUBLIC_DOCUMENTS: PublicDocument[] = [
  { title: "Agreement and rate analysis", code: "SBM/2079/W7-014", contractLabel: "Ward 7 road rehabilitation", kind: "Agreement", meta: "14 pp · PDF · 2.4 MB", published: "2079-04-18", pages: "14 pp" },
  { title: "Measurement book MB-114", code: "SBM/2079/W7-014", contractLabel: "Ward 7 road rehabilitation", kind: "Measurement book", meta: "22 pp · PDF · 3.1 MB", published: "2082-02-11", pages: "22 pp" },
  { title: "Site photos — 2082-02-11 batch (4)", code: "SBM/2079/W7-014", contractLabel: "Ward 7 road rehabilitation", kind: "Site photos", meta: "4 photos · 6.8 MB", published: "2082-02-11", pages: "4 photos" },
  { title: "Ward hearing minutes — January 2082", code: "Ward 7 office", contractLabel: "Suryabinayak Ward 7", kind: "Hearing minutes", meta: "6 pp · PDF · 0.9 MB", published: "2082-01-28", pages: "6 pp" },
  { title: "Completion report", code: "SBM/2080/W11-007", contractLabel: "Ward 11 school block rebuild", kind: "Completion report", meta: "9 pp · PDF · 1.6 MB", published: "2082-02-13", pages: "9 pp" },
  { title: "Rate analysis — drainage items", code: "SBM/2081/W5-119", contractLabel: "Ward 5 drainage improvement", kind: "Rate analysis", meta: "8 pp · PDF · 1.2 MB", published: "2082-02-02", pages: "8 pp" },
];

export function contractsInWard(palikaId: string, ward: number): Contract[] {
  return CONTRACTS.filter((c) => c.palikaId === palikaId && c.ward === ward);
}

export function downloadTextCsv(filename: string, head: string, lines: string[]) {
  const blob = new Blob([[head, ...lines].join("\n")], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function downloadContractsCsv() {
  const head = "Contract,Works,Local level,Ward,Province,District,Contractor,Approved (Rs),Disbursed %,Due,Status";
  const lines = CONTRACTS.map((c) => {
    const p = palikaById(c.palikaId)!;
    const prov = provinceById(p.provinceId)!;
    const cells = [c.code, c.title, p.name, c.ward, prov.name, p.district, c.contractor, c.approvedRs, c.disbursedPct, c.dueDate, c.status];
    return cells.map((v) => `"${String(v).replaceAll('"', '""')}"`).join(",");
  });
  downloadTextCsv("civictrack-contracts.csv", head, lines);
}

export function downloadProvinceBudgetCsv() {
  const head = "Province,Allocated (Rs),Spent (Rs),Percent spent,Contracts";
  const lines = PROVINCES.map((p) =>
    [p.name, p.allocatedRs, p.spentRs, Math.round((p.spentRs / p.allocatedRs) * 100), p.contracts]
      .map((v) => `"${String(v).replaceAll('"', '""')}"`)
      .join(",")
  );
  downloadTextCsv("civictrack-budget-by-province.csv", head, lines);
}

export function downloadWardOfficesCsv() {
  const head = "Local level,Province,District,Wards,Open contracts";
  const lines = PALIKAS.map((p) => {
    const prov = provinceById(p.provinceId)!;
    const cells = [p.name, prov.name, p.district, p.wards, p.openContracts];
    return cells.map((v) => `"${String(v).replaceAll('"', '""')}"`).join(",");
  });
  downloadTextCsv("civictrack-ward-offices.csv", head, lines);
}

export function palikaSectors(palikaId: string) {
  const rows = CONTRACTS.filter((c) => c.palikaId === palikaId);
  const bySector = new Map<string, { sector: string; contracts: number; allocatedRs: number; spentRs: number }>();
  for (const c of rows) {
    const cur = bySector.get(c.sector) ?? { sector: c.sector, contracts: 0, allocatedRs: 0, spentRs: 0 };
    cur.contracts += 1;
    cur.allocatedRs += c.approvedRs;
    cur.spentRs += Math.round((c.approvedRs * c.disbursedPct) / 100);
    bySector.set(c.sector, cur);
  }
  return [...bySector.values()].sort((a, b) => b.allocatedRs - a.allocatedRs);
}
