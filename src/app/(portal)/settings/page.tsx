"use client";

import { PortalLoadingState } from "@/components/shared/portal-loading-state";
import { useToast } from "@/components/shared/toast-provider";
import { ROUTES, STORAGE_KEYS } from "@/constants";
import {
  changePassword,
  fetchCurrentUser,
  removeAvatar,
  updateProfile,
  uploadAvatar,
} from "@/services/api/auth.service";
import { getAccessToken, saveStoredUser } from "@/services/api/client";
import type { AuthUser } from "@/types";
import { evaluatePasswordStrength } from "@/utils/password";
import { getInitials } from "@/utils/text";
import { Camera, Check, Eye, EyeOff, Trash2, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { type ChangeEvent, type FormEvent, useEffect, useMemo, useRef, useState } from "react";

export default function SettingsPage() {
  const router = useRouter();
  const { showToast, showError } = useToast();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const [name, setName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [email, setEmail] = useState("");
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [showPasswords, setShowPasswords] = useState(false);
  const [isSavingPassword, setIsSavingPassword] = useState(false);

  useEffect(() => {
    const token = getAccessToken();
    const rawUser =
      typeof window !== "undefined" ? window.localStorage.getItem(STORAGE_KEYS.USER) : null;

    if (!token || !rawUser) {
      router.replace(ROUTES.LOGIN);
      return;
    }

    try {
      const parsed = JSON.parse(rawUser) as AuthUser;
      setUser(parsed);
      setName(parsed.fullName ?? "");
      setBusinessName(parsed.businessName ?? "Ark Treasury");
      setEmail(parsed.email ?? "");
    } catch {
      router.replace(ROUTES.LOGIN);
      return;
    }

    fetchCurrentUser()
      .then((freshUser) => {
        saveStoredUser(freshUser);
        setUser(freshUser);
        setName(freshUser.fullName ?? "");
        setBusinessName(freshUser.businessName ?? "Ark Treasury");
        setEmail(freshUser.email ?? "");
      })
      .catch((err: unknown) => {
        showError(err, "Unable to refresh account details.");
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [router, showError]);

  const isProfileDirty = useMemo(() => {
    if (!user) return false;
    return (
      (name ?? "").trim() !== (user.fullName ?? "") ||
      (businessName ?? "").trim() !== (user.businessName ?? "Ark Treasury") ||
      (email ?? "").trim().toLowerCase() !== (user.email ?? "").toLowerCase()
    );
  }, [user, name, businessName, email]);

  const passwordCheck = useMemo(() => evaluatePasswordStrength(newPassword), [newPassword]);
  const passwordsMatch = confirmNewPassword.length > 0 && newPassword === confirmNewPassword;

  const handleProfileSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!isProfileDirty) return;

    setIsSavingProfile(true);
    try {
      const updated = await updateProfile({
        name: name.trim(),
        businessName: businessName.trim(),
        email: email.trim().toLowerCase(),
      });
      setUser(updated);
      setName(updated.fullName);
      setBusinessName(updated.businessName);
      setEmail(updated.email);
      showToast("success", "Account profile updated");
    } catch (err: unknown) {
      showError(err, "Unable to update account profile.");
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleAvatarSelect = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setIsUploadingAvatar(true);
    try {
      const updated = await uploadAvatar(file);
      setUser(updated);
      showToast("success", "Profile photo updated");
    } catch (err: unknown) {
      showError(err, "Unable to upload profile photo.");
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  const handleAvatarRemove = async () => {
    setIsUploadingAvatar(true);
    try {
      const updated = await removeAvatar();
      setUser(updated);
      showToast("success", "Profile photo removed");
    } catch (err: unknown) {
      showError(err, "Unable to remove profile photo.");
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  const handlePasswordSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!currentPassword) {
      showError("Enter your current password.");
      return;
    }
    if (!passwordCheck.isValid) {
      showError("Please satisfy all new password requirements before continuing.");
      return;
    }
    if (!passwordsMatch) {
      showError("New passwords do not match.");
      return;
    }

    setIsSavingPassword(true);
    try {
      const res = await changePassword({ currentPassword, newPassword });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
      showToast("success", res.message || "Password updated successfully");
    } catch (err: unknown) {
      showError(err, "Unable to update password.");
    } finally {
      setIsSavingPassword(false);
    }
  };

  if (isLoading || !user) {
    return <PortalLoadingState variant="centered" label="Loading account settings..." />;
  }

  const strengthColor =
    passwordCheck.label === "Strong"
      ? "bg-success"
      : passwordCheck.label === "Fair"
        ? "bg-primary"
        : "bg-error";

  const activeSegments =
    passwordCheck.score >= 5 ? 3 : passwordCheck.score >= 3 ? 2 : newPassword.length > 0 ? 1 : 0;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-on-surface">Settings</h1>
      </div>

      {/* Section 1: Account & Business Profile */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 border-b border-outline-variant pb-8">
        <div className="lg:col-span-4 space-y-5">
          <div>
            <h2 className="text-base font-semibold text-on-surface">
              Account &amp; Business Profile
            </h2>
            <p className="text-xs text-on-surface-variant mt-1 leading-relaxed">
              Update your operator name, organization name, email address, and profile photo.
            </p>
          </div>

          <div className="flex items-center gap-3.5 pt-1">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleAvatarSelect}
              className="hidden"
            />
            <button
              type="button"
              disabled={isUploadingAvatar}
              onClick={() => fileInputRef.current?.click()}
              aria-label={isUploadingAvatar ? "Uploading profile photo" : "Upload profile photo"}
              title={isUploadingAvatar ? "Uploading..." : "Click to upload profile photo"}
              className="group relative w-14 h-14 rounded-full shrink-0 cursor-pointer disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <span className="w-full h-full rounded-full overflow-hidden bg-primary text-on-primary text-base font-bold flex items-center justify-center border border-outline-variant">
                {user.avatarUrl ? (
                  <img
                    src={user.avatarUrl}
                    alt={user.fullName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  getInitials(name || user.fullName)
                )}
              </span>
              <span
                aria-hidden="true"
                className="absolute -bottom-0.5 -right-0.5 w-6 h-6 rounded-full bg-surface-container-lowest border border-outline-variant text-primary shadow-xs inline-flex items-center justify-center group-hover:bg-primary group-hover:text-on-primary transition-colors"
              >
                <Camera className="w-3 h-3" />
              </span>
            </button>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-on-surface truncate">
                {name || user.fullName}
              </p>
              <p className="text-xs text-on-surface-variant truncate">{email || user.email}</p>
            </div>
          </div>

          {user.avatarUrl ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={isUploadingAvatar}
                onClick={handleAvatarRemove}
                className="h-9 inline-flex items-center gap-1.5 px-3 rounded-md border border-outline-variant bg-surface-container-lowest hover:bg-error-container/40 text-xs font-semibold text-error cursor-pointer disabled:opacity-50"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Remove</span>
              </button>
            </div>
          ) : null}
        </div>

        <div className="lg:col-span-8">
          <form
            onSubmit={handleProfileSubmit}
            className="overflow-hidden rounded-lg border border-outline-variant bg-surface-container-lowest shadow-card"
          >
            <div className="p-6 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="settings-full-name"
                    className="block text-xs font-semibold text-on-surface"
                  >
                    Full Name
                  </label>
                  <input
                    id="settings-full-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full h-10 px-3 rounded-md border border-outline-variant bg-surface-container-low text-sm text-on-surface focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="settings-business-name"
                    className="block text-xs font-semibold text-on-surface"
                  >
                    Business Name
                  </label>
                  <input
                    id="settings-business-name"
                    type="text"
                    required
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    className="w-full h-10 px-3 rounded-md border border-outline-variant bg-surface-container-low text-sm text-on-surface focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="settings-email"
                  className="block text-xs font-semibold text-on-surface"
                >
                  Email Address
                </label>
                <input
                  id="settings-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-10 px-3 rounded-md border border-outline-variant bg-surface-container-low text-sm text-on-surface focus:outline-none"
                />
              </div>
            </div>

            <div className="px-6 py-3.5 bg-surface-container-low/70 border-t border-outline-variant flex justify-end">
              <button
                type="submit"
                disabled={!isProfileDirty || isSavingProfile}
                className="h-9 px-4 rounded-md bg-primary hover:bg-primary-container text-on-primary text-xs font-semibold cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSavingProfile ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* Section 2: Security / Change Password */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 pb-8">
        <div className="lg:col-span-4">
          <h2 className="text-base font-semibold text-on-surface">Security</h2>
          <p className="text-xs text-on-surface-variant mt-1 leading-relaxed">
            Change your password to keep your treasury workspace protected.
          </p>
        </div>

        <div className="lg:col-span-8">
          <form
            onSubmit={handlePasswordSubmit}
            className="overflow-hidden rounded-lg border border-outline-variant bg-surface-container-lowest shadow-card"
          >
            <div className="p-6 space-y-5">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="settings-current-password"
                    className="block text-xs font-semibold text-on-surface"
                  >
                    Current Password
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowPasswords((prev) => !prev)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-on-surface-variant hover:text-on-surface cursor-pointer"
                  >
                    {showPasswords ? (
                      <EyeOff className="w-3.5 h-3.5" />
                    ) : (
                      <Eye className="w-3.5 h-3.5" />
                    )}
                    <span>{showPasswords ? "Hide" : "Show"}</span>
                  </button>
                </div>
                <input
                  id="settings-current-password"
                  type={showPasswords ? "text" : "password"}
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Enter current password"
                  className="w-full h-10 px-3 rounded-md border border-outline-variant bg-surface-container-low text-sm text-on-surface focus:outline-none"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="settings-new-password"
                    className="block text-xs font-semibold text-on-surface"
                  >
                    New Password
                  </label>
                  {newPassword.length > 0 ? (
                    <span className="text-xs font-semibold text-on-surface-variant">
                      {passwordCheck.label}
                    </span>
                  ) : null}
                </div>
                <input
                  id="settings-new-password"
                  type={showPasswords ? "text" : "password"}
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Create a strong password"
                  className="w-full h-10 px-3 rounded-md border border-outline-variant bg-surface-container-low text-sm text-on-surface focus:outline-none"
                />

                {newPassword.length > 0 ? (
                  <div className="space-y-2.5 pt-1">
                    <div className="grid grid-cols-3 gap-1.5">
                      {[1, 2, 3].map((segment) => (
                        <div
                          key={segment}
                          className={`h-1.5 rounded-full ${
                            segment <= activeSegments ? strengthColor : "bg-surface-container-high"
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
                  htmlFor="settings-confirm-password"
                  className="block text-xs font-semibold text-on-surface"
                >
                  Confirm New Password
                </label>
                <input
                  id="settings-confirm-password"
                  type={showPasswords ? "text" : "password"}
                  required
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  className="w-full h-10 px-3 rounded-md border border-outline-variant bg-surface-container-low text-sm text-on-surface focus:outline-none"
                />
                {confirmNewPassword.length > 0 ? (
                  <p className={`text-xs ${passwordsMatch ? "text-success" : "text-error"}`}>
                    {passwordsMatch ? "Passwords match" : "Passwords do not match"}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="px-6 py-3.5 bg-surface-container-low/70 border-t border-outline-variant flex justify-end">
              <button
                type="submit"
                disabled={isSavingPassword}
                className="h-9 px-4 rounded-md bg-primary hover:bg-primary-container text-on-primary text-xs font-semibold cursor-pointer disabled:opacity-50"
              >
                {isSavingPassword ? "Updating..." : "Update Password"}
              </button>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}
