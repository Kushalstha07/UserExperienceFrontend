import type { ReactNode } from "react";

/**
 * One key figure on a tinted tile. Tone carries meaning:
 * paper = plain fact, moss = money / staff, ochre = needs attention, brick = paid out.
 */
export default function StatTile({
  n,
  l,
  tone = "paper",
  className = "",
}: {
  n: ReactNode;
  l: ReactNode;
  tone?: "paper" | "moss" | "ochre" | "brick";
  className?: string;
}) {
  return (
    <div className={`proof-tile t-${tone}${className ? ` ${className}` : ""}`}>
      <span className="n">{n}</span>
      <span className="l">{l}</span>
    </div>
  );
}
