import type { Province } from "./types";

/**
 * Demo dataset for FY 2081/82 across all 7 provinces.
 * Allocations sum to Rs 2,84,60,00,00,000; spent Rs 1,92,55,60,00,000 (68%);
 * contracts sum to 12,480. Keep these totals in sync with the summary strips.
 */
export const PROVINCES: Province[] = [
  {
    id: "koshi",
    name: "Koshi",
    allocatedRs: 38400000000,
    spentRs: 24576000000,
    contracts: 1864,
    largestWork: { title: "Dharan–Ilam road upgrading", palika: "Dharan Sub-Metropolitan", amountRs: 184000000 },
  },
  {
    id: "madhesh",
    name: "Madhesh",
    allocatedRs: 41200000000,
    spentRs: 29252000000,
    contracts: 1972,
    largestWork: { title: "Pathlaiya–Birgunj access road", palika: "Birgunj Metropolitan", amountRs: 224000000 },
  },
  {
    id: "bagmati",
    name: "Bagmati",
    allocatedRs: 59600000000,
    spentRs: 44104000000,
    contracts: 2418,
    largestWork: { title: "Kathmandu Valley wastewater trunk main", palika: "Kathmandu Metropolitan", amountRs: 362000000 },
  },
  {
    id: "gandaki",
    name: "Gandaki",
    allocatedRs: 34800000000,
    spentRs: 23316000000,
    contracts: 1596,
    largestWork: { title: "Pokhara–Baglung road segment", palika: "Pokhara Metropolitan", amountRs: 198000000 },
  },
  {
    id: "lumbini",
    name: "Lumbini",
    allocatedRs: 45600000000,
    spentRs: 31464000000,
    contracts: 1988,
    largestWork: { title: "Butwal–Bhairahawa corridor", palika: "Butwal Sub-Metropolitan", amountRs: 213000000 },
  },
  {
    id: "karnali",
    name: "Karnali",
    allocatedRs: 21800000000,
    spentRs: 12644000000,
    contracts: 1104,
    largestWork: { title: "Surkhet–Dailekh road", palika: "Birendra Nagar Municipality", amountRs: 124800000 },
  },
  {
    id: "sudurpashchim",
    name: "Sudurpashchim",
    allocatedRs: 43200000000,
    spentRs: 27216000000,
    contracts: 1538,
    largestWork: { title: "Mahakali bridge approach road", palika: "Bhimdatta Municipality", amountRs: 173500000 },
  },
];

/** West-to-east order used by the budget map list and tiles. */
export const PROVINCE_ORDER_WEST_EAST = [
  "sudurpashchim",
  "karnali",
  "gandaki",
  "bagmati",
  "lumbini",
  "madhesh",
  "koshi",
];

export function provinceById(id: string): Province | undefined {
  return PROVINCES.find((p) => p.id === id);
}

export const NATIONAL = {
  contracts: 12480,
  allocatedRs: PROVINCES.reduce((a, p) => a + p.allocatedRs, 0),
  spentRs: PROVINCES.reduce((a, p) => a + p.spentRs, 0),
  behindSchedule: 214,
};
