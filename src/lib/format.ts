/** Indian digit grouping (3, then pairs): 12480 -> "12,480", 284600000000 -> "2,84,60,00,00,000" */
export function groupIndian(n: number): string {
  const s = String(Math.round(n));
  if (s.length <= 3) return s;
  const last3 = s.slice(-3);
  let rest = s.slice(0, -3);
  const parts: string[] = [];
  while (rest.length > 2) {
    parts.unshift(rest.slice(-2));
    rest = rest.slice(0, -2);
  }
  if (rest) parts.unshift(rest);
  return [...parts, last3].join(",");
}

export function formatRs(rs: number): string {
  return `Rs ${groupIndian(rs)}`;
}

export function formatCount(n: number): string {
  return groupIndian(n);
}

const PHOTO_FILES: Record<string, string> = {
  road: "road-construction",
  bricklayers: "bricklayers",
  water: "water-tap",
  bhaktapur: "bhaktapur",
  "ward-office": "ward-office",
};

export function photoSrc(photo: string): string {
  return `/images/${PHOTO_FILES[photo] ?? photo}.jpg`;
}
