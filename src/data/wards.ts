import type { WardInfo } from "./types";

/** Suryabinayak Municipality wards — used by the Ward Explorer featured panel. */
export const SURYABINAYAK_WARDS: WardInfo[] = [
  { ward: 1, area: "Sipadol", secretary: "M. Tamang", hearing: "First Saturday · 11:00", openContracts: 9 },
  { ward: 2, area: "Balkot", secretary: "K. Maharjan", hearing: "Last Friday · 13:00", openContracts: 8 },
  { ward: 3, area: "Gundu", secretary: "A. KC", hearing: "Second Sunday · 11:00", openContracts: 7 },
  { ward: 4, area: "Dadhikot", secretary: "S. Basnet", hearing: "First Saturday · 13:00", openContracts: 10 },
  { ward: 5, area: "Katunje", secretary: "P. Gurung", hearing: "Last Saturday · 11:00", openContracts: 7 },
  { ward: 6, area: "Nangle", secretary: "D. Shrestha", hearing: "First Friday · 13:00", openContracts: 8 },
  { ward: 7, area: "Suryabinayak–Chitapole", secretary: "R. Shrestha", hearing: "First Saturday · 11:00", openContracts: 13 },
  { ward: 8, area: "Jagatebagaicha", secretary: "N. Poudel", hearing: "Second Saturday · 11:00", openContracts: 6 },
  { ward: 9, area: "Lokanthali corridor", secretary: "B. Karki", hearing: "Last Sunday · 13:00", openContracts: 8 },
  { ward: 10, area: "Kaushaltar", secretary: "T. Lama", hearing: "First Sunday · 11:00", openContracts: 6 },
  { ward: 11, area: "Viewpoint settlements", secretary: "J. Thapa", hearing: "Second Friday · 13:00", openContracts: 7 },
];

export const WARD7_OFFICE = {
  province: "Bagmati",
  district: "Bhaktapur",
  palika: "Suryabinayak Municipality",
  ward: 7,
  formerVdc: "Chitapole",
  address: "Suryabinayak-7, Bhaktapur",
  hours: "Sun–Fri, 10:00–17:00",
  phone: "+977 1 6612 340",
  hearing: "First Saturday, 11:00",
  secretary: "R. Shrestha",
  openContracts: 13,
  allocatedLabel: "Rs 14,20,00,000 allocated",
  spentLabel: "73% disbursed",
};

/** Known former VDC / tole names mapped to their present ward (demo lookup data). */
export const FORMER_VDC_LOOKUP: { name: string; ward: string; palika: string; province: string; district: string }[] = [
  { name: "Chitapole", ward: "Ward 7", palika: "Suryabinayak Municipality", province: "Bagmati", district: "Bhaktapur" },
  { name: "Gundu", ward: "Ward 3", palika: "Suryabinayak Municipality", province: "Bagmati", district: "Bhaktapur" },
  { name: "Dadhikot", ward: "Ward 4", palika: "Suryabinayak Municipality", province: "Bagmati", district: "Bhaktapur" },
  { name: "Sipadol", ward: "Ward 1", palika: "Suryabinayak Municipality", province: "Bagmati", district: "Bhaktapur" },
  { name: "Balkot", ward: "Ward 2", palika: "Suryabinayak Municipality", province: "Bagmati", district: "Bhaktapur" },
  { name: "Katunje", ward: "Ward 5", palika: "Suryabinayak Municipality", province: "Bagmati", district: "Bhaktapur" },
  { name: "Kaushaltar", ward: "Ward 10", palika: "Suryabinayak Municipality", province: "Bagmati", district: "Bhaktapur" },
  { name: "Baneshwor", ward: "Ward 31", palika: "Kathmandu Metropolitan City", province: "Bagmati", district: "Kathmandu" },
  { name: "Lakeside", ward: "Ward 6", palika: "Pokhara Metropolitan City", province: "Gandaki", district: "Kaski" },
  { name: "Attariya", ward: "Ward 7", palika: "Dhangadhi Sub-Metropolitan City", province: "Sudurpashchim", district: "Kailali" },
];
