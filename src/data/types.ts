export interface LargestWork {
  title: string;
  palika: string;
  amountRs: number;
}

export interface Province {
  id: string;
  name: string;
  allocatedRs: number;
  spentRs: number;
  contracts: number;
  largestWork: LargestWork;
}

export type PalikaType =
  | "Metropolitan City"
  | "Sub-Metropolitan City"
  | "Municipality"
  | "Rural Municipality";

export interface Palika {
  id: string;
  code: string; // contract-id prefix, e.g. "SBM"
  name: string;
  type: PalikaType;
  provinceId: string;
  district: string;
  wards: number;
  openContracts: number;
}

export type ContractStatus = "ongoing" | "behind" | "completed";

export interface Payment {
  bill: string;
  period: string;
  amountRs: number;
  amountLabel?: string;
  voucher?: string;
  paidDate?: string;
  status: "PAID" | "UNDER MEASUREMENT";
}

export interface Contract {
  id: string; // slug used in the URL
  code: string; // e.g. SBM/2079/W7-014
  title: string;
  palikaId: string;
  ward: number;
  formerVdc?: string;
  contractor: string;
  contractorPan?: string;
  sector: string;
  approvedRs: number;
  disbursedPct: number;
  dueDate: string;
  agreementDate?: string;
  verifiedDate?: string;
  engineer?: string;
  status: ContractStatus;
  behindDays?: number;
  photo: "road" | "bricklayers" | "water" | "bhaktapur" | "ward-office";
  description?: string;
  payments?: Payment[];
}

export interface WardInfo {
  ward: number;
  area: string;
  secretary: string;
  hearing: string;
  openContracts: number;
}
