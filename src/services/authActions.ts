"use server";

import { httpClient } from "@/lib/axios/httpClient";
import { setTokenInCookies } from "@/lib/tokenUtils";
import {
  changePasswordZodSchema,
  forgotPasswordZodSchema,
  registerZodSchema,
  resetPasswordZodSchema,
  verifyEmailZodSchema,
  type IChangePasswordPayload,
  type IForgotPasswordPayload,
  type IRegisterPayload,
  type IResetPasswordPayload,
  type IVerifyEmailPayload,
} from "@/zod/auth.validation";

export interface AuthActionResult {
  success: boolean;
  message: string;
}

interface ChangePasswordResponse {
  accessToken?: string;
  refreshToken?: string;
  token?: string;
  sessionToken?: string;
}

const getErrorMessage = (error: unknown) => {
  if (error && typeof error === "object") {
    if (
      "response" in error &&
      error.response &&
      typeof error.response === "object" &&
      "data" in error.response &&
      error.response.data &&
      typeof error.response.data === "object" &&
      "message" in error.response.data &&
      typeof error.response.data.message === "string"
    ) {
      return error.response.data.message;
    }
    if ("message" in error && typeof error.message === "string") {
      return error.message;
    }
  }
  return "The request could not be completed.";
};

const actionError = (
  error: unknown,
  fallback: string,
): AuthActionResult => ({
  success: false,
  message: getErrorMessage(error) || fallback,
});

export const registerPatientAction = async (
  payload: IRegisterPayload,
): Promise<AuthActionResult> => {
  const parsed = registerZodSchema.safeParse(payload);
  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message ?? "Invalid registration data.",
    };
  }

  try {
    const { confirmPassword: _confirmPassword, ...registration } =
      parsed.data;
    await httpClient.post("/auth/register", registration);
    return {
      success: true,
      message: "Account created. Check your email for the verification OTP.",
    };
  } catch (error) {
    return actionError(error, "Registration failed.");
  }
};

export const verifyEmailAction = async (
  payload: IVerifyEmailPayload,
): Promise<AuthActionResult> => {
  const parsed = verifyEmailZodSchema.safeParse(payload);
  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message ?? "Invalid verification data.",
    };
  }

  try {
    await httpClient.post("/auth/verify-email", parsed.data);
    return {
      success: true,
      message: "Email verified successfully.",
    };
  } catch (error) {
    return actionError(error, "Email verification failed.");
  }
};

export const forgotPasswordAction = async (
  payload: IForgotPasswordPayload,
): Promise<AuthActionResult> => {
  const parsed = forgotPasswordZodSchema.safeParse(payload);
  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message ?? "Invalid email.",
    };
  }

  try {
    await httpClient.post("/auth/forgot-password", parsed.data);
    return {
      success: true,
      message: "Password reset OTP sent to your email.",
    };
  } catch (error) {
    return actionError(error, "Could not send the reset OTP.");
  }
};

export const resetPasswordAction = async (
  payload: IResetPasswordPayload,
): Promise<AuthActionResult> => {
  const parsed = resetPasswordZodSchema.safeParse(payload);
  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message ?? "Invalid reset data.",
    };
  }

  try {
    const {
      confirmPassword: _confirmPassword,
      newPassword,
      ...reset
    } = parsed.data;
    await httpClient.post("/auth/reset-password", {
      ...reset,
      newPassword,
    });
    return {
      success: true,
      message: "Password reset successfully.",
    };
  } catch (error) {
    return actionError(error, "Password reset failed.");
  }
};

export const changePasswordAction = async (
  payload: IChangePasswordPayload,
): Promise<AuthActionResult> => {
  const parsed = changePasswordZodSchema.safeParse(payload);
  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message ?? "Invalid password data.",
    };
  }

  try {
    const {
      confirmPassword: _confirmPassword,
      oldPassword,
      newPassword,
    } = parsed.data;
    const response = await httpClient.post<ChangePasswordResponse>(
      "/auth/changePassword",
      { oldPassword, newPassword },
    );
    const result = response.data;

    if (result.accessToken) {
      await setTokenInCookies("accessToken", result.accessToken);
    }
    if (result.refreshToken) {
      await setTokenInCookies("refreshToken", result.refreshToken);
    }
    const sessionToken = result.token ?? result.sessionToken;
    if (sessionToken) {
      await setTokenInCookies(
        "better-auth.session_token",
        sessionToken,
        24 * 60 * 60,
      );
    }

    return {
      success: true,
      message: "Password changed successfully.",
    };
  } catch (error) {
    return actionError(error, "Password change failed.");
  }
};
