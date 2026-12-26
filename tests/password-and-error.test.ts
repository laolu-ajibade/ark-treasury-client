import { describe, expect, it } from "vitest";
import { formatFieldName, humanizeValidationIssue, toUserFriendlyError } from "../src/utils/error";
import { evaluatePasswordStrength } from "../src/utils/password";

describe("evaluatePasswordStrength", () => {
  it("scores weak, fair, and strong passwords accurately across all 5 rules", () => {
    const weak = evaluatePasswordStrength("abc");
    expect(weak.score).toBe(1);
    expect(weak.isValid).toBe(false);
    expect(weak.label).toBe("Weak");

    const fair = evaluatePasswordStrength("Abcdefgh");
    expect(fair.score).toBe(3);
    expect(fair.isValid).toBe(false);
    expect(fair.label).toBe("Fair");

    const strong = evaluatePasswordStrength("ArkTreasury2026!");
    expect(strong.score).toBe(5);
    expect(strong.isValid).toBe(true);
    expect(strong.label).toBe("Strong");
  });
});

describe("Human-friendly error formatting", () => {
  it("formats camelCase and snake_case field names", () => {
    expect(formatFieldName("fullName")).toBe("Full name");
    expect(formatFieldName("liquidity_floor")).toBe("Liquidity floor");
  });

  it("humanizes validation issues and maps technical errors", () => {
    expect(humanizeValidationIssue("email", "Invalid email")).toBe(
      "Email must be a valid email address.",
    );
    expect(toUserFriendlyError(new Error("Failed to fetch"))).toContain(
      "Unable to reach the treasury server",
    );
    expect(toUserFriendlyError(new Error("PrismaClientKnownRequestError"), "Fallback")).toBe(
      "Fallback",
    );
  });
});
