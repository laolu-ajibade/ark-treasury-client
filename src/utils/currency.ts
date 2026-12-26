export function formatCurrency(amount: number, currencyCode = "NGN"): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  const prefix = currencyCode === "NGN" ? "₦" : `${currencyCode} `;
  const formatted = Math.abs(safeAmount).toLocaleString("en-NG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return safeAmount < 0 ? `- ${prefix}${formatted}` : `${prefix}${formatted}`;
}
