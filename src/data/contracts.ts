import type { Contract, Payment } from "./types";
import { PALIKAS, CONTRACTORS, palikaById } from "./palikas";

/** The eight contracts shown first in the register (flagship story + national sample). */
export const CURATED: Contract[] = [
  {
    id: "sbm-2079-w7-014",
    code: "SBM/2079/W7-014",
    title: "Ward 7 road rehabilitation",
    palikaId: "suryabinayak",
    ward: 7,
    formerVdc: "Chitapole",
    contractor: "Shrestha Nirman Sewa Pvt. Ltd.",
    contractorPan: "304182776",
    sector: "Road",
    approvedRs: 14860000,
    disbursedPct: 73,
    dueDate: "2082-03-15",
    agreementDate: "2079-04-18",
    verifiedDate: "2082-01-08",
    engineer: "S. Maharjan",
    status: "ongoing",
    photo: "road",
    description:
      "Resurfacing of the Suryabinayak–Chitapole road in Ward 7 (1.9 km): asphalt paving, drainage and footpath works.",
    payments: [
      { bill: "RB-1", period: "2081-08–2081-10", amountRs: 4210000, voucher: "VCH-2081-114", paidDate: "2081-10-15", status: "PAID" },
      { bill: "RB-2", period: "2081-11–2081-12", amountRs: 3845000, voucher: "VCH-2081-201", paidDate: "2081-12-20", status: "PAID" },
      { bill: "RB-3", period: "2082-01–2082-02", amountRs: 2793000, voucher: "VCH-2082-009", paidDate: "2082-02-08", status: "PAID" },
      { bill: "RB-4", period: "2082-02–now", amountRs: 1840000, amountLabel: "Rs 18,40,000 claimed", status: "UNDER MEASUREMENT" },
    ],
  },
  {
    id: "kmc-2080-w12-045",
    code: "KMC/2080/W12-045",
    title: "Ring road drainage upgrade",
    palikaId: "kathmandu-metro",
    ward: 12,
    contractor: "KC Infrabuild",
    sector: "Drainage",
    approvedRs: 48500000,
    disbursedPct: 57,
    dueDate: "2082-05-20",
    agreementDate: "2080-02-11",
    verifiedDate: "2082-01-19",
    engineer: "R. Adhikari",
    status: "ongoing",
    photo: "road",
  },
  {
    id: "pkr-2081-w9-118",
    code: "PKR/2081/W9-118",
    title: "Lakeside drainage improvement",
    palikaId: "pokhara-metro",
    ward: 9,
    contractor: "Tamang Construction",
    sector: "Drainage",
    approvedRs: 23400000,
    disbursedPct: 66,
    dueDate: "2082-04-11",
    agreementDate: "2081-01-28",
    verifiedDate: "2081-12-30",
    engineer: "D. Sharma",
    status: "ongoing",
    photo: "water",
  },
  {
    id: "sbm-2080-w3-221",
    code: "SBM/2080/W3-221",
    title: "Ward 3 water main replacement",
    palikaId: "suryabinayak",
    ward: 3,
    formerVdc: "Gundu",
    contractor: "Maharjan Builders",
    sector: "Water",
    approvedRs: 8640000,
    disbursedPct: 41,
    dueDate: "2082-01-19",
    agreementDate: "2080-06-03",
    verifiedDate: "2081-11-25",
    engineer: "S. Maharjan",
    status: "behind",
    behindDays: 41,
    photo: "water",
  },
  {
    id: "brg-2081-w5-076",
    code: "BRG/2081/W5-076",
    title: "Simara corridor widening",
    palikaId: "birgunj-metro",
    ward: 5,
    contractor: "Himalayan Road Builders",
    sector: "Road",
    approvedRs: 61200000,
    disbursedPct: 48,
    dueDate: "2082-06-02",
    agreementDate: "2081-03-17",
    verifiedDate: "2082-01-05",
    engineer: "P. Jha",
    status: "ongoing",
    photo: "bhaktapur",
  },
  {
    id: "bkt-2081-w4-052",
    code: "BKT/2081/W4-052",
    title: "Heritage lane repaving",
    palikaId: "bhaktapur-metro",
    ward: 4,
    contractor: "KC Heritage Works",
    sector: "Heritage",
    approvedRs: 6215000,
    disbursedPct: 88,
    dueDate: "2082-03-28",
    agreementDate: "2081-05-09",
    verifiedDate: "2082-01-22",
    engineer: "A. Suwal",
    status: "ongoing",
    photo: "bhaktapur",
  },
  {
    id: "dng-2079-w7-031",
    code: "DNG/2079/W7-031",
    title: "Attariya road resurfacing",
    palikaId: "dhangadhi-sub",
    ward: 7,
    contractor: "Gurung Builders",
    sector: "Road",
    approvedRs: 19600000,
    disbursedPct: 100,
    dueDate: "2081-12-03",
    agreementDate: "2079-09-14",
    verifiedDate: "2081-12-03",
    engineer: "H. Bohara",
    status: "completed",
    photo: "bricklayers",
  },
  {
    id: "bir-2081-w2-014",
    code: "BIR/2081/W2-014",
    title: "Solar street lights",
    palikaId: "birendra-nagar",
    ward: 2,
    contractor: "Himalayan Electrical",
    sector: "Lighting",
    approvedRs: 7420000,
    disbursedPct: 22,
    dueDate: "2082-05-08",
    agreementDate: "2081-04-22",
    verifiedDate: "2081-12-18",
    engineer: "K. Rokaya",
    status: "ongoing",
    photo: "ward-office",
  },
  {
    id: "sbm-2080-w7-102",
    code: "SBM/2080/W7-102",
    title: "Chitapole footpath construction",
    palikaId: "suryabinayak",
    ward: 7,
    formerVdc: "Chitapole",
    contractor: "Tamang Construction",
    sector: "Road",
    approvedRs: 3840000,
    disbursedPct: 34,
    dueDate: "2082-04-08",
    agreementDate: "2080-08-19",
    verifiedDate: "2082-01-26",
    engineer: "S. Maharjan",
    status: "ongoing",
    photo: "bricklayers",
  },
  {
    id: "sbm-2081-w5-119",
    code: "SBM/2081/W5-119",
    title: "Ward 5 drainage improvement",
    palikaId: "suryabinayak",
    ward: 5,
    contractor: "Basnet Constructions",
    sector: "Drainage",
    approvedRs: 4480000,
    disbursedPct: 62,
    dueDate: "2082-04-30",
    agreementDate: "2081-02-24",
    verifiedDate: "2082-02-02",
    engineer: "S. Maharjan",
    status: "ongoing",
    photo: "water",
  },
  {
    id: "sbm-2079-w2-063",
    code: "SBM/2079/W2-063",
    title: "Ward 2 gravel road upgrading",
    palikaId: "suryabinayak",
    ward: 2,
    contractor: "Shrestha Nirman Sewa",
    sector: "Road",
    approvedRs: 9725000,
    disbursedPct: 100,
    dueDate: "2081-11-14",
    agreementDate: "2079-05-27",
    verifiedDate: "2081-11-14",
    engineer: "S. Maharjan",
    status: "completed",
    photo: "road",
  },
  {
    id: "sbm-2080-w11-007",
    code: "SBM/2080/W11-007",
    title: "Ward 11 school block rebuild",
    palikaId: "suryabinayak",
    ward: 11,
    formerVdc: "Viewpoint settlements",
    contractor: "Tamang Construction",
    sector: "Education",
    approvedRs: 21000000,
    disbursedPct: 96,
    dueDate: "2082-02-02",
    agreementDate: "2080-03-30",
    verifiedDate: "2082-02-02",
    engineer: "S. Maharjan",
    status: "ongoing",
    photo: "bricklayers",
  },
];

// ---- Deterministic sample generator (frontend demo data) ----

function mulberry32(seed: number) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const SECTOR_TITLES: Record<string, string[]> = {
  Road: ["Main road blacktopping", "RCC pavement construction", "Gravel road upgrading", "Bridge repair and approach road"],
  Water: ["Drinking water main replacement", "Overhead tank construction", "Pipeline extension to new settlements"],
  Education: ["School block rebuild", "Classroom construction", "School boundary wall and toilets"],
  Health: ["Health post building repair", "Ultrasound unit procurement"],
  Drainage: ["Storm drain construction", "Open drain covering work"],
  Lighting: ["Solar street lights installation", "LED street light retrofit"],
  Heritage: ["Heritage lane repaving", "Rest house conservation"],
  Irrigation: ["Irrigation channel repair", "Canal desilting work"],
};

const SECTOR_PHOTO: Record<string, Contract["photo"]> = {
  Road: "road",
  Water: "water",
  Education: "bricklayers",
  Health: "ward-office",
  Drainage: "water",
  Lighting: "road",
  Heritage: "bhaktapur",
  Irrigation: "bricklayers",
};

const DUE_DATES = ["2082-03-15", "2082-04-30", "2082-05-20", "2082-06-02", "2082-07-11", "2082-09-28", "2083-01-17", "2081-12-03"];
const ENGINEERS = ["S. Maharjan", "R. Adhikari", "D. Sharma", "P. Jha", "A. Suwal", "H. Bohara", "K. Rokaya", "N. Shrestha"];

function generateSample(): Contract[] {
  const rand = mulberry32(208112);
  const out: Contract[] = [];
  const sectors = Object.keys(SECTOR_TITLES);
  for (const palika of PALIKAS) {
    const count = 2 + Math.floor(rand() * 2); // 2–3 per palika
    for (let i = 0; i < count; i++) {
      const sector = sectors[Math.floor(rand() * sectors.length)];
      const titles = SECTOR_TITLES[sector];
      const title = titles[Math.floor(rand() * titles.length)];
      const ward = 1 + Math.floor(rand() * palika.wards);
      const fiscalYear = rand() > 0.6 ? "2080" : "2081";
      const seq = String(10 + Math.floor(rand() * 380)).padStart(3, "0");
      const approvedRs = Math.round((40 + rand() * 760) * 100000 / 5000) * 5000;
      const pctRoll = rand();
      const disbursedPct = pctRoll > 0.92 ? 100 : Math.round(12 + rand() * 80);
      const behind = disbursedPct < 100 && rand() < 0.14;
      const status: Contract["status"] = disbursedPct >= 100 ? "completed" : behind ? "behind" : "ongoing";
      out.push({
        id: `${palika.code.toLowerCase()}-${fiscalYear}-w${ward}-${seq}`,
        code: `${palika.code}/${fiscalYear}/W${ward}-${seq}`,
        title,
        palikaId: palika.id,
        ward,
        contractor: CONTRACTORS[Math.floor(rand() * CONTRACTORS.length)],
        sector,
        approvedRs,
        disbursedPct,
        dueDate: DUE_DATES[Math.floor(rand() * DUE_DATES.length)],
        agreementDate: "2081-02-08",
        verifiedDate: "2082-01-14",
        engineer: ENGINEERS[Math.floor(rand() * ENGINEERS.length)],
        status,
        behindDays: behind ? 12 + Math.floor(rand() * 60) : undefined,
        photo: SECTOR_PHOTO[sector],
      });
    }
  }
  return out;
}

export const CONTRACTS: Contract[] = [...CURATED, ...generateSample()];

export function contractById(id: string): Contract | undefined {
  return CONTRACTS.find((c) => c.id === id);
}

export function paymentsFor(c: Contract): Payment[] {
  if (c.payments) return c.payments;
  const paid = Math.round((c.approvedRs * c.disbursedPct) / 100);
  if (paid <= 0) {
    return [
      { bill: "RB-1", period: "—", amountRs: 0, amountLabel: "Nothing claimed yet", status: "UNDER MEASUREMENT" },
    ];
  }
  const first = Math.round(paid * 0.62);
  const second = paid - first;
  return [
    { bill: "RB-1", period: "2081-08–2081-11", amountRs: first, voucher: `VCH-2081-${100 + (c.ward * 7) % 300}`, paidDate: "2081-11-18", status: "PAID" },
    { bill: "RB-2", period: "2081-12–2082-02", amountRs: second, voucher: `VCH-2082-${10 + (c.ward * 13) % 200}`, paidDate: "2082-02-11", status: "PAID" },
  ];
}

export function relatedContracts(c: Contract, n = 3): Contract[] {
  const palika = palikaById(c.palikaId);
  const buckets: Contract[][] = [
    CONTRACTS.filter((x) => x.id !== c.id && x.palikaId === c.palikaId),
    CONTRACTS.filter((x) => x.id !== c.id && x.palikaId !== c.palikaId && palikaById(x.palikaId)?.provinceId === palika?.provinceId),
    CONTRACTS.filter(
      (x) =>
        x.id !== c.id &&
        x.palikaId !== c.palikaId &&
        palikaById(x.palikaId)?.provinceId !== palika?.provinceId &&
        ["bkt-2081-w4-052", "brg-2081-w5-076", "kmc-2080-w12-045", "pkr-2081-w9-118"].includes(x.id)
    ),
  ];
  const out: Contract[] = [];
  let progress = true;
  while (out.length < n && progress) {
    progress = false;
    for (const b of buckets) {
      const next = b.shift();
      if (next && !out.includes(next)) {
        out.push(next);
        progress = true;
        if (out.length >= n) break;
      }
    }
  }
  return out;
}
