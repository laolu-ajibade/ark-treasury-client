import type { PasswordRuleResult, PasswordStrengthResult } from "@/types";

export function evaluatePasswordStrength(password: string): PasswordStrengthResult {
  const rules: PasswordRuleResult[] = [
    {
      key: "length",
      label: "At least 8 characters",
      passed: password.length >= 8,
    },
    {
      key: "upper",
      label: "One uppercase letter (A–Z)",
      passed: /[A-Z]/.test(password),
    },
    {
      key: "lower",
      label: "One lowercase letter (a–z)",
      passed: /[a-z]/.test(password),
    },
    {
      key: "number",
      label: "One number (0–9)",
      passed: /\d/.test(password),
    },
    {
      key: "special",
      label: "One special character (!@#$%^&*)",
      passed: /[^A-Za-z0-9]/.test(password),
    },
  ];

  const score = rules.filter((r) => r.passed).length;
  const isValid = score === rules.length;
  const label: PasswordStrengthResult["label"] =
    score >= 5 ? "Strong" : score >= 3 ? "Fair" : "Weak";

  return {
    score,
    isValid,
    label,
    rules,
  };
}
