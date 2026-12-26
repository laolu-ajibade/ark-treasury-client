import { API_ENDPOINTS, STORAGE_KEYS } from "@/constants";
import type {
  AuthTokensResponse,
  AuthUser,
  ChangePasswordPayload,
  LoginPayload,
  ResendOtpPayload,
  SignupInitResponse,
  SignupPayload,
  UpdateProfilePayload,
  VerifyOtpPayload,
} from "@/types";
import { apiRequest, clearAuthSession, saveStoredUser, setAuthSession } from "./client";

export async function login(payload: LoginPayload): Promise<AuthTokensResponse> {
  const data = await apiRequest<AuthTokensResponse>(API_ENDPOINTS.AUTH_LOGIN, {
    method: "POST",
    body: JSON.stringify(payload),
    skipAuth: true,
  });
  setAuthSession(data);
  return data;
}

export async function signup(payload: SignupPayload): Promise<SignupInitResponse> {
  return apiRequest<SignupInitResponse>(API_ENDPOINTS.AUTH_SIGNUP, {
    method: "POST",
    body: JSON.stringify(payload),
    skipAuth: true,
  });
}

export async function verifyOtp(payload: VerifyOtpPayload): Promise<AuthTokensResponse> {
  const data = await apiRequest<AuthTokensResponse>(API_ENDPOINTS.AUTH_VERIFY_OTP, {
    method: "POST",
    body: JSON.stringify(payload),
    skipAuth: true,
  });
  setAuthSession(data);
  return data;
}

export async function resendOtp(payload: ResendOtpPayload): Promise<SignupInitResponse> {
  return apiRequest<SignupInitResponse>(API_ENDPOINTS.AUTH_RESEND_OTP, {
    method: "POST",
    body: JSON.stringify(payload),
    skipAuth: true,
  });
}

export async function logout(): Promise<void> {
  if (typeof window !== "undefined") {
    const refreshToken = window.localStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN);
    if (refreshToken) {
      await apiRequest<{ loggedOut: boolean }>(API_ENDPOINTS.AUTH_LOGOUT, {
        method: "POST",
        body: JSON.stringify({ refreshToken }),
        skipAuth: true,
      }).catch(() => undefined);
    }
  }
  clearAuthSession();
}

export async function fetchCurrentUser(): Promise<AuthUser> {
  return apiRequest<AuthUser>(API_ENDPOINTS.AUTH_ME);
}

export async function updateProfile(payload: UpdateProfilePayload): Promise<AuthUser> {
  const updated = await apiRequest<AuthUser>(API_ENDPOINTS.AUTH_PROFILE, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
  saveStoredUser(updated);
  return updated;
}

export async function changePassword(payload: ChangePasswordPayload): Promise<{ message: string }> {
  return apiRequest<{ message: string }>(API_ENDPOINTS.AUTH_CHANGE_PASSWORD, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function uploadAvatar(file: File): Promise<AuthUser> {
  const formData = new FormData();
  formData.append("file", file);
  const updated = await apiRequest<AuthUser>(API_ENDPOINTS.AUTH_AVATAR, {
    method: "POST",
    body: formData,
  });
  saveStoredUser(updated);
  return updated;
}

export async function removeAvatar(): Promise<AuthUser> {
  const updated = await apiRequest<AuthUser>(API_ENDPOINTS.AUTH_AVATAR, {
    method: "DELETE",
  });
  saveStoredUser(updated);
  return updated;
}
