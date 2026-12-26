"use client";

import { ArkLogo } from "@/components/shared/ark-logo";
import { AuthPanel } from "@/components/shared/auth-panel";
import { useToast } from "@/components/shared/toast-provider";
import { ROUTES } from "@/constants";
import { loginFormSchema } from "@/lib/schemas/auth.schema";
import { login } from "@/services/api/auth.service";
import { toUserFriendlyError } from "@/utils/error";
import { Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";

export default function LoginPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const parsed = loginFormSchema.safeParse({ email, password });
    if (!parsed.success) {
      const firstError = Object.values(parsed.error.flatten().fieldErrors).flat()[0];
      showToast("error", firstError ?? "Please check your login details");
      return;
    }

    setIsSubmitting(true);
    try {
      await login(parsed.data);
      showToast("success", "Signed in to Ark Treasury");
      router.replace(ROUTES.DASHBOARD);
    } catch (error: unknown) {
      showToast("error", toUserFriendlyError(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-dvh grid grid-cols-1 lg:grid-cols-12 bg-surface-container-lowest">
      <AuthPanel headline="Monitor NGN liquidity and trace every alert" />

      {/* Right Simple Email + Password Form */}
      <div className="lg:col-span-7 flex flex-col justify-center px-6 py-12 sm:px-12">
        <div className="max-w-md w-full mx-auto space-y-8">
          <div className="space-y-2">
            <Link href={ROUTES.LANDING} className="inline-block lg:hidden">
              <ArkLogo variant="primary" />
            </Link>
            <h1 className="text-2xl font-semibold text-on-surface">Welcome back</h1>
            <p className="text-sm text-on-surface-variant">
              Sign in with your email and password to open the treasury workspace.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-1.5">
              <label htmlFor="login-email" className="block text-xs font-semibold text-on-surface">
                Email address <span className="text-error">*</span>
              </label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="operator@arktreasury.example"
                className="w-full min-h-11 px-3.5 py-2.5 rounded-[12px] bg-surface-container-low border border-outline-variant text-sm text-on-surface focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="login-password"
                className="block text-xs font-semibold text-on-surface"
              >
                Password <span className="text-error">*</span>
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full min-h-11 px-3.5 py-2.5 pr-11 rounded-[12px] bg-surface-container-low border border-outline-variant text-sm text-on-surface focus:outline-none"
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
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full min-h-11 bg-primary hover:bg-primary-container text-on-primary rounded-[12px] text-sm font-semibold transition-colors duration-150 ease-out cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? "Signing in..." : "Sign in"}
            </button>
          </form>

          <p className="text-center text-sm text-on-surface-variant">
            New to Ark Treasury?{" "}
            <Link
              href={ROUTES.SIGNUP}
              className="font-semibold text-primary hover:text-primary-container transition-colors"
            >
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
