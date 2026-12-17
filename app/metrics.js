const numberFormat = new Intl.NumberFormat("en-US");
export function formatStat(current, format) {
  if (format === "cr") return "₹" + numberFormat.format(current) + " Cr+";
  if (format === "#") return "#" + current;
  if (format === "k+" && current >= 1000) return Math.floor(current / 100) / 10 + "k+";
  return numberFormat.format(current) + (format ? "+" : "");
}

