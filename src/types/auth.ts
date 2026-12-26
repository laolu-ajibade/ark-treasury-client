export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  businessName: string;
  avatarUrl: string | null;
  role: string;
}

export interface UpdateProfilePayload {
  name: string;
  businessName: string;
  email: string;
}

export interface ChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
}

export interface AuthTokensResponse {
  accessToken: string;
  refreshToken: string;
  user: AuthUser;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface SignupPayload {
  fullName: string;
  organizationName?: string;
  email: string;
  password: string;
}

export interface SignupInitResponse {
  email: string;
  message: string;
  otpPreview?: string;
}

export interface VerifyOtpPayload {
  email: string;
  otp: string;
}

export interface ResendOtpPayload {
  email: string;
}

export interface PasswordRuleResult {
  key: "length" | "upper" | "lower" | "number" | "special";
  label: string;
  passed: boolean;
}

export interface PasswordStrengthResult {
  score: number;
  isValid: boolean;
  label: "Strong" | "Fair" | "Weak";
  rules: PasswordRuleResult[];
}
