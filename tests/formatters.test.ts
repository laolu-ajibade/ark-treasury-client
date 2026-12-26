import { describe, expect, it } from "vitest";
import { formatCurrency } from "../src/utils/currency";
import { formatWatDateTime } from "../src/utils/date";
import { truncateMiddle, truncateWithEllipsis } from "../src/utils/text";

describe("Client formatting utilities", () => {
  it("formats NGN currency uniformly with tabular symbols", () => {
    expect(formatCurrency(8_000_000, "NGN")).toBe("₦8,000,000.00");
    expect(formatCurrency(-3_400_000, "NGN")).toBe("- ₦3,400,000.00");
  });

  it("formats UTC ISO strings into WAT (UTC+01:00)", () => {
    expect(formatWatDateTime("2026-12-29T11:30:00.000Z")).toBe("29 Dec 2026 12:30 WAT");
  });

  it("truncates long IDs cleanly", () => {
    const sample = "<txn062-very-long-message-identifier@synthetic.example>";
    expect(truncateMiddle(sample, 24).length).toBeLessThanOrEqual(24);
    expect(truncateWithEllipsis("Fuel supplier settlement", 12)).toBe("Fuel suppli…");
  });
});
