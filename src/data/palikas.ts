import type { Palika } from "./types";

export const PALIKAS: Palika[] = [
  { id: "kathmandu-metro", code: "KMC", name: "Kathmandu Metropolitan City", type: "Metropolitan City", provinceId: "bagmati", district: "Kathmandu", wards: 32, openContracts: 412 },
  { id: "pokhara-metro", code: "PKR", name: "Pokhara Metropolitan City", type: "Metropolitan City", provinceId: "gandaki", district: "Kaski", wards: 33, openContracts: 386 },
  { id: "biratnagar-metro", code: "BRT", name: "Biratnagar Metropolitan City", type: "Metropolitan City", provinceId: "koshi", district: "Morang", wards: 19, openContracts: 298 },
  { id: "birgunj-metro", code: "BRG", name: "Birgunj Metropolitan City", type: "Metropolitan City", provinceId: "madhesh", district: "Parsa", wards: 32, openContracts: 354 },
  { id: "bharatpur-metro", code: "BTP", name: "Bharatpur Metropolitan City", type: "Metropolitan City", provinceId: "bagmati", district: "Chitwan", wards: 29, openContracts: 311 },
  { id: "dhangadhi-sub", code: "DNG", name: "Dhangadhi Sub-Metropolitan City", type: "Sub-Metropolitan City", provinceId: "sudurpashchim", district: "Kailali", wards: 19, openContracts: 274 },
  { id: "butwal-sub", code: "BTW", name: "Butwal Sub-Metropolitan City", type: "Sub-Metropolitan City", provinceId: "lumbini", district: "Rupandehi", wards: 19, openContracts: 286 },
  { id: "dharan-sub", code: "DRN", name: "Dharan Sub-Metropolitan City", type: "Sub-Metropolitan City", provinceId: "koshi", district: "Sunsari", wards: 20, openContracts: 263 },
  { id: "nepalgunj-sub", code: "NPJ", name: "Nepalgunj Sub-Metropolitan City", type: "Sub-Metropolitan City", provinceId: "lumbini", district: "Banke", wards: 23, openContracts: 301 },
  { id: "birendra-nagar", code: "BIR", name: "Birendra Nagar Municipality", type: "Municipality", provinceId: "karnali", district: "Surkhet", wards: 12, openContracts: 118 },
  { id: "suryabinayak", code: "SBM", name: "Suryabinayak Municipality", type: "Municipality", provinceId: "bagmati", district: "Bhaktapur", wards: 11, openContracts: 89 },
  { id: "bhaktapur-metro", code: "BKT", name: "Bhaktapur Metropolitan City", type: "Metropolitan City", provinceId: "bagmati", district: "Bhaktapur", wards: 10, openContracts: 176 },
  { id: "lalitpur-metro", code: "LAL", name: "Lalitpur Metropolitan City", type: "Metropolitan City", provinceId: "bagmati", district: "Lalitpur", wards: 29, openContracts: 342 },
  { id: "hetauda-sub", code: "HET", name: "Hetauda Sub-Metropolitan City", type: "Sub-Metropolitan City", provinceId: "bagmati", district: "Makwanpur", wards: 19, openContracts: 228 },
  { id: "itahari-sub", code: "ITA", name: "Itahari Sub-Metropolitan City", type: "Sub-Metropolitan City", provinceId: "koshi", district: "Sunsari", wards: 22, openContracts: 247 },
  { id: "janakpur-sub", code: "JAN", name: "Janakpurdham Sub-Metropolitan City", type: "Sub-Metropolitan City", provinceId: "madhesh", district: "Dhanusha", wards: 25, openContracts: 289 },
  { id: "ghorahi-sub", code: "GHR", name: "Ghorahi Sub-Metropolitan City", type: "Sub-Metropolitan City", provinceId: "lumbini", district: "Dang", wards: 19, openContracts: 203 },
  { id: "thaha", code: "THA", name: "Thaha Municipality", type: "Municipality", provinceId: "bagmati", district: "Makwanpur", wards: 12, openContracts: 96 },
];

export function palikaById(id: string): Palika | undefined {
  return PALIKAS.find((p) => p.id === id);
}

/** Display name without the administrative suffix, e.g. "Suryabinayak · W7". */
export function palikaShort(p: Palika): string {
  return p.name
    .replace(/ Metropolitan City$/, " Metro")
    .replace(/ Sub-Metropolitan City$/, " Sub-Metro")
    .replace(/ Municipality$/, "");
}

export const CONTRACTORS = [
  "Shrestha Nirman Sewa",
  "KC Infrabuild",
  "Tamang Construction",
  "Maharjan Builders",
  "Gurung Builders",
  "Basnet Constructions",
  "Himalayan Electrical",
  "KC Heritage Works",
  "Poudel & Sons",
  "Karki Construction",
  "Lama Builders",
  "Thapa Highway Builders",
];
