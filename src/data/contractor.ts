import { CONTRACTS, paymentsFor } from "./contracts";
import type { Contract } from "./types";

/**
 * Contractor workspace demo data. The signed-in firm is the flagship
 * Ward 7 contractor from the public/staff datasets, so amounts,
 * bill numbers and vouchers match those pages exactly.
 */
export const CONTRACTOR = {
  legalName: "Shrestha Nirman Sewa Pvt. Ltd.",
  shortName: "Shrestha Nirman Sewa",
  pan: "304182776",
  userName: "K. Shrestha",
  userRole: "Site Engineer",
  userInitials: "KS",
  emailHint: "name@shresthanirman.com.np",
};

export function myContracts(): Contract[] {
  return CONTRACTS.filter((c) => c.contractor.includes("Shrestha Nirman"));
}

export const FLAGSHIP_ID = "sbm-2079-w7-014";
export const WARD2_ID = "sbm-2079-w2-063";

/** Paid + claimed amounts for the flagship contract (RB-1..RB-4). */
export function flagshipPayments() {
  const c = CONTRACTS.find((x) => x.id === FLAGSHIP_ID)!;
  return paymentsFor(c);
}

export interface EngineerQuery {
  id: string;
  codeLine: string;
  title: string;
  detail: string;
  from: string;
  date: string;
  status: "OPEN" | "CLOSED";
  actionLabel: string;
}

export const ENGINEER_QUERIES: EngineerQuery[] = [
  {
    id: "eq-1",
    codeLine: "SBM/2079/W7-014 · BILL RB-4",
    title: "Footpath quantity to confirm at joint measurement",
    detail:
      "Engineer note: please confirm footpath concrete quantity on site with S. Maharjan before bill RB-4 is verified. Joint measurement is booked for 2082-02-16, 10:00, Chitapole stretch.",
    from: "S. Maharjan · Ward Engineer",
    date: "2082-02-13",
    status: "OPEN",
    actionLabel: "Reply to engineer →",
  },
  {
    id: "eq-2",
    codeLine: "SBM/2079/W7-014 · BILL RB-3",
    title: "Asphalt quantity corrected in measurement book",
    detail:
      "Correction published 2082-02-06: asphalt quantity revised to 1,850 m² in measurement book MB-114. The original entry stays on the public record. No reply needed — for your noting.",
    from: "S. Maharjan · Ward Engineer",
    date: "2082-02-06",
    status: "CLOSED",
    actionLabel: "View published correction →",
  },
  {
    id: "eq-3",
    codeLine: "SBM/2079/W7-014 · SITE PHOTOS",
    title: "Site photos verified (4)",
    detail:
      "Photo batch dated 2082-02-11 was verified on site and published the same morning. Photos stay attached to the public contract page.",
    from: "R. Shrestha · Ward Secretary",
    date: "2082-02-11",
    status: "CLOSED",
    actionLabel: "View on contract page →",
  },
];

export interface ContractorSubmission {
  date: string;
  code: string;
  update: string;
  amountLabel: string;
  status: "WITH ENGINEER" | "VERIFIED" | "PUBLISHED";
}

export const SUBMISSIONS: ContractorSubmission[] = [
  {
    date: "2082-02-11",
    code: "SBM/2079/W7-014",
    update: "Bill RB-4 claim submitted — 211 m asphalt, drainage and footpath items",
    amountLabel: "Rs 18,40,000 claimed",
    status: "WITH ENGINEER",
  },
  {
    date: "2082-02-11",
    code: "SBM/2079/W7-014",
    update: "Site photos (4) submitted for verification",
    amountLabel: "4 photos",
    status: "VERIFIED",
  },
  {
    date: "2082-02-06",
    code: "SBM/2079/W7-014",
    update: "Progress note — asphalt laying resumed after rain break",
    amountLabel: "Note",
    status: "PUBLISHED",
  },
  {
    date: "2082-01-28",
    code: "SBM/2079/W7-014",
    update: "Bill RB-3 claim submitted",
    amountLabel: "Rs 27,93,000 claimed",
    status: "PUBLISHED",
  },
];

export const COMPANY_DOCUMENTS = [
  { title: "PAN certificate", meta: "Verified at agreement signing · 2079-04-18", status: "VERIFIED" },
  { title: "Company registration", meta: "Registered in Nepal · on file with Suryabinayak Municipality", status: "VERIFIED" },
  { title: "Tax clearance certificate FY 2080/81", meta: "Renewal due before the next running bill", status: "RENEWAL DUE" },
  { title: "Performance security — SBM/2079/W7-014", meta: "Active until contract due date 2082-03-15", status: "ACTIVE" },
];
