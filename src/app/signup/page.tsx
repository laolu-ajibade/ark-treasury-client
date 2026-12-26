"use client";

import { ArkLogo } from "@/components/shared/ark-logo";
import { AuthPanel } from "@/components/shared/auth-panel";
import { useToast } from "@/components/shared/toast-provider";
import { ROUTES } from "@/constants";
import { signupFormSchema } from "@/lib/schemas/auth.schema";
import { resendOtp, signup, verifyOtp } from "@/services/api/auth.service";
import { evaluatePasswordStrength } from "@/utils/password";
import { Check, Eye, EyeOff, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";

export default function SignupPage() {
  const router = useRouter();
  const { showToast, showError } = useToast();

  const [step, setStep] = useState<"register" | "verify">("register");
  const [fullName, setFullName] = useState("");
  const [organizationName, setOrganizationName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [otp, setOtp] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isResending, setIsResending] = useState(false);

  const passwordCheck = evaluatePasswordStrength(password);
  const passwordsMatch = confirmPassword.length > 0 && password === confirmPassword;

  const strengthColorClass =
    passwordCheck.label === "Strong"
      ? "text-success"
      : passwordCheck.label === "Fair"
        ? "text-tertiary"
        : "text-error";

  const activeSegments =
    passwordCheck.score >= 5 ? 3 : passwordCheck.score >= 3 ? 2 : password.length > 0 ? 1 : 0;

  const segmentFillClass =
    passwordCheck.label === "Strong"
      ? "bg-success"
      : passwordCheck.label === "Fair"
        ? "bg-tertiary"
        : "bg-error";

  const handleRegister = async (event: FormEvent) => {
    event.preventDefault();

    const parsed = signupFormSchema.safeParse({ fullName, email, password });
    if (!parsed.success) {
      const firstError = Object.values(parsed.error.flatten().fieldErrors).flat()[0];
      showError(firstError ?? "Please check your registration details.");
      return;
    }

    if (!passwordCheck.isValid) {
      showError("Please satisfy all password requirements before continuing.");
      return;
    }

    if (password !== confirmPassword) {
      showError("Passwords do not match.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await signup({
        fullName: parsed.data.fullName,
        organizationName: organizationName.trim() || undefined,
        email: parsed.data.email,
        password: parsed.data.password,
      });
      setEmail(res.email);
      setStep("verify");
      showToast(
        "success",
        res.otpPreview
          ? `Verification code sent (Dev OTP: ${res.otpPreview})`
          : "Verification code sent to your email.",
      );
    } catch (err: unknown) {
      showError(err, "Unable to create your account. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerifyOtp = async (event: FormEvent) => {
    event.preventDefault();
    const cleanedOtp = otp.replace(/\D/g, "");
    if (cleanedOtp.length !== 6) {
      showError("Please enter the 6-digit verification code.");
      return;
    }

    setIsSubmitting(true);
    try {
      await verifyOtp({ email, otp: cleanedOtp });
      showToast("success", "Account verified. Welcome to Ark Treasury.");
      router.replace(ROUTES.DASHBOARD);
    } catch (err: unknown) {
      showError(err, "Invalid or expired verification code.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResendOtp = async () => {
    setIsResending(true);
    try {
      const res = await resendOtp({ email });
      showToast(
        "info",
        res.otpPreview
          ? `New verification code sent (Dev OTP: ${res.otpPreview})`
          : "A new verification code has been sent.",
      );
    } catch (err: unknown) {
      showError(err, "Unable to resend verification code.");
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div className="min-h-dvh grid grid-cols-1 lg:grid-cols-12 bg-surface-container-lowest">
      <AuthPanel headline="Reconcile bank alert exports with full auditability" />

      <div className="lg:col-span-7 flex flex-col justify-center px-6 py-10 sm:px-12">
        <div className="max-w-md w-full mx-auto space-y-6">
          <div className="space-y-2">
            <Link href={ROUTES.LANDING} className="inline-block lg:hidden">
              <ArkLogo variant="primary" />
            </Link>
            <h1 className="text-2xl font-semibold text-on-surface">
              {step === "register" ? "Create your account" : "Verify your email"}
            </h1>
            <p className="text-sm text-on-surface-variant">
              {step === "register"
                ? "Register with your details and a strong password to open your treasury workspace."
                : `Enter the 6-digit verification code sent to ${email}.`}
            </p>
          </div>

          {step === "register" ? (
            <form onSubmit={handleRegister} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="signup-name"
                    className="block text-xs font-semibold text-on-surface"
                  >
                    Full name <span className="text-error">*</span>
                  </label>
                  <input
                    id="signup-name"
                    type="text"
                    autoComplete="name"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Adaora Momah"
                    className="w-full min-h-11 px-3.5 py-2 rounded-[12px] bg-surface-container-low border border-outline-variant text-sm text-on-surface focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="signup-org"
                    className="block text-xs font-semibold text-on-surface"
                  >
                    Business name
                  </label>
                  <input
                    id="signup-org"
                    type="text"
                    autoComplete="organization"
                    value={organizationName}
                    onChange={(e) => setOrganizationName(e.target.value)}
                    placeholder="Alpha Commodities"
                    className="w-full min-h-11 px-3.5 py-2 rounded-[12px] bg-surface-container-low border border-outline-variant text-sm text-on-surface focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="signup-email"
                  className="block text-xs font-semibold text-on-surface"
                >
                  Work email <span className="text-error">*</span>
                </label>
                <input
                  id="signup-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.example"
                  className="w-full min-h-11 px-3.5 py-2 rounded-[12px] bg-surface-container-low border border-outline-variant text-sm text-on-surface focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="signup-password"
                    className="block text-xs font-semibold text-on-surface"
                  >
                    Password <span className="text-error">*</span>
                  </label>
                  {password.length > 0 ? (
                    <span className={`text-xs font-semibold ${strengthColorClass}`}>
                      {passwordCheck.label}
                    </span>
                  ) : null}
                </div>

                <div className="relative">
                  <input
                    id="signup-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Create a strong password"
                    className="w-full min-h-11 px-3.5 py-2 pr-11 rounded-[12px] bg-surface-container-low border border-outline-variant text-sm text-on-surface focus:outline-none"
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 min-h-9 min-w-9 inline-flex items-center justify-center text-on-surface-variant cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                {password.length > 0 ? (
                  <div className="space-y-2.5 pt-1">
                    <div className="grid grid-cols-3 gap-1.5" aria-hidden="true">
                      {[1, 2, 3].map((segment) => (
                        <div
                          key={segment}
                          className={`h-1.5 rounded-full transition-colors duration-150 ${
                            segment <= activeSegments
                              ? segmentFillClass
                              : "bg-surface-container-high"
                          }`}
                        />
                      ))}
                    </div>

                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs">
                      {passwordCheck.rules.map((rule) => (
                        <li
                          key={rule.key}
                          className={`flex items-center gap-1.5 ${
                            rule.passed ? "text-success" : "text-on-surface-variant"
                          }`}
                        >
                          {rule.passed ? (
                            <Check className="w-3.5 h-3.5 shrink-0" />
                          ) : (
                            <X className="w-3.5 h-3.5 shrink-0 text-outline" />
                          )}
                          <span>{rule.label}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="signup-confirm-password"
                  className="block text-xs font-semibold text-on-surface"
                >
                  Confirm password <span className="text-error">*</span>
                </label>
                <input
                  id="signup-confirm-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter your password"
                  className="w-full min-h-11 px-3.5 py-2 rounded-[12px] bg-surface-container-low border border-outline-variant text-sm text-on-surface focus:outline-none"
                />
                {confirmPassword.length > 0 ? (
                  <p
                    className={`flex items-center gap-1.5 text-xs font-medium ${
                      passwordsMatch ? "text-success" : "text-error"
                    }`}
                  >
                    {passwordsMatch ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Passwords match</span>
                      </>
                    ) : (
                      <>
                        <X className="w-3.5 h-3.5" />
                        <span>Passwords do not match</span>
                      </>
                    )}
                  </p>
                ) : null}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full min-h-11 bg-primary hover:bg-primary-container text-on-primary rounded-[12px] text-sm font-semibold transition-colors duration-150 ease-out cursor-pointer disabled:opacity-50"
              >
                {isSubmitting ? "Creating account..." : "Create account"}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-5">
              <div className="space-y-1.5">
                <label htmlFor="signup-otp" className="block text-xs font-semibold text-on-surface">
                  6-digit verification code <span className="text-error">*</span>
                </label>
                <input
                  id="signup-otp"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  placeholder="123456"
                  className="w-full min-h-11 px-3.5 py-2.5 rounded-[12px] bg-surface-container-low border border-outline-variant text-base font-mono tracking-widest text-on-surface focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting || otp.length !== 6}
                className="w-full min-h-11 bg-primary hover:bg-primary-container text-on-primary rounded-[12px] text-sm font-semibold transition-colors duration-150 ease-out cursor-pointer disabled:opacity-50"
              >
                {isSubmitting ? "Verifying..." : "Verify & continue"}
              </button>

              <div className="flex items-center justify-between text-xs">
                <button
                  type="button"
                  onClick={() => setStep("register")}
                  className="text-on-surface-variant hover:text-on-surface font-medium cursor-pointer"
                >
                  Change email
                </button>
                <button
                  type="button"
                  disabled={isResending}
                  onClick={handleResendOtp}
                  className="font-semibold text-primary hover:text-primary-container transition-colors cursor-pointer disabled:opacity-50"
                >
                  {isResending ? "Resending..." : "Resend code"}
                </button>
              </div>
            </form>
          )}

          <p className="text-center text-sm text-on-surface-variant">
            Already have an account?{" "}
            <Link
              href={ROUTES.LOGIN}
              className="font-semibold text-primary hover:text-primary-container transition-colors"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
